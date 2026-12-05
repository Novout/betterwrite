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
  start(): void
  stop(): void
}

// errors after which restarting is pointless (permission / no device)
const FATAL_ERRORS = new Set([
  'not-allowed',
  'service-not-allowed',
  'audio-capture',
  'language-not-supported',
])

// Chrome ends continuous sessions on silence (~5-10s) and after ~60s;
// restart them unless they keep failing without hearing anything
const MAX_EMPTY_RESTARTS = 5

export interface VoiceStartOptions {
  lang?: string
  /** MediaDeviceInfo.deviceId of the chosen microphone */
  deviceId?: string
}

interface Session {
  recognition: SR
  stream: MediaStream | null
  userStopped: boolean
  fatal: string | null
  emptyRestarts: number
  lastFinalTime: number
  warnedNoTarget: boolean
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

  const cleanup = (current: Session) => {
    if (session !== current) return

    session = null
    target?.finish()
    target = null

    current.stream?.getTracks().forEach((t) => t.stop())

    hooks.project.utils().resetAllVisual()
    emitter.emit('plugin-voice-is-listening', false)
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

  const onResult = (current: Session, event: SREvent) => {
    if (session !== current) return

    current.emptyRestarts = 0

    const to = useTarget()
    let interim = ''

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i]
      const transcript = result[0]?.transcript ?? ''

      if (result.isFinal) {
        const now = Date.now()
        const gap = current.lastFinalTime ? now - current.lastFinalTime : 0
        current.lastFinalTime = now

        to?.final(transcript, gap)
      } else {
        interim += transcript
      }
    }

    to?.interim(interim.trim())

    if (!to && !current.warnedNoTarget) {
      current.warnedNoTarget = true
      toast('toast.speech.noTarget')
    }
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

    // enumerateDevices is async: checking a list that is still loading
    // always reported "no microphone" and dictation never started
    let microphones: MediaDeviceInfo[] = []
    try {
      const devices = await navigator.mediaDevices?.enumerateDevices()
      microphones = (devices ?? []).filter((d) => d.kind === 'audioinput')
    } catch {}

    if (microphones.length === 0) {
      toast('toast.speech.microphone')
      return
    }

    let stream: MediaStream | null = null

    // Web Speech has no device option: opening the chosen microphone makes
    // Chrome use it as the active input
    if (deviceId && microphones.some((m) => m.deviceId === deviceId)) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { deviceId: { exact: deviceId } },
        })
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
      userStopped: false,
      fatal: null,
      emptyRestarts: 0,
      lastFinalTime: 0,
      warnedNoTarget: false,
    }
    session = current

    recognition.onresult = (event) => onResult(current, event)

    recognition.onerror = (event) => {
      if (event?.error && FATAL_ERRORS.has(event.error)) {
        current.fatal = event.error
        toast(
          event.error === 'audio-capture'
            ? 'toast.speech.microphone'
            : 'toast.speech.permission',
        )
      }
      // 'no-speech' / 'network' / 'aborted': onend decides about restarting
    }

    recognition.onend = () => {
      if (session !== current) return

      target?.interim('')

      const restart =
        !current.userStopped &&
        !current.fatal &&
        current.emptyRestarts < MAX_EMPTY_RESTARTS

      if (!restart) return cleanup(current)

      current.emptyRestarts++

      try {
        recognition.start()
      } catch {
        cleanup(current)
      }
    }

    // mark where the dictation goes (chapter block highlight)
    useTarget()

    try {
      recognition.start()
    } catch {
      cleanup(current)
      return
    }

    emitter.emit('plugin-voice-is-listening', true)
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
