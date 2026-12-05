/*
 * Drawing block for Milkdown (Workspace / annotations editor).
 *
 * - Node `drawing` (block, atom) with the SVG strokes in `attrs.svg`,
 *   persisted in `milkdownData` like any other node.
 * - Edited in place with drauu (same library as the chapter `drau` block).
 * - Markdown: exported as an SVG image `![bw-drawing](data:image/svg+xml...)`,
 *   readable by any markdown viewer, and parsed back into a drawing.
 */
import type { Ctx, MilkdownPlugin } from '@milkdown/ctx'
import { InputRule } from '@milkdown/prose/inputrules'
import type { Node as ProseNode } from '@milkdown/prose/model'
import type { Command } from '@milkdown/prose/state'
import type { EditorView, NodeView } from '@milkdown/prose/view'
import {
  $command,
  $ctx,
  $inputRule,
  $nodeSchema,
  $remark,
  $view,
} from '@milkdown/utils'
import { createDrauu, type Drauu, type DrawingMode } from 'drauu'
import { sanitizeDrawing } from './sanitize'

export const drawingId = 'drawing'
export const DRAWING_ALT = 'bw-drawing'

/** drawings use a fixed coordinate width; height is chosen per drawing */
export const DRAWING_WIDTH = 800

export interface DrawingConfig {
  heights: { label: string; value: number }[]
  colors: string[]
  labels: Record<
    | 'edit'
    | 'done'
    | 'pen'
    | 'line'
    | 'rectangle'
    | 'ellipse'
    | 'eraser'
    | 'undo'
    | 'redo'
    | 'clear'
    | 'size'
    | 'height'
    | 'empty',
    string
  >
}

export const drawingConfig = $ctx<DrawingConfig, 'drawingConfig'>(
  {
    heights: [
      { label: 'S', value: 240 },
      { label: 'M', value: 400 },
      { label: 'L', value: 600 },
    ],
    // currentColor follows the editor theme (light/dark)
    colors: [
      'currentColor',
      '#ef4444',
      '#f59e0b',
      '#22c55e',
      '#3b82f6',
      '#a855f7',
    ],
    labels: {
      edit: 'Edit drawing',
      done: 'Done',
      pen: 'Pen',
      line: 'Line',
      rectangle: 'Rectangle',
      ellipse: 'Ellipse',
      eraser: 'Eraser',
      undo: 'Undo',
      redo: 'Redo',
      clear: 'Clear',
      size: 'Size',
      height: 'Height',
      empty: 'Double-click to draw',
    },
  },
  'drawingConfig',
)

const newId = () =>
  `drawing-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

/* ------------------------------------------------------------------ SVG -- */

const toBase64 = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))

const fromBase64 = (b64: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)))

/** standalone SVG (for markdown export / other viewers) */
export const drawingToSvg = (svg: string, height: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${DRAWING_WIDTH} ${height}" width="${DRAWING_WIDTH}" height="${height}" color="#1f2937">${sanitizeDrawing(svg)}</svg>`

export const drawingToDataUrl = (svg: string, height: number) =>
  `data:image/svg+xml;base64,${toBase64(drawingToSvg(svg, height))}`

/** inverse of `drawingToDataUrl`; undefined if it is not a drawing */
export const drawingFromDataUrl = (
  url: string,
): { svg: string; height: number } | undefined => {
  const prefix = 'data:image/svg+xml;base64,'
  if (!url?.startsWith(prefix)) return undefined

  try {
    const doc = new DOMParser().parseFromString(
      fromBase64(url.slice(prefix.length)),
      'image/svg+xml',
    )
    const root = doc.documentElement
    const height = Number(root.getAttribute('viewBox')?.split(/\s+/)[3])

    return {
      svg: sanitizeDrawing(root.innerHTML),
      height: Number.isFinite(height) && height > 0 ? height : 400,
    }
  } catch {
    return undefined
  }
}

/* --------------------------------------------------------------- schema -- */

