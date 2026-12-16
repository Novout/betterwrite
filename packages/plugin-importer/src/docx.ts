import * as zip from '@zip.js/zip.js'
import { xml2js, type Element } from 'xml-js'
import {
  EntityExternalImage,
  EntityType,
  ImporterData,
  ImporterEntity,
  ImporterParams,
  PluginTypes,
} from 'better-write-types'
import { On } from 'better-write-plugin-core'
import {
  createImportedProject,
  escapeRaw,
  isChapterTitle,
  tidyBreaks,
} from './chapters'
import { runImport } from './open'

/* ------------------------------------------------------------------- xml -- */

const children = (element?: Element): Element[] => element?.elements ?? []

const child = (element: Element | undefined, name: string) =>
  children(element).find((item) => item.name === name)

const attribute = (element: Element | undefined, name: string) => {
  const value = element?.attributes?.[name]

  return value === undefined ? undefined : String(value)
}

const value = (element?: Element) => attribute(element, 'w:val')

const isOn = (element?: Element) =>
  !!element && !['0', 'false', 'none', 'off'].includes(value(element) ?? '')

/** first descendant with the name */
const find = (element: Element, name: string): Element | undefined => {
  for (const item of children(element)) {
    if (item.name === name) return item

    const inner = find(item, name)
    if (inner) return inner
  }

  return undefined
}

const parseXML = (text?: string): Element =>
  text
    ? (xml2js(text, {
        compact: false,
        // a run may be a single space between two words
        captureSpacesBetweenElements: true,
      }) as Element)
    : {}

/* ---------------------------------------------------------------- styles -- */

interface Style {
  /** 0 = title of the document, 1 = "heading 1"… */
  level?: number
  list?: boolean
  bold?: boolean
  italic?: boolean
  /** part of an automatic table of contents */
  summary?: boolean
}

const isList = (properties?: Element) => {
  const numbering = child(properties, 'w:numPr')

  // the number 0 removes the list that comes from the style
  return numbering && value(child(numbering, 'w:numId')) !== '0'
}

/**
 * Word translates the id of the styles ("Ttulo1" in Portuguese), but the name
 * is always in English ("heading 1"). Custom styles may be based on them.
 */
const getStyles = (root: Element) => {
  const styles = new Map<string, Element>()

  children(child(root, 'w:styles')).forEach((style) => {
    const id = attribute(style, 'w:styleId')

    if (id) styles.set(id, style)
  })

  const resolve = (id?: string, depth = 0): Style => {
    if (!id || depth > 10) return {}

    const style = styles.get(id)
    const name = (value(child(style, 'w:name')) ?? id).toLowerCase()
    const properties = child(style, 'w:pPr')
    const run = child(style, 'w:rPr')

    const heading = name.match(/^(?:heading|t[íi]?tulo)\s*([1-9])$/)?.[1]
    const outline = value(child(properties, 'w:outlineLvl'))

    const level = heading
      ? Number(heading)
      : /^(?:title|t[íi]?tulo)$/.test(name)
        ? 0
        : outline && Number(outline) < 9
          ? Number(outline) + 1
          : undefined

    const parent = resolve(value(child(style, 'w:basedOn')), depth + 1)

    return {
      ...parent,
      ...(level !== undefined ? { level } : {}),
      ...(isList(properties) ? { list: true } : {}),
      ...(isOn(child(run, 'w:b')) ? { bold: true } : {}),
      ...(isOn(child(run, 'w:i')) ? { italic: true } : {}),
      ...(/^toc (?:\d|heading)/.test(name)
        ? { summary: true, level: undefined }
        : {}),
    }
  }

  return (element?: Element) => resolve(value(element))
}

/* ------------------------------------------------------------- paragraph -- */

interface Format {
  bold: boolean
  italic: boolean
  underline: boolean
  href?: string
}

type Inline =
  | ({ type: 'text'; text: string } & Format)
  | { type: 'line' | 'page' }
  | { type: 'checkbox'; select: boolean }
  | { type: 'image'; id: string; width: number; height: number }

const PLAIN: Format = { bold: false, italic: false, underline: false }

/** 914400 per inch, at 96 pixels per inch */
const EMU = 9525

