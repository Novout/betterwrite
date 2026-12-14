import { PluginTypes } from 'better-write-types'
import { computed } from 'vue-demi'

export const GlobalSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  // the editor mounts on every visit and the listeners below live on
  // `window`: register them once (twice would open and close Find at once)
  let registered = false

  emitter.on('call-editor-mounted', () => {
    if (registered) return
    registered = true

    const isThirdPartyShortcut = computed(
      () => stores.PROJECT.base === 'annotations',
    )

    // only the shortcuts handled below lose the browser default (Ctrl+F is the
    // browser find, Ctrl+H the history…). Every other Ctrl/Alt combination
    // keeps working: Ctrl+X/Y, Ctrl+Backspace, Ctrl+arrows, AltGr characters.
    const handled = {
      ctrl: ['f', 'h', 's'],
      ctrlShift: ['p', 'e', 'h', 't', 's'],
    }

    /** single-line text selected in the editor (prefills Find / Replace) */
    const selectedText = () => {
      // the text selected inside a field (e.g. the Find input itself, which
      // opens with its query selected) is not a document selection
      const active = document.activeElement
      if (active instanceof HTMLInputElement) return ''
      if (active instanceof HTMLTextAreaElement) return ''

      const text = (window.getSelection()?.toString() ?? '').trim()

      if (!text || /[\r\n]/.test(text)) return ''

      return text.slice(0, 200)
    }

    /**
     * Ctrl+F / Ctrl+H: opens the panel with the selection (or the query of the
     * other panel). Pressed again with nothing selected, it closes.
     */
    const openSearch = (kind: 'finder' | 'switcher') => {
      if (isThirdPartyShortcut.value) return

      const other = kind === 'finder' ? 'switcher' : 'finder'
      const text = selectedText()

      if (stores.ABSOLUTE.shortcuts[kind] && !text) {
        stores.ABSOLUTE.shortcuts[kind] = false
        return
      }

      stores.EXTERNALS[kind].seed = text || stores.EXTERNALS[other].value || ''

      stores.ABSOLUTE.shortcuts[other] = false
      stores.ABSOLUTE.shortcuts[kind] = true
    }

    const keys = hooks.vueuse.core.useMagicKeys({
      passive: false,
      onEventFired(e: KeyboardEvent) {
        if (e.type !== 'keydown' || isThirdPartyShortcut.value) return
        if (!(e.ctrlKey || e.metaKey) || e.altKey) return

        const key = e.key?.toLowerCase()
        const list = e.shiftKey ? handled.ctrlShift : handled.ctrl

        if (!list.includes(key)) return

        e.preventDefault()

        // Find / Replace straight from the event: the pressed-keys state of
        // useMagicKeys misses the keyup when the panel takes the focus
        if (e.shiftKey || e.repeat) return
        if (key === 'f') openSearch('finder')
        if (key === 'h') openSearch('switcher')
      },
    })

    const whenever = hooks.vueuse.core.whenever

    if (!keys || !whenever) return

    whenever(keys.ctrl_shift_p, () => {
      emitter.emit('plugin-pdf-generate', {
        chapters: hooks.project.utils().getChaptersSelection(),
        color: 'RGB',
      })
    })

    whenever(keys.ctrl_shift_e, () => {
      emitter.emit('plugin-epub-generate')
    })

    whenever(keys.ctrl_shift_h, () => {
      emitter.emit('plugin-html-generate')
    })

    whenever(keys.ctrl_shift_t, () => {
      emitter.emit('plugin-txt-generate')
    })

    whenever(keys.ctrl_s, async () => {
      await hooks.local.onSaveProject()
    })

    whenever(keys.ctrl_shift_s, async () => {
      await hooks.cloud.saveProject(undefined)
    })

    whenever(keys.F11, () => {
      hooks.utils.context().fullscreen()
    })

    if (hooks.env.isDev()) {
      whenever(keys.ctrl_d, () => {
        stores.ABSOLUTE.cmd = !stores.ABSOLUTE.cmd
      })
    }
  })
}
