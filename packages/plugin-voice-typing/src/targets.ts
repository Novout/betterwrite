import { PluginTypes } from 'better-write-types'
import { joinPhrase } from './punctuation'

/** where dictated text goes */
export interface DictationTarget {
  /** identity: a different key means the user moved somewhere else */
  readonly key: string
  /** still on screen / usable */
  valid(): boolean
  /** a recognized final phrase */
  final(phrase: string, gap: number): void
  /** live (not yet final) transcript, shown but not saved */
  interim(text: string): void
  /** end of dictation in this target: clear previews */
  finish(): void
}

/* ---------------------------------------------- chapter (entity) target -- */

// blocks that hold text
const NON_TEXT = new Set(['image', 'drau', 'line-break', 'page-break'])

export const entityTarget = (
  index: number,
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
): DictationTarget | null => {
  const entity = stores.CONTEXT.entities[index]

  if (!entity || NON_TEXT.has(entity.type)) return null

  const chapter = stores.CONTEXT.id
  const raw = entity.raw === hooks.env.emptyLine() ? '' : (entity.raw ?? '')
  let text = raw.trimEnd()

  // only touch the block when a preview is (or was just) on screen, so
  // finishing never rewrites text the user typed by hand meanwhile
  let previewing = false

  const emitInterim = (interim: string) => {
    if (!interim && !previewing) return
    previewing = !!interim
    ;(emitter.emit as (...a: any[]) => void)('entity-speech-interim', {
      id: index,
      base: text,
      interim,
    })
  }

  hooks.project.utils().resetAllVisual()
  entity.visual.warning = true

  return {
    key: `entity:${chapter}:${index}`,
    valid: () =>
      stores.PROJECT.base === 'chapter' &&
      stores.CONTEXT.id === chapter &&
      stores.CONTEXT.entities[index] === entity,
    final(phrase, gap) {
      const joined = joinPhrase(text, phrase, gap)
      if (!joined.text) return

      text = text.slice(0, text.length - joined.trimBefore) + joined.text

      // the final text replaces the preview
      previewing = false

      // same event as before (component → `entity-speech-recognition`)
      emitter.emit('plugin-voice-mutate', { id: index, result: text })
    },
    interim(value) {
      emitInterim(value)
    },
    finish() {
      // removes the interim preview from the block
      emitInterim('')
      entity.visual.warning = false
    },
  }
}

/* ------------------------------------------- workspace (milkdown) target -- */

/** the subset of a ProseMirror EditorView used here */
export interface DictationView {
  dom: HTMLElement
  state: any
  dispatch(tr: any): void
  coordsAtPos(pos: number): { left: number; bottom: number; top: number }
}

export const milkdownTarget = (
  view: DictationView,
  fileId: string | undefined,
  stores: PluginTypes.PluginStores,
): DictationTarget => {
  let overlay: HTMLElement | null = null

  const removeOverlay = () => {
    overlay?.remove()
    overlay = null
  }

  return {
    key: `milkdown:${fileId ?? ''}`,
    valid: () => stores.PROJECT.base === 'annotations' && view.dom.isConnected,
    final(phrase, gap) {
      removeOverlay()

      const { state } = view
      const { $from, from } = state.selection

      // only plain text positions (not inside an atom like a drawing)
      if (!$from.parent.isTextblock) return

      const before = $from.parent.textBetween(
        0,
        $from.parentOffset,
        undefined,
        '￼',
      )
      const joined = joinPhrase(before, phrase, gap)
      if (!joined.text) return

      const tr = state.tr
      if (joined.trimBefore) tr.delete(from - joined.trimBefore, from)
      tr.insertText(joined.text, tr.selection.from, tr.selection.to)

      // saved by the workspace listener like regular typing
      view.dispatch(tr.scrollIntoView())
    },
    interim(value) {
      if (!value) return removeOverlay()

      if (!overlay) {
        overlay = document.createElement('div')
        overlay.className = 'bw-voice-interim'
        overlay.setAttribute('aria-live', 'polite')
        Object.assign(overlay.style, {
          position: 'fixed',
          zIndex: '9999',
          maxWidth: '60vw',
          padding: '0.25rem 0.5rem',
          borderRadius: '0.375rem',
          fontStyle: 'italic',
          opacity: '0.8',
          pointerEvents: 'none',
          color: 'var(--theme-milkdown-primary, inherit)',
          background: 'var(--theme-milkdown-surface, rgba(0,0,0,.6))',
          boxShadow: '0 2px 8px rgba(0,0,0,.25)',
        } as CSSStyleDeclaration)
        document.body.appendChild(overlay)
      }

      overlay.textContent = value

      try {
        const pos = view.coordsAtPos(view.state.selection.head)
        overlay.style.left = `${pos.left}px`
        overlay.style.top = `${pos.bottom + 6}px`
      } catch {
        // position unavailable (e.g. editor re-rendering)
      }
    },
    finish: removeOverlay,
  }
}
