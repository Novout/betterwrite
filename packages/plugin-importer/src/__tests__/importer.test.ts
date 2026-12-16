import { describe, expect, it, vi } from 'vitest'
import { BlobWriter, TextReader, ZipWriter } from '@zip.js/zip.js'
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx'
import { DOCXSet, DocxToJson } from '../docx'
import { isChapterTitle, splitChapters, txtToEntities } from '../chapters'
import { getImporter, readText } from '../file'
import { BWSet } from '../bw'

import { writeBW } from 'better-write-extension'

const toDataURL = async (doc: Document) => {
  const buffer = await Packer.toBuffer(doc)

  return `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${Buffer.from(buffer).toString('base64')}`
}

/** .docx with the XML that Word writes */
const word = async (
  body: string,
  files: Record<string, string> = {},
): Promise<Blob> => {
  const writer = new ZipWriter(new BlobWriter())

  await writer.add(
    'word/document.xml',
    new TextReader(
      `<?xml version="1.0"?><w:document><w:body>${body}</w:body></w:document>`,
    ),
  )

  for (const name in files) await writer.add(name, new TextReader(files[name]))

  return writer.close()
}

const run = (text: string, properties = '') =>
  `<w:r><w:rPr>${properties}</w:rPr><w:t xml:space="preserve">${text}</w:t></w:r>`
const paragraph = (content: string, properties = '') =>
  `<w:p><w:pPr>${properties}</w:pPr>${content}</w:p>`

const raws = async (body: string, files?: Record<string, string>) =>
  (await DocxToJson(await word(body, files))).entities.map(({ type, raw }) => [
    type,
    raw,
  ])

describe('files', () => {
  it('finds the importer by the extension, in any case', () => {
    expect(getImporter('Meu.docx novo.DOCX')).toEqual({
      event: 'plugin-importer-docx',
      fileName: 'Meu.docx novo',
    })
    expect(getImporter('a.Bw')?.event).toBe('plugin-importer-bw')
    expect(getImporter('a.pdf')).toBeNull()
  })

  it('reads the encodings of Notepad', async () => {
    const utf16 = new Uint8Array([0xff, 0xfe, 0xe7, 0, 0x61, 0])

    expect(await readText(new Blob(['ação']))).toBe('ação')
    expect(await readText(new Blob([new Uint8Array([0x61, 0xe7, 0xe3])]))).toBe(
      'açã',
    )
    expect(await readText(new Blob([utf16]))).toBe('ça')
    expect(await readText(new Blob([]))).toBe('')
  })
})

describe('TXT importer', () => {
  it('recognizes the chapters', () => {
    const text = [
      'Capítulo 1',
      '',
      'Capítulo encerrado, disse ela.',
      '',
      'Capítulo 2: O fim',
      'texto',
      '',
      '',
      'Outro título',
      '',
      '[x] feito',
      '',
      '',
      '— Um diálogo',
      '',
    ].join('\r\n')

    expect(txtToEntities(text)).toEqual([
      { type: 'heading-one', raw: 'Capítulo 1' },
      { type: 'paragraph', raw: 'Capítulo encerrado, disse ela.' },
      { type: 'heading-one', raw: 'Capítulo 2: O fim' },
      { type: 'paragraph', raw: 'texto' },
      { type: 'heading-one', raw: 'Outro título' },
      {
        type: 'checkbox',
        raw: 'feito',
        external: { checkbox: { select: true } },
      },
      { type: 'line-break', raw: '' },
      { type: 'line-break', raw: '' },
      { type: 'paragraph', raw: '— Um diálogo' },
    ])
  })

  it('does not use a long text as title', () => {
    expect(txtToEntities('a '.repeat(80))[0].type).toBe('paragraph')
    expect(isChapterTitle('Prólogo')).toBe(true)
    expect(isChapterTitle('CHAPTER IV.')).toBe(true)
    expect(isChapterTitle('Capítulos são divididos')).toBe(false)
  })

  it('uses the first line as title and keeps empty lines as breaks', () => {
    expect(
      txtToEntities('﻿\r\nTitle\r\nOne\r\n\r\nTwo <3 & more\r\n\r\n'),
    ).toEqual([
      { type: 'heading-one', raw: 'Title' },
      { type: 'paragraph', raw: 'One' },
      { type: 'line-break', raw: '' },
      { type: 'paragraph', raw: 'Two &lt;3 &amp; more' },
    ])
  })
})

