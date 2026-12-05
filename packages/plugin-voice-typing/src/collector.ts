import { On } from 'better-write-plugin-core'
import { PluginTypes } from 'better-write-types'
import {
  DictationTarget,
  DictationView,
  entityTarget,
  milkdownTarget,
} from './targets'

type SRResult = { isFinal: boolean; [index: number]: { transcript: string } }
type SREvent = { resultIndex: number; results: ArrayLike<SRResult> }
type SRErrorEvent = { error?: string }

type SR = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: SREvent) => void) | null
  onend: (() => void) | null
  onerror: ((event: SRErrorEvent) => void) | null
  /** Chrome 135+: `start(audioTrack)` recognizes that track's audio */
  start(track?: MediaStreamTrack): void
  stop(): void
}

/** error code → i18n key (errors after which restarting is pointless) */
const FATAL_ERRORS: Record<string, string> = {
  'not-allowed': 'permission',
  'service-not-allowed': 'permission',
  'audio-capture': 'microphone',
  'language-not-supported': 'language',
  // the browser speech service is unreachable: restarting only loops
  network: 'network',
}

// Chrome ends continuous sessions on silence (~5-10s) and after ~60s;
// restart them unless they keep ending without hearing anything
const MAX_EMPTY_RESTARTS = 5

const I18N = 'editor.tools.speechRecognition'

export interface VoiceStartOptions {
  lang?: string
  /** MediaDeviceInfo.deviceId of the chosen microphone */
  deviceId?: string
}

/** shown in the voice typing modal (`plugin-voice-status`) */
export interface VoiceStatus {
  state: 'idle' | 'starting' | 'listening' | 'error'
  /** i18n key (status or error message) */
  message: string
  /** what the recognizer is hearing (interim or last final phrase) */
  heard?: string
  /** a non fatal notice, e.g. the chosen microphone can't be used */
  notice?: string
}

interface Session {
  recognition: SR
  stream: MediaStream | null
  /** chosen microphone, fed directly to the recognizer */
  track: MediaStreamTrack | null
  userStopped: boolean
  fatal: string | null
  emptyRestarts: number
  lastFinalTime: number
  warnedNoTarget: boolean
  notice?: string
}

