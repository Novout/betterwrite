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
  options: any = { bionicReading: false },
  normalize: (stores: any) => void = () => {},
) => {
  const toBlob = vi
    .spyOn(docx.Packer, 'toBlob')
    .mockImplementation(async (doc: any) => {
      saved.doc = doc
      return new Blob([])
    })
  let run: any
  const emitter = { on: (_: string, cb: any) => (run = cb), emit: vi.fn() }
  const stores = {
    EDITOR: { configuration: { watermark: true } },
    ABSOLUTE: { bionicReading: false },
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
            font: 'Georgia',
            fontSize: 13,
            bold: true,
            lineHeight: 2,
            color: '#445566',
            background: '#ffffff',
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
  const toast = {
    info: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  }
  const hooks = {
    vueuse: { integration: { progress: { isLoading: { value: false } } } },
    substitution: { purge: (raw: string) => raw },
    transformer: {
      docx: () => ({
        entityAlignment: (v: string) => (v === 'Right' ? 'right' : 'both'),
      }),
    },
    env: { emptyLine: () => '&nbsp;', isDev: () => false },
    toast,
    i18n: { t: (k: string) => k },
    storage: { normalize: async () => normalize(stores) },
    project: {
      isBlankProject: () => false,
      utils: () => ({ exportFullName: () => 'x.docx' }),
    },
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

  /** paragraph that has the text */
  const find = (value: string) =>
    xml.split('<w:p>').find((p) => p.includes(value)) ?? ''

  return { files: entries.map((e) => e.filename), xml, find, toast }
}

describe('docx exporter', () => {
  it('writes headings, text formatting and lists', async () => {
    const { xml } = await generate()

    ;['Heading1', 'Heading2', 'Heading3'].forEach((style) => {
      expect(xml).toContain(`<w:pStyle w:val="${style}"/>`)
    })
    expect(xml).toMatch(/<w:b\/>(?:(?!<\/w:r>).)*>bold</)
    expect(xml).toMatch(/<w:i\/>(?:(?!<\/w:r>).)*>italic</)
    expect(xml).toMatch(/<w:u [^>]*w:val="single"(?:(?!<\/w:r>).)*>under</)
    expect(xml).toContain('<w:numPr>')
  })

  it('applies the custom paragraph style', async () => {
    const { xml } = await generate()
    const quoted = xml.split('<w:p>').find((p) => p.includes('>quoted<'))

    expect(quoted).toContain('<w:jc w:val="right"/>')
    expect(quoted).toContain('<w:color w:val="445566"/>')
  })

  it('uses every option of the custom style, in whole numbers', async () => {
    const { xml, find } = await generate()
    const quoted = find('>quoted<')

    expect(quoted).toContain('w:ascii="Georgia"')
    expect(quoted).toContain('<w:b/>')
    expect(quoted).toContain('w:before="15"')
    expect(quoted).toContain('w:after="30"')
    expect(quoted).toContain('w:line="480"')
    expect(quoted).not.toContain('<w:shd')
    expect(quoted).toContain('<w:sz w:val="20"/>')
    expect(xml).not.toMatch(/w:val="\d+\.\d+"/)
  })

  it('writes the titles as plain text, with their alignment', async () => {
    const { xml, find } = await generate(undefined, ({ PROJECT, DOCX }) => {
      DOCX.flow = [{ type: 'content' }]
      PROJECT.chapters[0].entities = [
        { type: 'heading-one', raw: 'Tom &amp; <b>Jerry</b>' },
        { type: 'page-break', raw: '' },
        { type: 'heading-one', raw: 'Next' },
      ]
    })

    expect(xml).toContain('>Tom &amp; Jerry<')
    // the alignment comes from the style, not from the paragraph
    expect(find('Tom &amp; Jerry')).not.toContain('<w:jc')
    expect(find('Tom &amp; Jerry')).not.toContain('<w:pageBreakBefore/>')
    // a single break, without an empty page between the titles
    expect(find('>Next<')).toContain('<w:pageBreakBefore/>')
    expect(xml.split('<w:pageBreakBefore/>')).toHaveLength(2)
  })

  it('writes the annotations, the lines and the checkbox', async () => {
    const { find } = await generate(undefined, ({ PROJECT, DOCX }) => {
      DOCX.flow.unshift({ type: 'annotation', raw: 'my note' })
      DOCX.styles.paragraph.italics = true
      PROJECT.chapters[0].entities = [
        { type: 'paragraph', raw: 'first<div>second</div>' },
        { type: 'list', raw: 'item<div>same item</div>' },
        {
          type: 'checkbox',
          raw: 'task',
          external: { checkbox: { select: true } },
        },
      ]
    })

    expect(find('my note')).toBeTruthy()
    expect(find('>first<')).not.toContain('>second<')
    expect(find('>second<')).toContain('<w:i/>')
    expect(find('>item<')).toContain('>same item<')
    expect(find('>item<')).not.toContain('w:firstLine')
    expect(find('>task<')).toContain('<w14:checked w14:val="1"/>')
  })

  it('embeds the images and reports the broken ones', async () => {
    const raw = `data:image/png;base64,${btoa(String.fromCharCode(...PNG))}`
    const image = (value: string) => ({
      type: 'image',
      raw: value,
      external: {
        image: {
          name: 'photo.png',
          alignment: 'right',
          size: { width: 1204, height: 400 },
        },
      },
    })
    const { find, toast } = await generate(undefined, ({ PROJECT }) => {
      PROJECT.chapters[0].entities = [
        image(raw),
        image('broken'),
        { ...image('&nbsp;'), type: 'drau' },
      ]
    })

    expect(find('photo.png')).toContain('<w:jc w:val="right"/>')
    // reduced to the width of the page: 602 x 200 px
    expect(find('photo.png')).toContain(`cx="${602 * 9525}" cy="${200 * 9525}"`)
    expect(toast.warning).toHaveBeenCalledTimes(1)
    expect(toast.error).not.toHaveBeenCalled()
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