describe('chapters', () => {
  it('opens a chapter on each heading-one', () => {
    const chapters = splitChapters(
      [
        { type: 'paragraph', raw: 'intro' },
        { type: 'heading-one', raw: 'A' },
        { type: 'paragraph', raw: 'a' },
        { type: 'heading-one', raw: 'B' },
      ],
      'Book',
    )

    expect(chapters.map((c) => c.map((e) => e.raw))).toEqual([
      ['Book', 'intro'],
      ['A', 'a'],
      ['B'],
    ])
  })

  it('creates one chapter for an empty file', () => {
    expect(splitChapters([], 'Empty')).toEqual([
      [{ type: 'heading-one', raw: 'Empty' }],
    ])
  })
})

describe('DOCX importer', () => {
  it('reads headings, every run of a paragraph and its formatting', async () => {
    const data = await toDataURL(
      new Document({
        sections: [
          {
            children: [
              new Paragraph({
                text: 'Chapter 1',
                heading: HeadingLevel.HEADING_1,
              }),
              new Paragraph({
                children: [
                  new TextRun('Plain '),
                  new TextRun({ text: 'bold', bold: true }),
                  new TextRun(' and '),
                  new TextRun({ text: 'italic', italics: true }),
                ],
              }),
              new Paragraph(''),
              new Paragraph({ text: 'Part', heading: HeadingLevel.HEADING_3 }),
              new Paragraph({ text: 'Quote', style: 'Quote' }),
              new Paragraph({
                text: 'Chapter 2',
                heading: HeadingLevel.HEADING_1,
              }),
            ],
          },
        ],
      }),
    )

    const { entities } = await DocxToJson(data)

    expect(entities).toEqual([
      { type: 'heading-one', raw: 'Chapter 1' },
      { type: 'paragraph', raw: 'Plain <b>bold</b> and <i>italic</i>' },
      { type: 'heading-three', raw: 'Part' },
      { type: 'paragraph', raw: 'Quote' },
      { type: 'heading-one', raw: 'Chapter 2' },
    ])
  })

  it('finds the headings of a translated Word and of custom styles', async () => {
    const styles = `<w:styles>
      <w:style w:styleId="Ttulo"><w:name w:val="Title"/></w:style>
      <w:style w:styleId="Ttulo1"><w:name w:val="heading 1"/></w:style>
      <w:style w:styleId="Ttulo2"><w:name w:val="heading 2"/></w:style>
      <w:style w:styleId="Meu"><w:name w:val="Meu"/><w:basedOn w:val="Ttulo1"/></w:style>
      <w:style w:styleId="Sumrio1"><w:name w:val="toc 1"/></w:style>
    </w:styles>`
    const p = (style: string, text: string) =>
      paragraph(run(text), `<w:pStyle w:val="${style}"/>`)

    expect(
      await raws(
        p('Ttulo', 'Livro') +
          p('Sumrio1', 'Um 3') +
          p('Ttulo1', 'Um') +
          p('Ttulo2', 'Parte') +
          p('Meu', 'Dois'),
        { 'word/styles.xml': styles },
      ),
    ).toEqual([
      ['heading-one', 'Livro'],
      ['heading-one', 'Um'],
      ['heading-two', 'Parte'],
      ['heading-one', 'Dois'],
    ])
  })

  it('keeps the spaces, the order, the lines and the changes', async () => {
    const link = `<w:hyperlink r:id="r1">${run('site')}</w:hyperlink>`

    expect(
      await raws(
        paragraph(
          run('um') +
            run(' ') +
            run('dois ', '<w:b/>') +
            run('juntos', '<w:b/>') +
            '<w:r><w:br/></w:r>' +
            link +
            `<w:del><w:r><w:delText>fora</w:delText></w:r></w:del><w:ins>${run(' fim &amp; &lt;b&gt;')}</w:ins>`,
        ),
        {
          'word/_rels/document.xml.rels':
            '<Relationships><Relationship Id="r1" Target="https://x.io/?a=1&amp;b=2"/></Relationships>',
        },
      ),
    ).toEqual([
      [
        'paragraph',
        'um <b>dois juntos</b><br><a href="https://x.io/?a=1&amp;b=2" target="_blank" class="underline text-sm">site</a> fim &amp; &lt;b&gt;',
      ],
    ])
  })

  it('reads lists, tables, empty lines and page breaks', async () => {
    const cell = (text: string) => `<w:tc>${paragraph(run(text))}</w:tc>`
    const numbering = (id: number) =>
      `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr>`

    expect(
      await raws(
        paragraph('') +
          paragraph(run(' item', '<w:i/>'), numbering(1)) +
          paragraph(run('texto'), numbering(0)) +
          paragraph('') +
          `<w:tbl><w:tr>${cell('a')}${cell('b')}</w:tr></w:tbl>` +
          paragraph(run('x') + '<w:r><w:br w:type="page"/></w:r>' + run('y')) +
          paragraph(''),
      ),
    ).toEqual([
      ['list', '<i>item</i>'],
      ['paragraph', 'texto'],
      ['line-break', ''],
      ['paragraph', 'a | b'],
      ['paragraph', 'x'],
      ['page-break', ''],
      ['paragraph', 'y'],
    ])
  })

  it('finds the chapters of a document without styles', async () => {
    expect(
      await raws(
        paragraph(run('Capítulo 1', '<w:b/>')) + paragraph(run('texto')),
      ),
    ).toEqual([
      ['heading-one', 'Capítulo 1'],
      ['paragraph', 'texto'],
    ])
  })

  it('imports the images, except the watermark, and counts the broken ones', async () => {
    const drawing = (id: string, type = 'wp:inline', attributes = '') =>
      `<w:r><w:drawing><${type} ${attributes}><wp:extent cx="1905000" cy="952500"/><a:blip r:embed="${id}"/></${type}></w:drawing></w:r>`

    const { entities, brokenImages } = await DocxToJson(
      await word(
        paragraph(
          run('a') + drawing('png') + drawing('emf'),
          '<w:jc w:val="center"/>',
        ) + paragraph(drawing('png', 'wp:anchor', 'behindDoc="1"')),
        {
          'word/_rels/document.xml.rels':
            '<Relationships><Relationship Id="png" Target="media/i.png"/><Relationship Id="emf" Target="media/i.emf"/></Relationships>',
          'word/media/i.png': 'x',
          'word/media/i.emf': 'x',
        },
      ),
    )

    expect(brokenImages).toBe(1)
    expect(entities).toEqual([
      { type: 'paragraph', raw: 'a' },
      {
        type: 'image',
        raw: 'data:image/png;base64,eA==',
        external: {
          image: {
            name: 'i.png',
            size: { width: 200, height: 100 },
            alignment: 'center',
          },
        },
      },
    ])
  })
})

