import { describe, expect, it, vi } from 'vitest'
import * as zip from '@zip.js/zip.js'
import * as docx from 'docx'
import { PluginDocxSet } from '../set'

// 1x1 transparent PNG
const PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  ),
  (c) => c.charCodeAt(0),
)

vi.mock('better-write-plugin-core', async (original) => ({
  ...(await original<object>()),
  getWatermark: async () => ({ dataUrl: '', data: PNG, ratio: 0.5 }),
}))

const saved = vi.hoisted(() => ({ doc: null as any }))

vi.mock('file-saver', () => ({ saveAs: vi.fn() }))

const text = (size: number, extra = {}) => ({
  bold: true,
  italics: false,
  color: '#112233',
  size,
  margin: { top: 35, bottom: 35 },
  alignment: 'Justify',
  ...extra,
})

const generate = async (
  options = { bionicReading: false },
  normalize: (stores: any) => void = () => {},
) => {
  const toBlob = vi
    .spyOn(docx.Packer, 'toBlob')
    .mockImplementation(async (doc: any) => {
      saved.doc = doc
      return new Blob([])
    })
  let run: any
  const emitter = { on: (_: string, cb: any) => (run = cb) }
  const stores = {
    EDITOR: { configuration: { watermark: true } },
    DOCX: {
      flow: [{ type: 'content' }, { type: 'break-page' }, { type: 'bw' }],
      styles: {
        headingOne: text(43),
        headingTwo: text(32),
        headingThree: text(26),
        paragraph: text(15, { bold: false, indent: 3 }),
      },
    },
    PROJECT: {
      creator: 'Author',
      nameRaw: 'Name',
      subject: 'Subject',
      keywords: 'a, b',
      templates: {
        generators: [
          {
            className: 'quote',
            fontSize: 13,
            color: '#445566',
            margin: { top: 1, bottom: 2 },
            alignment: 'Right',
            indent: 1,
          },
        ],
      },
      chapters: [
        {
          entities: [
            { type: 'heading-one', raw: 'One' },
            { type: 'heading-two', raw: 'Two' },
            { type: 'heading-three', raw: 'Three' },
            {
              type: 'paragraph',
              raw: 'plain <b>bold</b> <i>italic</i> <u>under</u> & end',
            },
            { type: 'paragraph', raw: '' },
            { type: 'list', raw: 'item' },
            { type: 'checkbox', raw: 'check' },
            {
              type: 'paragraph',
              raw: 'quoted',
              external: { paragraph: { active: true, class: 'quote' } },
            },
            { type: 'line-break', raw: '' },
            { type: 'page-break', raw: '' },
          ],
        },
      ],
    },
  }
  const hooks = {
    vueuse: { integration: { progress: { isLoading: { value: false } } } },
    substitution: { purge: (raw: string) => raw },
    transformer: {
      docx: () => ({
        entityAlignment: (v: string) => (v === 'Right' ? 'right' : 'both'),
      }),
    },
    env: { emptyLine: () => '&nbsp;' },
    toast: { info() {}, success() {}, error() {} },
    i18n: { t: (k: string) => k },
    storage: { normalize: async () => normalize(stores) },
    project: { utils: () => ({ exportFullName: () => 'x.docx' }) },
  }

  PluginDocxSet(emitter as any, stores as any, hooks as any)
  await run(options)
  await vi.waitFor(() => expect(toBlob).toHaveBeenCalled())
  toBlob.mockRestore()

  const bytes = new Uint8Array(await docx.Packer.toBuffer(saved.doc))
  const entries = await new zip.ZipReader(
    new zip.Uint8ArrayReader(bytes),
  ).getEntries()
  const document = entries.find((e) => e.filename === 'word/document.xml')!
  const xml: string = await (document as any).getData(new zip.TextWriter(), {
    useWebWorkers: false,
  })

  return { files: entries.map((e) => e.filename), xml }
}

describe('docx exporter', () => {
  it('writes headings, text formatting and lists', async () => {
    const { xml } = await generate()

    ;['Heading1', 'Heading2', 'Heading3'].forEach((style) => {
      expect(xml).toContain(`<w:pStyle w:val="${style}"/>`)
    })
    expect(xml).toMatch(/<w:b\/>(?:(?!<\/w:r>).)*>bold</)
    expect(xml).toMatch(/<w:i\/>(?:(?!<\/w:r>).)*>italic</)
    expect(xml).toMatch(/<w:u [^>]*w:val="double"(?:(?!<\/w:r>).)*>under</)
    expect(xml).toContain('<w:numPr>')
  })

  it('applies the custom paragraph style', async () => {
    const { xml } = await generate()
    const quoted = xml.split('<w:p>').find((p) => p.includes('>quoted<'))

    expect(quoted).toContain('<w:jc w:val="right"/>')
    expect(quoted).toContain('<w:color w:val="445566"/>')
  })

  it('embeds the watermark as a png', async () => {
    const { files, xml } = await generate()

    expect(files.some((name) => /^word\/media\/.+\.png$/.test(name))).toBe(true)
    expect(xml).toContain('behindDoc="1"')
  })

  it('includes the text saved right before generating', async () => {
    const { xml } = await generate(undefined, ({ PROJECT }) => {
      PROJECT.chapters[0].entities[3].raw =
        'last <i class="font-bold text-sm">typed</i>'
    })

    expect(xml).toContain('>last ')
    // the bold of the substitutions is bold, not italic
    const run = xml.split('<w:r>').find((r) => r.includes('>typed<'))
    expect(run).toContain('<w:b/>')
    expect(run).not.toContain('<w:i/>')
  })

  it('bolds the start of each word in bionic reading', async () => {
    const { xml } = await generate({ bionicReading: true })

    expect(xml).toMatch(/<w:b\/>(?:(?!<\/w:r>).)*>pla</)
  })
})
