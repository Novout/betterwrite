import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PluginPDFSet } from '../generate'

const PNG = 'data:image/png;base64,iVBORw0KGgo='

const pdf = vi.hoisted(() => ({
  docs: [] as any[],
  fonts: {} as Record<string, any>,
  fail: (_: any): void => {},
}))

const google = vi.hoisted(() => ({ get: vi.fn() }))

vi.mock('file-saver', () => ({ saveAs: vi.fn() }))
vi.mock('better-write-google-fonts-api', () => google)
vi.mock('pdfmake/build/vfs_fonts.js', () => ({ default: {} }))
vi.mock('vue3-pdfmake', () => ({
  usePDF: () => ({
    addVirtualFileSystem: () => {},
    setFonts: (fonts: any) => (pdf.fonts = fonts),
    createPdf: (doc: any) => ({
      getStream: async () => {},
      getBlob: async () => {
        pdf.fail(pdf.fonts)
        pdf.docs.push(doc)
        return new Blob([])
      },
    }),
  }),
}))

const labels = {
  orientation: { portrait: 'Retrato', landscape: 'Paisagem' },
  footer: { style: { simple: 'Simples', counter: 'Contador' } },
  summary: { style: { default: 'Padrão' } },
  alignment: {
    default: 'Padrão',
    justify: 'Justificado',
    left: 'Esquerda',
    center: 'Centro',
    right: 'Direita',
  },
}

const heading = () => ({
  font: 'Roboto',
  fontSize: 20,
  lineHeight: 1,
  alignment: 'Centro',
  characterSpacing: 0,
  color: '#000000',
  decorationColor: '',
  margin: { top: 1, bottom: 1 },
})

const create = (entities: any[], change: (stores: any) => void = () => {}) => {
  const listeners: Record<string, any> = {}
  const emitter = {
    on: (name: string, cb: any) => (listeners[name] = cb),
    emit: vi.fn(),
  }
  const stores: any = {
    EDITOR: { configuration: { watermark: false } },
    ABSOLUTE: { load: false, bionicReading: false },
    PDF: {
      normalize: {},
      fonts: [],
      loadFonts({ normalize }: any) {
        this.normalize = normalize
      },
      styles: {
        base: {
          pageSize: 'A4',
          pageOrientation: 'Retrato',
          pageMargins: { left: 40, top: 20, right: 40, bottom: 20 },
          background: { color: '#FFFFFF', data: '', main: '' },
          note: { text: '' },
          summary: { type: 'Padrão', fontFamily: 'Roboto', fontSize: 10 },
          header: { fontFamily: 'Roboto' },
          footer: { fontFamily: 'Roboto' },
        },
        paragraph: { ...heading(), font: 'EB Garamond', indent: 3 },
        headingOne: heading(),
        headingTwo: heading(),
        headingThree: heading(),
        lineBreak: { spacing: 5, image: { active: false, data: '' } },
        switcher: {},
      },
    },
    PROJECT: {
      name: 'book',
      nameRaw: 'Book',
      templates: { generators: [] },
      chapters: [{ entities }],
      pdf: {
        encryption: { userPassword: 'user', ownerPassword: 'owner' },
        permissions: { copying: false },
      },
    },
  }
  const toast = {
    info: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  }
  const hooks: any = {
    toast,
    emitter: { emit: vi.fn() },
    vueuse: { core: { useOnline: () => ({ value: true }) } },
    substitution: { purge: (raw: string) => raw.replaceAll('before', 'after') },
    storage: { normalize: vi.fn(async () => {}) },
    i18n: {
      t: (key: string) => key,
      availableLocales: ['pt-BR'],
      getLocaleMessage: () => ({ editor: { pdf: { configuration: labels } } }),
    },
    env: {
      isDev: () => false,
      isEmptyProject: () => false,
      emptyLine: () => '&nbsp;',
      googleFontsKey: () => 'key',
      googleMaxFonts: () => 10,
    },
    defines: {
      pdf: () => ({
        base: () => ({ pageSizeFixes: () => ({ A4: [595, 841] }) }),
      }),
    },
    project: {
      isBlankProject: () => false,
      isCreativeProject: () => false,
      utils: () => ({ exportFullName: () => 'Book.pdf' }),
    },
  }

  change(stores)
  PluginPDFSet(emitter as any, stores, hooks)

  return {
    stores,
    hooks,
    toast,
    run: async (options: any = {}) => {
      await listeners['plugin-pdf-generate'](options)
      await vi.waitFor(() => expect(hooks.emitter.emit).toHaveBeenCalled())

      return pdf.docs.at(-1)
    },
  }
}

const text = (node: any): string =>
  Array.isArray(node)
    ? node.map(text).join('')
    : typeof node === 'object'
      ? text(node.text)
      : node

