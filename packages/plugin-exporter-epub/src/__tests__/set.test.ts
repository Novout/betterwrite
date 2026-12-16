import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PluginEpubSet } from '../set'

const { books, save } = vi.hoisted(() => ({
  books: [] as any[],
  save: vi.fn(),
}))

vi.mock('file-saver', () => ({ saveAs: save }))

vi.mock('epub-gen3/browser', () => ({
  ready: Promise.resolve(),
  Epub: class {
    book: any
    constructor(info: object, contents: string[][]) {
      this.book = { info, contents, images: [] }
    }
    setImages(images: object[]) {
      this.book.images = images
    }
    archive() {
      // the real library crashes with an empty chapter
      if (this.book.contents.some((chapter: string[]) => !chapter.length))
        throw new Error('unreachable')

      books.push(this.book)
      return new Uint8Array()
    }
  },
}))

const PNG = 'data:image/png;base64,iVBORw0KGgo='

const h1 = (raw: string) => ({ type: 'heading-one', raw })
const p = (raw: string, external?: object) => ({
  type: 'paragraph',
  raw,
  external,
})

const setup = (
  chapters: any[],
  { PROJECT = {}, cover = '' }: { PROJECT?: object; cover?: string } = {},
) => {
  let run: any
  const toast = {
    info: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  }
  const emit = vi.fn()
  const normalize = vi.fn(async () => {})

  PluginEpubSet(
    { on: (_: string, cb: any) => (run = cb), emit } as any,
    {
      PROJECT: {
        name: 'x',
        nameRaw: 'A & B',
        creator: 'Me',
        producer: '',
        subject: '',
        chapters,
        templates: { generators: [] },
        ...PROJECT,
      },
      PDF: {
        styles: {
          base: { background: { data: cover } },
          switcher: { cover: true },
        },
      },
      ABSOLUTE: { bionicReading: false },
    } as any,
    {
      storage: { normalize },
      env: { isEmptyProject: () => false, isDev: () => false },
      entity: { utils: () => ({ isFixedRaw: (raw: string) => raw === '_' }) },
      project: { utils: () => ({ exportFullName: () => 'x.epub' }) },
      substitution: { purge: (raw: string) => raw.replace('typo', 'fixed') },
      transformer: {
        docx: () => ({
          entityAlignment: (v: string) => (v === 'Direita' ? 'right' : 'both'),
        }),
      },
      vueuse: { integration: { progress: { isLoading: { value: false } } } },
      i18n: { t: (key: string) => key, locale: { value: 'br' } },
      toast,
    } as any,
  )

  return { run: (options?: object) => run(options), toast, emit, normalize }
}

const generate = async (
  chapters: any[],
  options?: object,
  project?: Parameters<typeof setup>[1],
) => {
  const { run, toast } = setup(chapters, project)

  run(options)
  await vi.waitFor(() => expect(toast.success).toHaveBeenCalled())

  const book = books.at(-1)

  return { ...book, toast, html: book.contents[0][1] as string }
}

const chapter = (...entities: object[]) => ({
  title: 'Chapter 1 | 2026-12-14T19:56:16.854Z',
  entities,
})

beforeEach(() => {
  books.length = 0
  save.mockClear()
})

