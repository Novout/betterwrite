import { ContextState, Entity } from 'better-write-types'
import { getLines, mapText, parse } from 'better-write-contenteditable-ast'
import { escapeText } from './xml'

export interface EpubContentOptions {
  /** project substitutions (may add formatting tags) */
  purge: (raw: string) => string
  /** raws that stand for an empty block */
  isFixedRaw: (raw: string) => boolean
  /** class of the custom style of the block, when it has one */
  getClass: (entity: Entity) => string | undefined
  /** path of the image inside the book, when it could be read */
  getImage: (entity: Entity) => string | undefined
  bionicReading: boolean
}

export const isImage = ({ type }: Entity) => type === 'image' || type === 'drau'

const bionic = (text: string) =>
  text
    .split(/(\s+)/)
    .map((word) => {
      if (!word.trim()) return escapeText(word)

      const middle = Math.ceil(word.length * 0.45)

      return `<b>${escapeText(word.slice(0, middle))}</b>${escapeText(word.slice(middle))}`
    })
    .join('')

const wrap = (tag: string, text: string) => `<${tag}>${text}</${tag}>`

/** one line of a block as XHTML: only the formatting and the links are kept */
const inline = (line: string, bionicReading: boolean) =>
  parse(line)
    .map(({ text, bold, italic, underline, href }) => {
      let html = bionicReading && !bold ? bionic(text) : escapeText(text)

      if (bold) html = wrap('b', html)
      if (italic) html = wrap('i', html)
      if (underline) html = wrap('u', html)
      if (href && /^(?:https?:|mailto:)/i.test(href))
        html = `<a href="${escapeText(href)}">${html}</a>`

      return html
    })
    .join('')

const plain = (lines: string[]) =>
  lines
    .map((line) =>
      parse(line)
        .map(({ text }) => text)
        .join(''),
    )
    .join(' ')
    .trim()

const IMAGE = (src: string, { external }: Entity) => {
  const { alignment = 'full', size, name = '' } = external?.image ?? {}
  const full = alignment === 'full'
  // internal names look like "__NAME__"
  const alt = escapeText(name.startsWith('__') ? '' : name)
  const width =
    alignment !== 'auto' && size?.width
      ? ` width="${Math.round(size.width)}"`
      : ''

  return `<figure class="${alignment}"><img src="${src}" alt="${alt}"${full ? ' class="full"' : width} /></figure>`
}

export interface EpubChapter {
  /** plain text, already escaped */
  title: string
  html: string
}

/** the library writes the title by itself: it is not in the `html` */
export const epubChapter = (
  { title, entities }: Pick<ContextState, 'title' | 'entities'>,
  { purge, isFixedRaw, getClass, getImage, bionicReading }: EpubContentOptions,
): EpubChapter => {
  const lines = ({ raw }: Entity) =>
    !raw || isFixedRaw(raw)
      ? ['']
      : getLines(raw).map((line) => mapText(line, purge))

  const texts = (entity: Entity) =>
    lines(entity).map((line) => inline(line, bionicReading))

  const heading = (tag: string, entity: Entity) => {
    const text = plain(lines(entity))

    return text && wrap(tag, escapeText(text))
  }

  const emptyLine = '<p>&#160;</p>'

  const block = (entity: Entity): string => {
    switch (entity.type) {
      case 'paragraph': {
        const html = texts(entity)
          .map((line) => (line.trim() ? wrap('p', line) : emptyLine))
          .join('\n')
        const style = getClass(entity)

        return style ? `<div class="${style}">\n${html}\n</div>` : html
      }
      case 'heading-one':
        return heading('h1', entity)
      case 'heading-two':
        return heading('h2', entity)
      case 'heading-three':
        return heading('h3', entity)
      case 'checkbox': {
        const mark = entity.external?.checkbox?.select ? '☑' : '☐'
        const html = `<p class="checkbox">${mark} ${texts(entity).join('<br />')}</p>`
        const style = getClass(entity)

        return style ? `<div class="${style}">${html}</div>` : html
      }
      case 'line-break':
        return emptyLine
      case 'page-break':
        return '<div class="page-break"></div>'
      case 'image':
      case 'drau': {
        const src = getImage(entity)

        return src ? IMAGE(src, entity) : ''
      }
    }

    return ''
  }

  // the title is the heading that opens the chapter. Without one, the name of
  // the chapter in the app: "Capítulo 1 | 2026-12-14T19:56:16.854Z"
  const first = entities.find(
    (entity) => isImage(entity) || plain(lines(entity)),
  )
  const opening = first?.type === 'heading-one' ? first : undefined

  const blocks: string[] = []
  let items: string[] = []

  // items in a row belong to the same list
  const closeList = () => {
    if (items.length) blocks.push(`<ul>\n${items.join('\n')}\n</ul>`)
    items = []
  }

  entities
    .slice(opening ? entities.indexOf(opening) + 1 : 0)
    .forEach((entity) => {
      if (entity.type === 'list') {
        const style = getClass(entity)

        items.push(
          `<li${style ? ` class="${style}"` : ''}>${texts(entity).join('<br />')}</li>`,
        )
        return
      }

      closeList()

      const html = block(entity)
      if (html) blocks.push(html)
    })

  closeList()

  return {
    title: escapeText(
      opening ? plain(lines(opening)) : title.split('|')[0].trim(),
    ),
    html: blocks.join('\n'),
  }
}