const readImage = (element: Element): Inline[] => {
  // behind the text: a watermark or a background (as the one of the app)
  if (attribute(find(element, 'wp:anchor'), 'behindDoc') === '1') return []

  const id =
    attribute(find(element, 'a:blip'), 'r:embed') ??
    attribute(find(element, 'v:imagedata'), 'r:id')

  if (!id) return []

  const extent = find(element, 'wp:extent')

  return [
    {
      type: 'image',
      id,
      width: Math.round(Number(attribute(extent, 'cx') ?? 0) / EMU),
      height: Math.round(Number(attribute(extent, 'cy') ?? 0) / EMU),
    },
  ]
}

const readInlines = (
  elements: Element[],
  format: Format,
  getLink: (id?: string) => string | undefined,
  getStyle: ReturnType<typeof getStyles>,
): Inline[] =>
  elements.flatMap((element): Inline[] => {
    const inside = (from: Element | undefined, next = format) =>
      readInlines(children(from), next, getLink, getStyle)

    switch (element.name) {
      case 'w:r': {
        const properties = child(element, 'w:rPr')
        const style = getStyle(child(properties, 'w:rStyle'))
        const bold = child(properties, 'w:b')
        const italic = child(properties, 'w:i')

        return inside(element, {
          ...format,
          bold: bold ? isOn(bold) : !!style.bold,
          italic: italic ? isOn(italic) : !!style.italic,
          // the one of a link is not formatting
          underline: !format.href && isOn(child(properties, 'w:u')),
        })
      }
      case 'w:t':
        return [
          {
            type: 'text',
            text: children(element)
              .map(({ text }) => text ?? '')
              .join(''),
            ...format,
          },
        ]
      case 'w:tab':
        return [{ type: 'text', text: ' ', ...format }]
      case 'w:noBreakHyphen':
        return [{ type: 'text', text: '-', ...format }]
      case 'w:br':
        return attribute(element, 'w:type') === 'page'
          ? [{ type: 'page' }]
          : [{ type: 'line' }]
      case 'w:cr':
        return [{ type: 'line' }]
      case 'w:drawing':
      case 'w:pict':
      case 'w:object':
        return readImage(element)
      // the same content twice, for new and old versions of Word
      case 'mc:AlternateContent':
        return inside(child(element, 'mc:Choice'))
      case 'w:hyperlink':
        return inside(element, {
          ...format,
          href: getLink(attribute(element, 'r:id')),
        })
      case 'w:sdt': {
        const checkbox = find(element, 'w14:checkbox')

        if (checkbox) {
          const checked = attribute(child(checkbox, 'w14:checked'), 'w14:val')

          return [
            { type: 'checkbox', select: checked === '1' || checked === 'true' },
          ]
        }

        return inside(child(element, 'w:sdtContent'))
      }
      // text added with the changes tracked (the removed one is left out)
      case 'w:ins':
      case 'w:moveTo':
      case 'w:smartTag':
      case 'w:customXml':
      case 'w:fldSimple':
        return inside(element)
    }

    return []
  })

const isSame = (a: Format, b: Format) =>
  a.bold === b.bold &&
  a.italic === b.italic &&
  a.underline === b.underline &&
  a.href === b.href

/** Word splits the text at random: pieces with the same format are joined */
const toRaw = (inlines: Inline[]) => {
  const merged: Inline[] = []

  inlines.forEach((item) => {
    const last = merged[merged.length - 1]

    if (item.type === 'text' && last?.type === 'text' && isSame(item, last))
      last.text += item.text
    else merged.push({ ...item })
  })

  // spaces and lines around the text
  const isBlank = (item?: Inline) =>
    !!item && (item.type === 'text' ? !item.text.trim() : true)

  while (isBlank(merged[0])) merged.shift()
  while (isBlank(merged[merged.length - 1])) merged.pop()

  const first = merged[0]
  const last = merged[merged.length - 1]

  if (first?.type === 'text') first.text = first.text.trimStart()
  if (last?.type === 'text') last.text = last.text.trimEnd()

  return merged
    .map((item) => {
      if (item.type === 'line') return '<br>'
      if (item.type !== 'text' || !item.text) return ''

      let raw = escapeRaw(item.text)

      if (item.underline) raw = `<u>${raw}</u>`
      if (item.italic) raw = `<i>${raw}</i>`
      if (item.bold) raw = `<b>${raw}</b>`
      // same tag of the links created in the editor
      if (item.href)
        raw = `<a href="${escapeRaw(item.href).replace(/"/g, '&quot;')}" target="_blank" class="underline text-sm">${raw}</a>`

      return raw
    })
    .join('')
}

