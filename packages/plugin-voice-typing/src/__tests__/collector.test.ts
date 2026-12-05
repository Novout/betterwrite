import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import mitt from 'mitt'
import { reactive } from 'vue'
import { Editor, rootCtx, defaultValueCtx, editorViewCtx } from '@milkdown/core'
import { commonmark } from '@milkdown/preset-commonmark'
import { CollectorSet } from '../collector'

/* ----------------------------------------------------- fake Web Speech -- */

class FakeSR {
  static instances: FakeSR[] = []
  lang = ''
  continuous = false
  interimResults = false
  onresult: any = null
  onend: any = null
  onerror: any = null
  running = false
  starts = 0
  results: any[] = []
  /** track received by each start(track) call */
  tracks: any[] = []
  /** simulates browsers whose start() takes no track */
  static rejectsTrack = false

  constructor() {
    FakeSR.instances.push(this)
  }
  start(track?: any) {
    if (track && FakeSR.rejectsTrack) throw new TypeError('no track argument')
    if (this.running) throw new Error('already started')
    this.tracks.push(track)
    this.running = true
    this.results = []
    this.starts++
  }
  stop() {
    if (!this.running) return
    this.running = false
    this.onend?.()
  }
  say(text: string, isFinal = true) {
    this.results.push({ isFinal, 0: { transcript: text } })
    this.onresult?.({
      resultIndex: this.results.length - 1,
      results: this.results,
    })
    if (!isFinal) this.results.pop()
  }
  /** browser ends the continuous session by itself */
  autoEnd() {
    this.running = false
    this.onend?.()
  }
  fail(error: string) {
    this.onerror?.({ error })
    this.running = false
    this.onend?.()
  }
}

const sr = () => FakeSR.instances[FakeSR.instances.length - 1]

let devices: any[]
let gum: any[]

/* -------------------------------------------------------- app fakes ------ */

const setup = () => {
  const emitter = mitt() as any
  const entity = (raw: string, type = 'paragraph') =>
    reactive({ raw, type, visual: { warning: false } })

  const stores: any = reactive({
    PROJECT: { base: 'chapter' },
    CONTEXT: {
      id: 'chapter-1',
      entities: [entity('Título', 'heading-one'), entity('')],
    },
    EDITOR: { actives: { entity: { index: 1 } } },
    ABSOLUTE: { tools: { speechRecognition: true } },
  })

  const toasts: string[] = []
  const hooks: any = {
    toast: (m: string) => toasts.push(m),
    i18n: { t: (k: string) => k },
    env: { emptyLine: () => '__EMPTY__' },
    project: { utils: () => ({ resetAllVisual: () => {} }) },
  }

  // what EditorToolsSpeechRecognition + text.ts do with the events
  emitter.on('plugin-voice-mutate', ({ id, result }: any) => {
    stores.CONTEXT.entities[id].raw = result
  })
  const interims: any[] = []
  emitter.on('entity-speech-interim', (e: any) => interims.push(e))
  const listening: boolean[] = []
  emitter.on('plugin-voice-is-listening', (v: boolean) => listening.push(v))
  // what the modal shows
  const statuses: any[] = []
  emitter.on('plugin-voice-status', (v: any) => statuses.push(v))

  CollectorSet(emitter, stores, hooks)

  const start = async (deviceId?: string) => {
    // real bus: mitt delivers a single argument
    emitter.emit('plugin-voice-start', { lang: 'pt-BR', deviceId })
    // enumerateDevices / getUserMedia are async
    await new Promise((r) => setTimeout(r, 0))
  }

  return {
    emitter,
    stores,
    hooks,
    toasts,
    interims,
    listening,
    statuses,
    start,
  }
}

const now = vi.spyOn(Date, 'now')
let clock = 1_000_000
const advance = (ms: number) => {
  clock += ms
  now.mockReturnValue(clock)
}

beforeEach(() => {
  FakeSR.instances = []
  FakeSR.rejectsTrack = false
  ;(window as any).SpeechRecognition = FakeSR
  devices = [{ kind: 'audioinput', deviceId: 'mic-1', label: 'USB' }]
  gum = []
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      enumerateDevices: async () => devices,
      getUserMedia: async (c: any) => {
        gum.push(c)
        const track = { id: `track:${c.audio?.deviceId?.exact}`, stop() {} }
        return { getTracks: () => [track], getAudioTracks: () => [track] }
      },
    },
  })
  clock = 1_000_000
  now.mockReturnValue(clock)
})