describe('import', () => {
  const setup = (set: typeof BWSet) => {
    let start: any
    const calls: string[] = []
    const toast = { success: vi.fn(), error: vi.fn(), warning: vi.fn() }
    const onLoadProject = vi.fn(async (_: any) => {
      calls.push('load')
    })

    set(
      { on: (_: string, cb: any) => (start = cb) } as any,
      {} as any,
      {
        env: { isDev: () => false },
        i18n: { t: (key: string) => key },
        utils: { id: () => ({ uuidv4: () => 'new-id' }) },
        storage: { normalize: async () => {} },
        local: {
          onSaveProject: async () => {
            calls.push('save')
          },
        },
        project: { onLoadProject },
        vueuse: { integration: { progress: { isLoading: { value: false } } } },
        toast,
      } as any,
    )

    return {
      start: (data: any) => start({ data }),
      calls,
      toast,
      onLoadProject,
    }
  }

  it('opens a .bw as another project, saving the current one before', async () => {
    const { start, calls, onLoadProject } = setup(BWSet)
    const project = {
      project: { localId: 'old-id', chapters: [] },
      editor: {},
      pdf: {},
    }

    start(await writeBW(JSON.stringify(project)))
    await vi.waitFor(() => expect(calls).toEqual(['save', 'load', 'save']))

    expect(onLoadProject.mock.calls[0][0].project.localId).toBe('new-id')
  })

  it('changes nothing when the file is not valid', async () => {
    const bw = setup(BWSet)

    for (const data of [new Blob(['x']), await writeBW('{"a":1}')]) {
      bw.toast.error.mockClear()
      bw.start(data)
      await vi.waitFor(() =>
        expect(bw.toast.error).toHaveBeenCalledWith('toast.project.bw.invalid'),
      )
    }

    const docx = setup(DOCXSet)
    docx.start(new Blob(['old .doc']))
    await vi.waitFor(() =>
      expect(docx.toast.error).toHaveBeenCalledWith(
        'toast.project.docx.invalid',
      ),
    )

    expect([...bw.calls, ...docx.calls]).toEqual([])
  })
})