export const drawingSchema = $nodeSchema(drawingId, () => ({
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,
  marks: '',
  attrs: {
    id: { default: '' },
    svg: { default: '' },
    height: { default: 400 },
  },
  parseDOM: [
    {
      tag: `div[data-type="${drawingId}"]`,
      getAttrs: (dom) => {
        const el = dom as HTMLElement
        return {
          id: el.dataset.id || newId(),
          svg: sanitizeDrawing(el.dataset.svg ?? ''),
          height: Number(el.dataset.height) || 400,
        }
      },
    },
  ],
  toDOM: (node) => [
    'div',
    {
      'data-type': drawingId,
      'data-id': node.attrs.id,
      'data-svg': node.attrs.svg,
      'data-height': String(node.attrs.height),
    },
  ],
  parseMarkdown: {
    // produced by `remarkDrawing` below
    match: (node) => node.type === MDAST_DRAWING,
    runner: (state, node, type) => {
      state.addNode(type, {
        id: newId(),
        svg: node.svg as string,
        height: node.height as number,
      })
    },
  },
  toMarkdown: {
    match: (node) => node.type.name === drawingId,
    // a markdown image must live inside a paragraph
    runner: (state, node) => {
      state
        .openNode('paragraph')
        .addNode('image', undefined, undefined, {
          title: null,
          alt: DRAWING_ALT,
          url: drawingToDataUrl(node.attrs.svg, node.attrs.height),
        })
        .closeNode()
    },
  },
}))

const MDAST_DRAWING = 'bwDrawing'

type MdNode = {
  type: string
  children?: MdNode[]
  alt?: string
  url?: string
  [key: string]: unknown
}

/**
 * In markdown an image is inline (inside a paragraph) but a drawing is a
 * block: a paragraph whose only content is a `bw-drawing` svg image becomes
 * a `bwDrawing` block node. Other images are left untouched.
 */
export const remarkDrawing = $remark<'remarkDrawing', undefined>(
  'remarkDrawing',
  () => () => (tree: unknown) => {
    const walk = (node: MdNode) => {
      node.children?.forEach((child, i) => {
        const only = child.type === 'paragraph' && child.children?.length === 1
        const image = only ? child.children![0] : undefined

        if (image?.type === 'image' && image.alt === DRAWING_ALT) {
          const drawing = drawingFromDataUrl(image.url ?? '')

          if (drawing) {
            node.children![i] = { type: MDAST_DRAWING, ...drawing }
            return
          }
        }

        walk(child)
      })
    }

    walk(tree as MdNode)
  },
)

/* ------------------------------------------------------------ node view -- */

// a drawing inserted by the command opens in edit mode right away
let editOnCreate: string | undefined

const button = (label: string, title: string, onClick: () => void) => {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = 'bw-drawing__button'
  el.textContent = label
  el.title = title
  el.setAttribute('aria-label', title)
  el.addEventListener('mousedown', (e) => e.preventDefault())
  el.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
    onClick()
  })
  return el
}

class DrawingView implements NodeView {
  dom: HTMLElement
  #node: ProseNode
  #view: EditorView
  #getPos: () => number | undefined
  #config: DrawingConfig

  #svg: SVGSVGElement
  #toolbar: HTMLElement
  #editButton: HTMLButtonElement
  #drauu: Drauu | null = null
  #unsubscribe: (() => void)[] = []
  #brush = { mode: 'stylus' as DrawingMode, color: 'currentColor', size: 4 }

  constructor(
    node: ProseNode,
    view: EditorView,
    getPos: () => number | undefined,
    config: DrawingConfig,
  ) {
    this.#node = node
    this.#view = view
    this.#getPos = getPos
    this.#config = config

    this.dom = document.createElement('div')
    this.dom.className = 'bw-drawing'
    this.dom.dataset.type = drawingId
    this.dom.contentEditable = 'false'

    this.#toolbar = document.createElement('div')
    this.#toolbar.className = 'bw-drawing__toolbar'

    this.#svg = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'svg',
    ) as SVGSVGElement
    this.#svg.classList.add('bw-drawing__canvas')
    this.#svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')

    this.#editButton = button('✎', config.labels.edit, () => this.edit())
    this.#editButton.classList.add('bw-drawing__edit')