afterEach(() => {
  delete (window as any).SpeechRecognition
})

describe('voice typing session', () => {
  it('starts even though the device list is only known asynchronously', async () => {
    const { start, toasts, listening } = setup()

    await start()

    expect(toasts).toEqual([])
    expect(sr()?.running).toBe(true)
    expect(sr().lang).toBe('pt-BR')
    expect(sr().interimResults).toBe(true)
    expect(listening).toEqual([true])
  })

  it('warns when there is really no microphone', async () => {
    devices = [{ kind: 'videoinput', deviceId: 'cam' }]
    const { start, toasts } = setup()

    await start()

    expect(toasts).toEqual(['toast.speech.microphone'])
    expect(FakeSR.instances).toHaveLength(0)
  })

  it('opens the chosen microphone by its deviceId (and ignores unknown ids)', async () => {
    const a = setup()
    await a.start('mic-1')
    expect(gum).toEqual([{ audio: { deviceId: { exact: 'mic-1' } } }])

    a.emitter.emit('plugin-voice-stop')
    gum = []
    await a.start('Microfone padrão') // a label is not a device id
    expect(gum).toEqual([])
  })

  it('dictates into the focused chapter block with punctuation', async () => {
    const { start, stores } = setup()
    await start()

    sr().say('era uma vez')
    advance(800)
    sr().say('um gato')
    advance(2500)
    sr().say('fim')

    expect(stores.CONTEXT.entities[1].raw).toBe('Era uma vez, um gato. Fim')
  })

  it('appends to the text already in the block', async () => {
    const { start, stores } = setup()
    stores.CONTEXT.entities[1].raw = 'Já existia.'
    await start()

    sr().say('nova frase')

    expect(stores.CONTEXT.entities[1].raw).toBe('Já existia. Nova frase')
  })

  it('shows interim text as preview only and clears it at the end', async () => {
    const { start, stores, interims, emitter } = setup()
    await start()

    sr().say('era u', false)
    expect(stores.CONTEXT.entities[1].raw).toBe('')
    expect(interims.at(-1)).toMatchObject({ id: 1, interim: 'era u' })

    emitter.emit('plugin-voice-stop')
    expect(interims.at(-1)).toMatchObject({ id: 1, interim: '' })
  })

  it('follows the cursor to another block', async () => {
    const { start, stores } = setup()
    stores.CONTEXT.entities.push(
      reactive({ raw: '', type: 'paragraph', visual: { warning: false } }),
    )
    await start()

    sr().say('primeiro')
    stores.EDITOR.actives.entity.index = 2
    advance(3000)
    sr().say('segundo')

    expect(stores.CONTEXT.entities[1].raw).toBe('Primeiro')
    // new block: no period carried over from the previous one
    expect(stores.CONTEXT.entities[2].raw).toBe('Segundo')
  })

  it('restarts when the browser ends the session by itself', async () => {
    const { start, stores, listening } = setup()
    await start()

    sr().autoEnd()
    expect(sr().running).toBe(true)
    expect(sr().starts).toBe(2)
    expect(listening).toEqual([true])

    sr().say('continua')
    expect(stores.CONTEXT.entities[1].raw).toBe('Continua')
  })

  it('stops (and can be started again with one click) after a permission error', async () => {
    const { start, toasts, listening } = setup()
    await start()

    sr().fail('not-allowed')

    expect(toasts).toEqual(['editor.tools.speechRecognition.errors.permission'])
    expect(sr().running).toBe(false)
    expect(listening).toEqual([true, false])

    // next click starts a new session instead of "toggling off" a dead one
    await start()
    expect(FakeSR.instances).toHaveLength(2)
    expect(sr().running).toBe(true)
  })

  it('feeds the chosen microphone to the recognizer (Web Speech ignores getUserMedia)', async () => {
    const { start } = setup()

    await start('mic-1')

    expect(sr().tracks).toEqual([
      expect.objectContaining({ id: 'track:mic-1' }),
    ])

    // restarts keep listening to the same microphone
    sr().autoEnd()
    expect(sr().tracks.at(-1)).toMatchObject({ id: 'track:mic-1' })
  })

  it('default microphone: starts without a track', async () => {
    const { start } = setup()

    await start()

    expect(sr().tracks).toEqual([undefined])
  })

  it('falls back to the default microphone (with a notice) on older browsers', async () => {
    FakeSR.rejectsTrack = true
    const { start, statuses } = setup()

    await start('mic-1')

    expect(sr().running).toBe(true)
    expect(sr().tracks).toEqual([undefined])
    expect(statuses.at(-1)).toMatchObject({
      state: 'listening',
      notice: 'editor.tools.speechRecognition.errors.deviceUnsupported',
    })
  })

  it('reports what is heard in the modal status', async () => {
    const { start, statuses } = setup()

    await start()
    expect(statuses.map((s) => s.state)).toEqual(['starting', 'listening'])

    sr().say('ola mun', false)
    expect(statuses.at(-1)).toMatchObject({
      state: 'listening',
      heard: 'ola mun',
    })

    sr().say('ola mundo')
    expect(statuses.at(-1)).toMatchObject({ heard: 'ola mundo' })
  })

  it('network error stops with a message instead of looping silently', async () => {
    const { start, statuses, toasts } = setup()
    await start()

    sr().fail('network')

    expect(sr().running).toBe(false)
    expect(sr().starts).toBe(1)
    expect(toasts).toEqual(['editor.tools.speechRecognition.errors.network'])
    expect(statuses.at(-1)).toMatchObject({
      state: 'error',
      message: 'editor.tools.speechRecognition.errors.network',
    })
  })

  it('long silence stops with a no-speech message after several restarts', async () => {
    const { start, statuses, toasts } = setup()
    await start()

    for (let i = 0; i < 10 && sr().running; i++) sr().autoEnd()

    expect(sr().running).toBe(false)
    expect(toasts).toEqual(['editor.tools.speechRecognition.errors.noSpeech'])
    expect(statuses.at(-1)).toMatchObject({
      state: 'error',
      message: 'editor.tools.speechRecognition.errors.noSpeech',
    })
  })

  it('click toggles: second click stops', async () => {
    const { start, listening } = setup()
    await start()
    await start()

    expect(sr().running).toBe(false)
    expect(listening).toEqual([true, false])
  })
})

