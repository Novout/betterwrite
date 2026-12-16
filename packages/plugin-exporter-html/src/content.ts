import { ContextState, Entity, ProjectState } from 'better-write-types'
import { getLines, mapText } from 'better-write-contenteditable-ast'
import { inline } from './inline'
import {
  CHAPTER,
  CHECKBOX,
  DRAU,
  HEADING,
  HTML,
  IMAGE,
  LINE_BREAK,
  LIST,
  LIST_ITEM,
  PAGE_BREAK,
  PARAGRAPH,
} from './tags'

export interface HtmlContentOptions {
  /** project substitutions (may add formatting tags) */
  purge: (raw: string) => string
  /** raws that stand for an empty block */
  isFixedRaw: (raw: string) => boolean
  lang: string
}

export const htmlContent = (
  project: ProjectState,
  { purge, isFixedRaw, lang }: HtmlContentOptions,
): string => {
  const lines = ({ raw }: Entity) =>
    isFixedRaw(raw)
      ? ['']
      : getLines(raw).map((line) => inline(mapText(line, purge)))

  const isEmpty = (line: string) =>
    line.replace(/<[^>]*>|&nbsp;/g, '').trim() === ''

  const block = (entity: Entity): string => {
    switch (entity.type) {
      case 'paragraph':
        return lines(entity)
          .map((line) => (isEmpty(line) ? LINE_BREAK() : PARAGRAPH(line)))
          .join('\n')
      case 'heading-one':
        return HEADING(1, lines(entity).join(' '))
      case 'heading-two':
        return HEADING(2, lines(entity).join(' '))
      case 'heading-three':
        return HEADING(3, lines(entity).join(' '))
      case 'page-break':
        return PAGE_BREAK()
      case 'line-break':
        return LINE_BREAK()
      case 'checkbox':
        return CHECKBOX(
          lines(entity).join('<br>'),
          !!entity.external?.checkbox?.select,
        )
      case 'image':
        return isFixedRaw(entity.raw) || !entity.raw ? '' : IMAGE(entity)
      case 'drau':
        return isFixedRaw(entity.raw) || !entity.raw ? '' : DRAU(entity.raw)
    }

    return ''
  }

  const chapter = ({ entities }: ContextState): string => {
    const blocks: string[] = []
    let items: string[] = []

    // items in a row belong to the same list
    const closeList = () => {
      if (items.length) blocks.push(LIST(items))
      items = []
    }

    entities.forEach((entity) => {
      if (entity.type === 'list') {
        items.push(LIST_ITEM(lines(entity).join('<br>')))
        return
      }

      closeList()

      const html = block(entity)
      if (html) blocks.push(html)
    })

    closeList()

    return CHAPTER(blocks.join('\n'))
  }

  return HTML(project.chapters.map(chapter).join('\n'), {
    lang,
    title: project.nameRaw,
    author: project.creator,
    description: project.subject,
    keywords: project.keywords,
  })
}
