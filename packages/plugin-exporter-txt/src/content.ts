import { ContextState, Entity } from 'better-write-types'
import { getLines, mapText, parse } from 'better-write-contenteditable-ast'

export interface TxtContentOptions {
  /** project substitutions (may add formatting tags) */
  purge: (raw: string) => string
  /** raws that stand for an empty block */
  isFixedRaw: (raw: string) => boolean
}

/** line without tags and with the HTML entities decoded (`&amp;` → `&`) */
const plain = (line: string, purge: TxtContentOptions['purge']) =>
  parse(mapText(line, purge))
    .map(({ text }) => text)
    .join('')
    .replaceAll('\u00a0', ' ')
    .trimEnd()

const block = (entity: Entity, options: TxtContentOptions): string[] => {
  const lines = options.isFixedRaw(entity.raw)
    ? ['']
    : getLines(entity.raw).map((line) => plain(line, options.purge))

  switch (entity.type) {
    case 'heading-one':
      return [lines.join(' '), '']
    case 'heading-two':
    case 'heading-three':
      return ['', lines.join(' '), '']
    case 'paragraph':
      return lines
    case 'list':
      return lines.map((line, index) => (index ? `  ${line}` : `- ${line}`))
    case 'checkbox': {
      const mark = entity.external?.checkbox?.select ? '[x]' : '[ ]'

      return lines.map((line, index) =>
        index ? `    ${line}` : `${mark} ${line}`,
      )
    }
    case 'line-break':
    case 'page-break':
      return ['']
    // images and drawings have no text
    default:
      return []
  }
}

export const txtContent = (
  chapters: ContextState[],
  options: TxtContentOptions,
): string => {
  const texts = chapters
    .map(({ entities }) =>
      entities
        .flatMap((entity) => block(entity, options))
        .join('\n')
        .replace(/^\n+|\n+$/g, ''),
    )
    .filter(Boolean)

  return texts.length ? texts.join('\n\n\n') + '\n' : ''
}