describe('voice typing in the workspace (milkdown)', () => {
  const createEditor = async () => {
    const root = document.createElement('div')
    document.body.appendChild(root)

    return Editor.make()
      .config((ctx) => {
        ctx.set(rootCtx, root)
        ctx.set(defaultValueCtx, '# Notas\n\nTexto inicial\n')
      })
      .use(commonmark)
      .create()
  }

  it('inserts dictated text at the cursor of the open workspace file', async () => {
    const app = setup()
    const editor = await createEditor()
    const view = editor.action((ctx) => ctx.get(editorViewCtx))

    // plugin-schemas announces the open editor
    app.emitter.emit('plugin-schemas-get-instance', {
      editor,
      file: { id: 'file-1' },
      view,
    })
    app.stores.PROJECT.base = 'annotations'

    // cursor at the end of "Texto inicial"
    const end = view.state.doc.content.size - 1
    view.dispatch(
      view.state.tr.setSelection(
        (view.state.selection.constructor as any).near(
          view.state.doc.resolve(end),
        ),
      ),
    )

    await app.start()
    sr().say('mais texto')
    advance(2500)
    sr().say('outra frase')

    expect(view.state.doc.textContent).toContain(
      'Texto inicial mais texto. Outra frase',
    )
    // chapter blocks untouched
    expect(app.stores.CONTEXT.entities[1].raw).toBe('')
  })

  it('shows the interim text next to the cursor without changing the document', async () => {
    const app = setup()
    const editor = await createEditor()
    const view = editor.action((ctx) => ctx.get(editorViewCtx))
    view.coordsAtPos = () =>
      ({ left: 10, top: 10, bottom: 20, right: 10 }) as any

    app.emitter.emit('plugin-schemas-get-instance', {
      editor,
      file: { id: 'f' },
      view,
    })
    app.stores.PROJECT.base = 'annotations'

    await app.start()
    const before = view.state.doc.toJSON()

    sr().say('quase', false)

    const overlay = document.querySelector('.bw-voice-interim')
    expect(overlay?.textContent).toBe('quase')
    expect(view.state.doc.toJSON()).toEqual(before)

    app.emitter.emit('plugin-voice-stop')
    expect(document.querySelector('.bw-voice-interim')).toBeNull()
  })

  it('asks for a target when the workspace editor is not open', async () => {
    const app = setup()
    app.stores.PROJECT.base = 'annotations'

    await app.start()
    sr().say('nada')
    sr().say('nada de novo')

    expect(app.toasts).toEqual([
      'editor.tools.speechRecognition.errors.noTarget',
    ])
  })
})