describe('epub exporter', () => {
  // same event of the shortcut: no options
  it('includes the text saved right before generating', async () => {
    const entity = p('old')
    const { run, toast, emit, normalize } = setup([chapter(h1('T'), entity)])

    normalize.mockImplementation(async () => {
      entity.raw = 'new <i class="font-bold text-sm">typed</i> typo'
    })

    run()
    run()
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalled())

    expect(books).toHaveLength(1)
    expect(books[0].contents[0][1]).toContain('<p>new <b>typed</b> fixed</p>')
    expect(save).toHaveBeenCalledWith(expect.any(Blob), 'x.epub')
    expect(emit).toHaveBeenCalledWith('plugin-document-exported')
  })

  it('writes each block with its own tag', async () => {
    const { html } = await generate([
      chapter(
        h1('Title'),
        { type: 'heading-two', raw: 'Part <b>2</b> &amp; 3' },
        p('a<div>b</div><div><br></div><div>c</div>'),
        { type: 'list', raw: 'one<div>more</div>' },
        { type: 'list', raw: 'two' },
        {
          type: 'checkbox',
          raw: 'x',
          external: { checkbox: { select: true } },
        },
        { type: 'line-break', raw: '_' },
        { type: 'page-break', raw: '_' },
      ),
    ])

    expect(html.split('\n').slice(1, -1)).toEqual([
      '<h2>Part 2 &amp; 3</h2>',
      '<p>a</p>',
      '<p>b</p>',
      '<p>&#160;</p>',
      '<p>c</p>',
      '<ul>',
      '<li>one<br />more</li>',
      '<li>two</li>',
      '</ul>',
      '<p class="checkbox">\u2611 x</p>',
      '<p>&#160;</p>',
      '<div class="page-break"></div>',
    ])
  })

  it('keeps the formatting as valid XHTML, without unsafe links', async () => {
    const { html } = await generate([
      chapter(
        h1('T'),
        p(
          '<b>a<i>b</b></i> &lt;3 R&D 1 < 2 <a href="https://x.io/?a=1&amp;b=2">x</a><a href="javascript:y">y</a><mark class="z">z</mark>',
        ),
      ),
    ])

    expect(html).toContain(
      '<p><b>a</b><i><b>b</b></i> &lt;3 R&amp;D 1 &lt; 2 <a href="https://x.io/?a=1&amp;b=2">x</a>yz</p>',
    )
  })

  it('never repeats the file of a chapter nor leaves one without title', async () => {
    const { contents } = await generate([
      chapter(h1('Same'), p('a')),
      chapter(h1('Same'), p('b')),
      // without a title: the text must not become one
      chapter(p('Once upon a time')),
      chapter(),
      { title: '', entities: [p('_')] },
    ])

    expect(contents.map(([title]: string[]) => title)).toEqual([
      '<!--chapter 1-->Same',
      '<!--chapter 2-->Same',
      '<!--chapter 3-->Chapter 1',
      '<!--chapter 4-->Chapter 1',
      '<!--chapter 5-->5',
    ])
    expect(contents[2][1]).toContain('<p>Once upon a time</p>')
  })

  it('embeds the cover and the images, and reports the broken ones', async () => {
    const image = (raw: string, alignment: string) => ({
      type: 'image',
      raw,
      external: {
        image: {
          name: 'a "b"',
          alignment,
          size: { width: 200, height: 100 },
        },
      },
    })
    const { html, images, toast } = await generate(
      [
        chapter(h1('T'), image(PNG, 'center'), image('broken', 'full'), {
          type: 'drau',
          raw: '_',
        }),
      ],
      undefined,
      { cover: PNG },
    )

    expect(images).toMatchObject([
      { path: 'cover-image.png', cover: true },
      { path: 'image-1.png', cover: false, data: 'iVBORw0KGgo=' },
    ])
    expect(html).toContain(
      '<figure class="center"><img src="images/image-1.png" alt="a &quot;b&quot;" width="200" /></figure>',
    )
    expect(html.match(/<img/g)).toHaveLength(1)
    expect(toast.warning).toHaveBeenCalledTimes(1)
  })

  it('applies the custom styles of the project', async () => {
    const external = (className: string, active = true) => ({
      paragraph: { active, class: className },
    })
    const { html, info } = await generate(
      [
        chapter(
          h1('T'),
          p('a', external('quote')),
          p('b', external('quote', false)),
          p('c', external('deleted')),
        ),
      ],
      undefined,
      {
        PROJECT: {
          templates: {
            generators: [
              {
                className: 'quote',
                alignment: 'Direita',
                bold: true,
                italics: false,
                color: '#AA0000',
                background: '#ffffff',
                lineHeight: 1,
                characterSpacing: 0,
                indent: 0,
                margin: { top: 16, bottom: 8 },
              },
            ],
          },
        },
      },
    )

    expect(html).toContain('<div class="style-1">\n<p>a</p>\n</div>')
    expect(html).toContain('\n<p>b</p>\n<p>c</p>\n')
    expect(info.css).toContain(
      '.style-1 {\n  margin: 1em 0 0.5em;\n  text-align: right;\n  font-weight: bold;\n  color: #aa0000;\n}',
    )
  })

  it('fills the metadata, never with an empty value', async () => {
    const { info } = await generate([chapter(h1('T'))])

    expect(info).toMatchObject({
      title: 'A &amp; B',
      author: 'Me',
      description: 'A &amp; B',
      publisher: 'betterwrite.io',
      lang: 'pt-BR',
    })
  })

  it('does not break tags in bionic reading', async () => {
    const { html } = await generate(
      [chapter(h1('T'), p('new &amp;\u000b <i class="font-bold">typed</i>'))],
      { bionicReading: true },
    )

    expect(html).toContain('<p><b>ne</b>w <b>&amp;</b> <b>typed</b></p>')
  })
})