export const CollectorSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  let session: Session | null = null
  let target: DictationTarget | null = null

  // workspace editor currently open (plugin-schemas)
  let workspace: { view: DictationView; fileId?: string } | null = null

  emitter.on('plugin-schemas-get-instance', (payload: any) => {
    if (payload?.view)
      workspace = { view: payload.view, fileId: payload.file?.id }
  })

  const toast = (key: string) => hooks.toast(hooks.i18n.t(key))

  const status = (value: VoiceStatus) =>
    emitter.emit('plugin-voice-status', value)

  /** where the next phrase goes: workspace cursor or focused chapter block */
  const resolveTarget = (): DictationTarget | null => {
    if (stores.PROJECT.base === 'annotations') {
      if (!workspace?.view.dom.isConnected) return null

      const key = `milkdown:${workspace.fileId ?? ''}`
      if (target?.key === key && target.valid()) return target

      return milkdownTarget(workspace.view, workspace.fileId, stores)
    }

    const index = stores.EDITOR.actives.entity.index
    const key = `entity:${stores.CONTEXT.id}:${index}`
    if (target?.key === key && target.valid()) return target

    return entityTarget(index, emitter, stores, hooks)
  }

  const useTarget = (): DictationTarget | null => {
    const next = resolveTarget()

    if (next !== target) {
      // moved somewhere else: finish the previous one, restart punctuation
      target?.finish()
      target = next
      if (session) session.lastFinalTime = 0
    }

    return target
  }

  const cleanup = (current: Session, finalStatus?: VoiceStatus) => {
    if (session !== current) return

    session = null
    target?.finish()
    target = null

    current.stream?.getTracks().forEach((t) => t.stop())

    hooks.project.utils().resetAllVisual()
    emitter.emit('plugin-voice-is-listening', false)
    status(finalStatus ?? { state: 'idle', message: `${I18N}.status.stopped` })
  }

  const stop = () => {
    const current = session
    if (!current) return

    current.userStopped = true
    try {
      current.recognition.stop()
    } catch {}

    // don't depend on `onend` arriving (it may not after errors)
    cleanup(current)
  }

  const listening = (current: Session, heard?: string) =>
    status({
      state: 'listening',
      message: `${I18N}.status.listening`,
      heard,
      notice: current.notice,
    })

  const onResult = (current: Session, event: SREvent) => {
    if (session !== current) return

    current.emptyRestarts = 0

    const to = useTarget()
    let interim = ''
    let lastFinal = ''

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i]
      const transcript = result[0]?.transcript ?? ''

      if (result.isFinal) {
        const now = Date.now()
        const gap = current.lastFinalTime ? now - current.lastFinalTime : 0
        current.lastFinalTime = now
        lastFinal = transcript

        to?.final(transcript, gap)
      } else {
        interim += transcript
      }
    }

    to?.interim(interim.trim())

    // the modal shows what is heard even when there is nowhere to write it,
    // so a working microphone is never mistaken for a broken one
    listening(current, (interim || lastFinal).trim() || undefined)

    if (!to && !current.warnedNoTarget) {
      current.warnedNoTarget = true
      current.notice = `${I18N}.errors.noTarget`
      listening(current, (interim || lastFinal).trim() || undefined)
      toast(`${I18N}.errors.noTarget`)
    }
  }

  /**
   * Web Speech always listens to the system default input device; opening
   * the chosen microphone with getUserMedia does not change that (it only
   * lit the "microphone in use" indicator while recognition heard another,
   * often silent, device). Chrome 135+ accepts the track to recognize.
   */
  const begin = (current: Session) => {
    if (current.track) {
      try {
        current.recognition.start(current.track)
        return
      } catch (e) {
        // older browsers: start() takes no track
        if (!(e instanceof TypeError)) throw e

        current.track = null
        current.notice = `${I18N}.errors.deviceUnsupported`
      }
    }

    current.recognition.start()
  }

  const start = async (lang: string, deviceId?: string) => {
    // toggle off if already running
    if (session) {
      stop()
      return
    }

    const SRCtor =
      (window as any).SpeechRecognition ??
      (window as any).webkitSpeechRecognition

    if (!SRCtor) {
      toast('toast.generics.supported')
      return
    }

    status({ state: 'starting', message: `${I18N}.status.starting` })

    // enumerateDevices is async: checking a list that is still loading
    // always reported "no microphone" and dictation never started
    let microphones: MediaDeviceInfo[] = []
    try {
      const devices = await navigator.mediaDevices?.enumerateDevices()
      microphones = (devices ?? []).filter((d) => d.kind === 'audioinput')
    } catch {}

    if (microphones.length === 0) {
      toast('toast.speech.microphone')
      status({ state: 'error', message: `${I18N}.errors.microphone` })
      return
    }

    let stream: MediaStream | null = null
    let track: MediaStreamTrack | null = null

    if (deviceId && microphones.some((m) => m.deviceId === deviceId)) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { deviceId: { exact: deviceId } },
        })
        track = stream.getAudioTracks?.()[0] ?? null
      } catch {
        // fall back to the default microphone
      }
    }

    const recognition = new SRCtor() as SR
    recognition.lang = lang
    recognition.continuous = true
    recognition.interimResults = true

    const current: Session = {
      recognition,
      stream,
      track,
      userStopped: false,
      fatal: null,
      emptyRestarts: 0,
      lastFinalTime: 0,
      warnedNoTarget: false,
    }
    session = current

    recognition.onresult = (event) => onResult(current, event)

    recognition.onerror = (event) => {
      const key = event?.error ? FATAL_ERRORS[event.error] : undefined

      if (key) {
        current.fatal = key
        toast(`${I18N}.errors.${key}`)
      }
      // 'no-speech' / 'aborted': onend decides about restarting
    }

    recognition.onend = () => {
      if (session !== current) return

      target?.interim('')

      if (current.fatal)
        return cleanup(current, {
          state: 'error',
          message: `${I18N}.errors.${current.fatal}`,
        })

      if (current.userStopped) return cleanup(current)

      // ended again and again without hearing anything
      if (current.emptyRestarts >= MAX_EMPTY_RESTARTS) {
        toast(`${I18N}.errors.noSpeech`)
        return cleanup(current, {
          state: 'error',
          message: `${I18N}.errors.noSpeech`,
        })
      }

      current.emptyRestarts++

      try {
        begin(current)
      } catch {
        cleanup(current)
      }
    }

    // mark where the dictation goes (chapter block highlight)
    useTarget()

    try {
      begin(current)
    } catch {
      cleanup(current, { state: 'error', message: `${I18N}.errors.microphone` })
      return
    }

    emitter.emit('plugin-voice-is-listening', true)
    listening(current)
  }

  // the plugin bus is mitt, which delivers a single argument: options come
  // as one object (`emit(name, lang, deviceId)` silently lost the device)
  On.externals().PluginVoiceStart(emitter, [
    (options: VoiceStartOptions | string) => {
      const { lang, deviceId } =
        typeof options === 'string' ? { lang: options } : (options ?? {})

      void start(lang ?? navigator.language, deviceId)
    },
    () => {},
  ])

  On.externals().PluginVoiceStop(emitter, [
    () => {
      stop()
      stores.ABSOLUTE.tools.speechRecognition = false
    },
    () => {},
  ])
}
