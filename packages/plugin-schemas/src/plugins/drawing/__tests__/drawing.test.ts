import { describe, it, expect } from 'vitest'
import {
  Editor,
  defaultValueCtx,
  rootCtx,
  editorViewCtx,
  commandsCtx,
} from '@milkdown/core'
import { commonmark } from '@milkdown/preset-commonmark'
import { getMarkdown } from '@milkdown/utils'
import {
  drawing,
  drawingFromDataUrl,
  drawingToDataUrl,
  insertDrawingCommand,
} from '../drawing-plugin'
import { sanitizeDrawing } from '../sanitize'

const STROKE =
  '<path d="M10 10 L120 80" stroke="currentColor" stroke-width="4" fill="none"></path>'

const docWithDrawing = (svg = STROKE, height = 240) => ({
  type: 'doc',
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'antes' }] },
    { type: 'drawing', attrs: { id: 'd1', svg, height } },
    { type: 'paragraph', content: [{ type: 'text', text: 'depois' }] },
  ],
})

const create = async (value: any) => {
  const root = document.createElement('div')
  document.body.appendChild(root)

  return Editor.make()
    .config((ctx) => {
      ctx.set(rootCtx, root)
      ctx.set(defaultValueCtx, value)
    })
    .use(commonmark)
    .use(drawing)
    .create()
}

const json = (editor: Editor) =>
  editor.action((ctx) => ctx.get(editorViewCtx).state.doc.toJSON())

describe('sanitizeDrawing', () => {
  it('keeps the shapes drauu produces', () => {
    const out = sanitizeDrawing(STROKE)
    expect(out).toContain('<path')
    expect(out).toContain('d="M10 10 L120 80"')
    expect(out).toContain('stroke="currentColor"')
  })

  it('keeps arrow markers referenced locally', () => {
    const out = sanitizeDrawing(
      '<defs><marker id="m1" refX="1"><path d="M0 0"></path></marker></defs><line x1="0" y1="0" x2="5" y2="5" marker-end="url(#m1)"></line>',
    )
    expect(out).toContain('marker-end="url(#m1)"')
    expect(out).toContain('<marker')
  })

  it('removes scripts, event handlers and external content', () => {
    const out = sanitizeDrawing(
      '<script>alert(1)</script>' +
        '<path d="M0 0" onclick="alert(2)" onload="alert(3)"></path>' +
        '<foreignObject><div>x</div></foreignObject>' +
        '<image href="https://evil.example/x.png"></image>' +
        '<a href="javascript:alert(4)"><path d="M1 1"></path></a>' +
        '<rect fill="url(https://evil.example/p)" width="2"></rect>',
    )

    expect(out).not.toMatch(
      /script|onclick|onload|foreignObject|<image|javascript|evil|<a/i,
    )
    expect(out).toContain('<path d="M0 0"')
    expect(out).toContain('<rect width="2"')
  })

  it('returns empty for invalid markup', () => {
    expect(sanitizeDrawing('<path')).toBe('')
    expect(sanitizeDrawing('')).toBe('')
  })
})

describe('drawing data url', () => {
  it('round trips svg and height (unicode safe)', () => {
    const url = drawingToDataUrl(STROKE, 600)
    expect(url.startsWith('data:image/svg+xml;base64,')).toBe(true)

    const back = drawingFromDataUrl(url)!
    expect(back.height).toBe(600)
    expect(back.svg).toContain('d="M10 10 L120 80"')
  })

  it('ignores other images', () => {
    expect(drawingFromDataUrl('https://example.com/a.png')).toBeUndefined()
  })
})

describe('drawing node in Milkdown', () => {
  it('persists in the workspace JSON (milkdownData)', async () => {
    const editor = await create({ type: 'json', value: docWithDrawing() })
    const doc = json(editor)

    expect(doc.content[1]).toEqual({
      type: 'drawing',
      attrs: { id: 'd1', svg: STROKE, height: 240 },
    })
  })

  it('renders the drawing as svg in the editor', async () => {
    const editor = await create({ type: 'json', value: docWithDrawing() })
    const dom = editor.action((ctx) => ctx.get(editorViewCtx).dom)
    const block = dom.querySelector('.bw-drawing svg')

    expect(block?.getAttribute('viewBox')).toBe('0 0 800 240')
    expect(block?.innerHTML).toContain('M10 10 L120 80')
  })

  it('never renders unsafe markup stored in a project', async () => {
    const editor = await create({
      type: 'json',
      value: docWithDrawing(
        '<path d="M0 0" onmouseover="alert(1)"></path><script>x</script>',
      ),
    })
    const html = editor.action((ctx) => ctx.get(editorViewCtx).dom.innerHTML)

    expect(html).not.toMatch(/onmouseover|<script/)
  })

  it('exports to markdown as an svg image and parses it back', async () => {
    const editor = await create({ type: 'json', value: docWithDrawing() })
    const md = editor.action(getMarkdown())

    expect(md).toMatch(/!\[bw-drawing\]\(data:image\/svg\+xml;base64,/)

    const back = await create(md)
    const node = json(back).content.find((n: any) => n.type === 'drawing')

    expect(node.attrs.height).toBe(240)
    expect(node.attrs.svg).toContain('M10 10 L120 80')
  })

  it('keeps regular markdown images as images', async () => {
    const editor = await create('![photo](https://example.com/a.png)\n')
    const para = json(editor).content[0]

    expect(para.content[0].type).toBe('image')
  })

  it('inserts an empty drawing with the command', async () => {
    const editor = await create('texto\n')

    editor.action((ctx) => ctx.get(commandsCtx).call(insertDrawingCommand.key))

    const node = json(editor).content.find((n: any) => n.type === 'drawing')
    expect(node).toBeTruthy()
    expect(node.attrs.svg).toBe('')
    expect(node.attrs.id).toMatch(/^drawing-/)
  })

  it('creates a drawing when typing ::draw', async () => {
    const editor = await create('\n')

    editor.action((ctx) => {
      const view = ctx.get(editorViewCtx)
      const text = '::draw '
      // simulate typing so input rules run
      for (const ch of text) {
        const { from, to } = view.state.selection
        const handled = view.someProp('handleTextInput', (f) =>
          f(view, from, to, ch, () => view.state.tr.insertText(ch, from, to)),
        )
        if (!handled) view.dispatch(view.state.tr.insertText(ch, from, to))
      }
    })

    const types = json(editor).content.map((n: any) => n.type)
    expect(types).toContain('drawing')
    expect(JSON.stringify(json(editor))).not.toContain('::draw')
  })
})