    this.dom.append(this.#toolbar, this.#svg, this.#editButton)
    this.dom.addEventListener('dblclick', () => {
      if (!this.#drauu) this.edit()
    })

    this.render()

    if (editOnCreate && node.attrs.id === editOnCreate) {
      editOnCreate = undefined
      // after ProseMirror attached the view to the document
      requestAnimationFrame(() => this.edit())
    }
  }

  get editing() {
    return !!this.#drauu
  }

  render() {
    const { svg, height } = this.#node.attrs

    this.#svg.setAttribute('viewBox', `0 0 ${DRAWING_WIDTH} ${height}`)
    this.dom.style.setProperty(
      '--bw-drawing-ratio',
      `${DRAWING_WIDTH} / ${height}`,
    )

    if (!this.editing) this.#svg.innerHTML = sanitizeDrawing(svg)

    this.dom.classList.toggle('bw-drawing--empty', !svg && !this.editing)
    this.dom.dataset.empty = this.#config.labels.empty
  }

  edit() {
    if (this.#drauu || !this.#view.editable) return

    this.dom.classList.add('bw-drawing--editing')
    this.dom.classList.remove('bw-drawing--empty')

    this.#drauu = createDrauu({ el: this.#svg, brush: { ...this.#brush } })
    this.#drauu.load(sanitizeDrawing(this.#node.attrs.svg))

    this.#unsubscribe.push(
      this.#drauu.on('committed', () => this.save()),
      this.#drauu.on('changed', () => this.refreshHistory()),
    )

    this.buildToolbar()
  }

  done() {
    if (!this.#drauu) return

    this.save()
    this.#unsubscribe.forEach((fn) => fn())
    this.#unsubscribe = []
    this.#drauu.unmount()
    this.#drauu = null
    this.#toolbar.replaceChildren()

    this.dom.classList.remove('bw-drawing--editing')
    this.render()
  }

  save() {
    if (!this.#drauu) return

    const svg = this.#drauu.dump()
    if (svg === this.#node.attrs.svg) return

    this.setAttrs({ svg })
  }

  setAttrs(attrs: Partial<{ svg: string; height: number }>) {
    const pos = this.#getPos()
    if (pos === undefined) return

    this.#view.dispatch(
      this.#view.state.tr.setNodeMarkup(pos, undefined, {
        ...this.#node.attrs,
        ...attrs,
      }),
    )
  }

  #historyButtons: { undo?: HTMLButtonElement; redo?: HTMLButtonElement } = {}

  refreshHistory() {
    const d = this.#drauu
    if (!d) return

    if (this.#historyButtons.undo)
      this.#historyButtons.undo.disabled = !d.canUndo()
    if (this.#historyButtons.redo)
      this.#historyButtons.redo.disabled = !d.canRedo()
  }

  buildToolbar() {
    const { labels, colors, heights } = this.#config
    const bar = this.#toolbar
    bar.replaceChildren()

    const group = () => {
      const g = document.createElement('div')
      g.className = 'bw-drawing__group'
      bar.append(g)
      return g
    }

    const setActive = (
      g: HTMLElement,
      active: HTMLElement,
      cls = 'bw-drawing__button--active',
    ) => {
      g.querySelectorAll('.' + cls).forEach((el) => el.classList.remove(cls))
      active.classList.add(cls)
    }

    // tools
    const tools = group()
    const modes: [DrawingMode, string, string][] = [
      ['stylus', '✎', labels.pen],
      ['line', '╱', labels.line],
      ['rectangle', '▭', labels.rectangle],
      ['ellipse', '◯', labels.ellipse],
      ['eraseLine', '⌫', labels.eraser],
    ]
    modes.forEach(([mode, icon, title]) => {
      const b = button(icon, title, () => {
        this.#brush.mode = mode
        this.#drauu!.mode = mode
        setActive(tools, b)
      })
      if (mode === this.#brush.mode)
        b.classList.add('bw-drawing__button--active')
      tools.append(b)
    })

    // colors
    const palette = group()
    colors.forEach((color) => {
      const b = button('', color === 'currentColor' ? 'Auto' : color, () => {
        this.#brush.color = color
        this.#drauu!.brush.color = color
        setActive(palette, b)
      })
      b.classList.add('bw-drawing__color')
      b.style.setProperty('--bw-drawing-color', color)
      if (color === this.#brush.color)
        b.classList.add('bw-drawing__button--active')
      palette.append(b)
    })

    // stroke size
    const sizes = group()
    const size = document.createElement('input')
    size.type = 'range'
    size.min = '1'
    size.max = '24'
    size.value = String(this.#brush.size)
    size.title = labels.size
    size.setAttribute('aria-label', labels.size)
    size.className = 'bw-drawing__size'
    size.addEventListener('input', () => {
      this.#brush.size = Number(size.value)
      this.#drauu!.brush.size = this.#brush.size
    })
    sizes.append(size)

    // canvas height
    const height = group()
    heights.forEach(({ label, value }) => {
      const b = button(label, `${labels.height}: ${value}`, () => {
        this.setAttrs({ height: value })
        setActive(height, b)
      })
      if (value === this.#node.attrs.height)
        b.classList.add('bw-drawing__button--active')
      height.append(b)
    })

    // history
    const history = group()
    this.#historyButtons.undo = button('↶', labels.undo, () => {
      this.#drauu?.undo()
      this.save()
    })
    this.#historyButtons.redo = button('↷', labels.redo, () => {
      this.#drauu?.redo()
      this.save()
    })
    history.append(
      this.#historyButtons.undo,
      this.#historyButtons.redo,
      button('🗑', labels.clear, () => {
        this.#drauu?.clear()
        this.save()
      }),
    )
    this.refreshHistory()

    const done = button(labels.done, labels.done, () => this.done())
    done.classList.add('bw-drawing__done')
    bar.append(done)
  }

  update(node: ProseNode) {
    if (node.type !== this.#node.type) return false

    this.#node = node
    this.render()

    return true
  }

  selectNode() {
    this.dom.classList.add('bw-drawing--selected')
  }

  deselectNode() {
    this.dom.classList.remove('bw-drawing--selected')
  }

  // while editing, pointer/keyboard events belong to the canvas and toolbar
  stopEvent(event: Event) {
    if (this.editing) return true

    // the edit button must not select/drag the node
    return this.#editButton.contains(event.target as Node)
  }

  ignoreMutation() {
    return true
  }

  destroy() {
    this.#unsubscribe.forEach((fn) => fn())
    this.#drauu?.unmount()
    this.#drauu = null
  }
}

export const drawingView = $view(
  drawingSchema.node,
  (ctx: Ctx) => (node, view, getPos) =>
    new DrawingView(
      node,
      view,
      getPos as () => number | undefined,
      ctx.get(drawingConfig.key),
    ),
)

/* ------------------------------------------------------ insert / rules -- */

const createDrawing = (ctx: Ctx) => {
  const id = newId()
  editOnCreate = id

  return drawingSchema.type(ctx).create({ id })
}

/** inserts an empty drawing at the selection and opens it for drawing */
export const insertDrawingCommand = $command(
  'InsertDrawing',
  (ctx) => (): Command => (state, dispatch) => {
    if (!dispatch) return true

    dispatch(state.tr.replaceSelectionWith(createDrawing(ctx)).scrollIntoView())

    return true
  },
)

/** typing `::draw ` or `::desenho ` creates a drawing */
export const drawingInputRule = $inputRule(
  (ctx) =>
    new InputRule(/^::(draw|desenho)\s$/, (state, _match, start, end) => {
      const $start = state.doc.resolve(start)
      const type = drawingSchema.type(ctx)

      if (
        !$start
          .node(-1)
          .canReplaceWith($start.index(-1), $start.indexAfter(-1), type)
      )
        return null

      const tr = state.tr.delete(start, end)
      const $pos = tr.doc.resolve(start)

      // empty paragraph left behind: replace it with the drawing
      if ($pos.parent.content.size === 0)
        return tr.replaceWith($pos.before(), $pos.after(), createDrawing(ctx))

      return tr.insert($pos.after(), createDrawing(ctx))
    }),
)

/** all plugins: `editor.use(drawing)` */
export const drawing: MilkdownPlugin[] = [
  drawingConfig,
  remarkDrawing,
  drawingSchema,
  drawingView,
  insertDrawingCommand,
  drawingInputRule,
].flat()