describe('pdf exporter', () => {
  beforeEach(() => {
    pdf.docs = []
    pdf.fonts = {}
    pdf.fail = () => {}
    google.get.mockReset().mockRejectedValue(new Error('403'))
  })

  it('generates with the standard font when the Google Fonts fail', async () => {
    const { run, stores, toast, hooks } = create([
      { type: 'paragraph', raw: 'text' },
    ])
    const doc = await run()

    expect(doc.styles.paragraph.font).toBe('Roboto')
    expect(Object.keys(pdf.fonts)).toEqual(['Roboto'])
    expect(toast.success).toHaveBeenCalled()
    expect(stores.ABSOLUTE.load).toBe(false)
    expect(hooks.storage.normalize).toHaveBeenCalled()
  })

  it('generates again without a font that could not be downloaded', async () => {
    google.get.mockResolvedValue({
      names: ['EB Garamond'],
      normalize: { 'EB Garamond': { normal: 'https://font' } },
    })
    pdf.fail = (fonts) => {
      if (fonts['EB Garamond']) throw new Error('Failed to fetch')
    }

    const { run, toast } = create([{ type: 'paragraph', raw: 'text' }])
    const doc = await run()

    expect(doc.styles.paragraph.font).toBe('Roboto')
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('releases the editor when the document fails', async () => {
    pdf.fail = () => {
      throw new Error('broken')
    }

    const { run, stores, toast, hooks } = create([])
    await run()

    expect(toast.error).toHaveBeenCalled()
    expect(stores.ABSOLUTE.load).toBe(false)
    expect(hooks.emitter.emit).toHaveBeenCalledWith('pdf-preview-exists', false)
  })

  it('writes the text as it is seen in the editor', async () => {
    const { run } = create([
      { type: 'heading-one', raw: 'Tom &amp; <b>Jerry</b> before' },
      { type: 'paragraph', raw: 'a <i class="font-bold">b</i> before' },
      { type: 'list', raw: 'one' },
      { type: 'list', raw: 'two' },
      { type: 'paragraph', raw: '' },
      { type: 'paragraph', raw: 'end' },
    ])
    // the heading goes in a block with the space of the first lines
    const [title, , ...content] = (await run()).content

    expect(title.stack[0].text).toBe('Tom & Jerry after')
    expect(text(content[0])).toBe('\t\t\ta b after\n')
    expect(
      content[0].text[0].text.find(({ text }: any) => text === 'b'),
    ).toMatchObject({ bold: true, italics: false })
    // the list comes before the empty line that follows it
    expect(content[1].ul.map(text)).toEqual(['one\n', 'two\n'])
    expect(content[2].style).toBe('line-break')
    expect(text(content[3])).toContain('end')
  })

  it('keeps the list markers next to the text, one list per indent', async () => {
    const { run } = create(
      [
        { type: 'list', raw: 'one' },
        { type: 'list', raw: 'two' },
        {
          type: 'list',
          raw: 'far',
          external: { paragraph: { active: true, class: 'far' } },
        },
      ],
      ({ PROJECT }) => {
        PROJECT.templates.generators = [
          { ...heading(), className: 'far', indent: 5 },
        ]
      },
    )
    const { content } = await run()

    expect(content.map(({ ul }: any) => ul.length)).toEqual([2, 1])
    // the sides are in the list, not in the items
    expect(content[0].margin).toEqual([70, 0, 40, 0])
    expect(content[1].margin).toEqual([90, 0, 40, 0])
    expect(content[0].ul[0].margin).toEqual([0, 1, 0, 1])
  })

  it('keeps the page margins in the aligned images and in the header', async () => {
    const size = { width: 100, height: 50 }
    const { run } = create(
      ['left', 'center', 'right'].map((alignment) => ({
        type: 'image',
        raw: PNG,
        external: { image: { alignment, size } },
      })),
      ({ PDF }) => (PDF.styles.switcher.header = true),
    )
    const { content, header } = await run()

    content.forEach(({ margin }: any) =>
      expect(margin).toEqual([40, 10, 40, 10]),
    )
    expect(header(3, 3, {})[0].margin).toEqual([15, 5, 15, 0])
  })

  it('draws the checkbox in the color of the text', async () => {
    const { run } = create(
      [true, false].map((select) => ({
        type: 'checkbox',
        raw: 'task',
        external: { checkbox: { select } },
      })),
      ({ PDF }) => (PDF.styles.paragraph.color = '#ABCDEF'),
    )
    const { content } = await run()
    const marks = content.map(({ table }: any) => table.body[0][0].canvas)

    expect(marks.map((mark: any) => mark.length)).toEqual([2, 1])
    expect(marks[0].every((v: any) => v.lineColor === '#ABCDEF')).toBe(true)
  })

  it('leaves out only the images that can not be read', async () => {
    const image = { alignment: 'full' }
    const { run, toast } = create([
      { type: 'drau', raw: '&nbsp;', external: { image } },
      { type: 'image', raw: PNG, external: { image } },
    ])

    expect((await run()).content).toHaveLength(1)
    expect(toast.warning).not.toHaveBeenCalled()

    const broken = create([
      { type: 'image', raw: 'broken', external: { image } },
      { type: 'paragraph', raw: 'text' },
    ])

    expect((await broken.run()).content).toHaveLength(1)
    expect(broken.toast.warning).toHaveBeenCalled()
  })

  it('uses the orientation in the size of the images', async () => {
    const { run } = create(
      [
        {
          type: 'image',
          raw: PNG,
          external: { image: { alignment: 'full' } },
        },
      ],
      ({ PDF }) => {
        PDF.styles.base.pageOrientation = 'Paisagem'
        PDF.styles.base.background.main = PNG
        PDF.styles.switcher.main = true
      },
    )
    const doc = await run()

    expect(doc.pageOrientation).toBe('landscape')
    expect(doc.content[0].width).toBe(841 - 80)
    expect(doc.background(3, {})).toEqual([
      { image: 'main', width: 841, height: 595 },
    ])
    expect(doc.images.main).toBe(PNG)
  })

  it('encrypts with the passwords of the project', async () => {
    const { run } = create([], ({ PDF }) => {
      PDF.styles.switcher.encryption = true
    })

    expect(await run()).toMatchObject({
      userPassword: 'user',
      ownerPassword: 'owner',
      permissions: { copying: false },
    })
  })
})