const toText = (inlines: Inline[]) =>
  inlines
    .map((item) =>
      item.type === 'text' ? item.text : item.type === 'line' ? ' ' : '',
    )
    .join('')
    .trim()

/* -------------------------------------------------------------- document -- */

/** formats that a browser shows (Word also has EMF, WMF, TIFF...) */
const IMAGES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
}

/** almost the width of the text in a page */
const FULL_WIDTH = 560

interface Block {
  inlines: Inline[]
  level?: number
  list: boolean
  pageBreak: boolean
  alignment: EntityExternalImage['alignment']
}

/**
 * Headings → chapters and titles: the highest level in use is the chapter. The
 * title of the document (0) doesn't count, or it would demote all the others.
 */
const getHeadingTypes = (blocks: Block[]) => {
  const levels = blocks.flatMap(({ level, inlines }) =>
    level && toText(inlines) ? [level] : [],
  )
  const first = Math.min(...levels)

  return (level: number): EntityType => {
    if (level <= first) return 'heading-one'

    return level === first + 1 ? 'heading-two' : 'heading-three'
  }
}

export const DocxToJson = async (
  data: string | Blob,
): Promise<ImporterData> => {
  const reader = new zip.ZipReader(
    typeof data === 'string'
      ? new zip.Data64URIReader(data)
      : new zip.BlobReader(data),
  )

  try {
    const entries = new Map(
      (await reader.getEntries()).map((entry) => [entry.filename, entry]),
    )

    const getEntry = (name: string) =>
      entries.get(name) as zip.FileEntry | undefined

    const readXML = async (name: string) =>
      parseXML(await getEntry(name)?.getData(new zip.TextWriter()))

    const root = await readXML('word/document.xml')
    const body = child(child(root, 'w:document'), 'w:body')

    if (!body) throw new Error('invalid-docx')

    const getStyle = getStyles(await readXML('word/styles.xml'))

    const relationships = new Map(
      children(
        child(await readXML('word/_rels/document.xml.rels'), 'Relationships'),
      ).map((item) => [attribute(item, 'Id'), attribute(item, 'Target')]),
    )

    const getLink = (id?: string) => {
      const target = relationships.get(id)

      return target && /^(?:https?:|mailto:)/i.test(target) ? target : undefined
    }

    const toBlock = (paragraph: Element): Block | null => {
      const properties = child(paragraph, 'w:pPr')
      const style = getStyle(child(properties, 'w:pStyle'))

      if (style.summary) return null

      const outline = value(child(properties, 'w:outlineLvl'))
      const justify = value(child(properties, 'w:jc'))

      return {
        inlines: readInlines(children(paragraph), PLAIN, getLink, getStyle),
        level:
          style.level ??
          (outline && Number(outline) < 9 ? Number(outline) + 1 : undefined),
        list: child(properties, 'w:numPr')
          ? !!isList(properties)
          : !!style.list,
        pageBreak: isOn(child(properties, 'w:pageBreakBefore')),
        alignment:
          justify === 'center'
            ? 'center'
            : justify === 'right' || justify === 'end'
              ? 'right'
              : 'left',
      }
    }

    const toBlocks = (elements: Element[]): Block[] =>
      elements.flatMap((element): Block[] => {
        switch (element.name) {
          case 'w:p': {
            const block = toBlock(element)

            return block ? [block] : []
          }
          // there are no tables in the editor: each row is a paragraph
          case 'w:tbl':
            return children(element)
              .filter(({ name }) => name === 'w:tr')
              .flatMap((row) => {
                const cells = children(row)
                  .filter(({ name }) => name === 'w:tc')
                  .map((cell) =>
                    toBlocks(children(cell))
                      .filter(({ inlines }) => inlines.length)
                      .flatMap(({ inlines }, index) =>
                        index
                          ? [{ type: 'line' } as Inline, ...inlines]
                          : inlines,
                      ),
                  )
                  .filter((inlines) => inlines.length)

                if (!cells.length) return []

                return [
                  {
                    inlines: cells.flatMap((inlines, index): Inline[] =>
                      index
                        ? [{ type: 'text', text: ' | ', ...PLAIN }, ...inlines]
                        : inlines,
                    ),
                    list: false,
                    pageBreak: false,
                    alignment: 'left',
                  },
                ]
              })
          case 'w:sdt':
            return toBlocks(children(child(element, 'w:sdtContent')))
          case 'w:ins':
          case 'w:customXml':
            return toBlocks(children(element))
        }

        return []
      })

    const blocks = toBlocks(children(body))
    const getHeadingType = getHeadingTypes(blocks)

    // documents without styles: "Capítulo 1" in a common paragraph
    const hasHeadings = blocks.some(
      ({ level, inlines }) => level !== undefined && toText(inlines),
    )

    const entities: ImporterEntity[] = []
    let brokenImages = 0

    const addImage = async (
      { id, width, height }: Extract<Inline, { type: 'image' }>,
      alignment: Block['alignment'],
    ) => {
      const target = relationships.get(id) ?? ''
      const path = target.startsWith('/')
        ? target.slice(1)
        : `word/${target.replace(/^\.\//, '')}`
      const mime = IMAGES[path.split('.').pop()!.toLowerCase()]

      const raw =
        mime && (await getEntry(path)?.getData(new zip.Data64URIWriter(mime)))

      if (!raw) {
        brokenImages++

        return
      }

      const isFull = !width || !height || width >= FULL_WIDTH

      entities.push({
        type: 'image',
        raw,
        external: {
          image: {
            name: path.split('/').pop()!,
            size: { width: width || 100, height: height || 100 },
            alignment: isFull ? 'full' : alignment,
          },
        },
      })
    }

    for (const { inlines, level, list, pageBreak, alignment } of blocks) {
      if (pageBreak) entities.push({ type: 'page-break', raw: '' })

      const text = toText(inlines)

      if (level !== undefined && text) {
        entities.push({ type: getHeadingType(level), raw: escapeRaw(text) })

        for (const item of inlines)
          if (item.type === 'image') await addImage(item, alignment)

        continue
      }

      if (!inlines.some((item) => item.type !== 'text') && !text) {
        entities.push({ type: 'line-break', raw: '' })

        continue
      }

      if (!hasHeadings && isChapterTitle(text)) {
        entities.push({ type: 'heading-one', raw: escapeRaw(text) })

        continue
      }

      const checkbox = inlines.find((item) => item.type === 'checkbox')
      let pending: Inline[] = []

      // an image or a page break splits the paragraph in two
      const flush = () => {
        const raw = toRaw(pending)
        pending = []

        if (!raw) return

        if (checkbox)
          entities.push({
            type: 'checkbox',
            raw,
            external: { checkbox: { select: checkbox.select } },
          })
        else entities.push({ type: list ? 'list' : 'paragraph', raw })
      }

      for (const item of inlines) {
        if (item.type === 'image') {
          flush()
          await addImage(item, alignment)
        } else if (item.type === 'page') {
          flush()
          entities.push({ type: 'page-break', raw: '' })
        } else pending.push(item)
      }

      flush()
    }

    // the page that the app itself adds to the exported documents
    while (
      ['line-break', 'page-break'].includes(entities[entities.length - 1]?.type)
    )
      entities.pop()
    if (
      /^[^<>]{5,50} betterwrite\.io$/.test(
        (entities[entities.length - 1]?.raw ?? '').replace(/<\/?b>/g, ''),
      )
    )
      entities.pop()

    return { entities: tidyBreaks(entities), brokenImages }
  } finally {
    await reader.close()
  }
}

export const DOCXSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  On.externals().PluginImporterDOCX(emitter, [
    ({ data, fileName }: ImporterParams) =>
      runImport(
        hooks,
        () =>
          DocxToJson(data).catch((err) => {
            if (hooks.env.isDev()) console.error(err)

            // not a zip: the old .doc or a damaged file
            throw new Error('invalid-docx')
          }),
        async ({ entities, brokenImages }) => {
          await createImportedProject(
            entities,
            fileName,
            emitter,
            stores,
            hooks,
          )

          if (brokenImages)
            hooks.toast.warning(hooks.i18n.t('toast.generics.brokenImages'))
        },
      ),
    () => {},
  ])
}
