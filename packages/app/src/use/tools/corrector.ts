/**
 * Corrector rules over entity `raw` (contenteditable HTML).
 *
 * The raw keeps markup (`<b>`, `<span …>`) and the spaces typed in the editor
 * as `&nbsp;`, so the rules only touch the text between tags and treat the
 * HTML forms of the non-breaking space as whitespace. Text that a rule does not
 * change keeps its exact raw.
 */
import { decodeText } from './search'

export type CorrectorRule =
  | 'removeStartWhitespace'
  | 'removeEndWhitespace'
  | 'insertParagraphEndStop'
  | 'removeExtraWhitespace'
  | 'resetEntityRaw'

/** a whitespace as it can appear in the raw */
const WS = '(?:\\s|&nbsp;|&#160;|&#xa0;)'

const LEADING = new RegExp(`^${WS}+`, 'i')
const TRAILING = new RegExp(`${WS}+$`, 'i')
const REPEATED = new RegExp(`${WS}{2,}`, 'gi')

/** inline formatting removed by `resetEntityRaw` (the text stays) */
const FORMATTING = /<\/?(?:b|i|u|s|em|strong|strike|span|font)(?:\s[^>]*)?>/gi

/** raw split in text and markup; markup parts are at the odd indexes */
const split = (raw: string) => raw.split(/(<[^>]*>)/g)

const isText = (index: number) => index % 2 === 0

/** visible text of a raw part, without the whitespace forms */
const isBlank = (part: string) => part.replace(new RegExp(WS, 'gi'), '') === ''

export const removeStartWhitespace = (raw: string) => {
  const parts = split(raw)

  for (let i = 0; i < parts.length; i++) {
    if (!isText(i)) continue

    const trimmed = parts[i].replace(LEADING, '')
    parts[i] = trimmed

    if (trimmed) break
  }

  return parts.join('')
}

export const removeEndWhitespace = (raw: string) => {
  const parts = split(raw)

  for (let i = parts.length - 1; i >= 0; i--) {
    if (!isText(i)) continue

    const trimmed = parts[i].replace(TRAILING, '')
    parts[i] = trimmed

    if (trimmed) break
  }

  return parts.join('')
}

/** collapses runs of spaces inside the text, keeping a single one */
export const removeExtraWhitespace = (raw: string) =>
  split(raw)
    .map((part, i) => (isText(i) ? part.replace(REPEATED, ' ') : part))
    .join('')

/**
 * Adds a full stop after the last visible character when it is a letter or a
 * number. Punctuation, closing quotes, ellipsis, dashes and the like are kept
 * as they are. The stop goes right after the text, before trailing spaces.
 */
export const insertParagraphEndStop = (raw: string) => {
  const parts = split(raw)

  for (let i = parts.length - 1; i >= 0; i--) {
    if (!isText(i) || isBlank(parts[i])) continue

    const text = decodeText(parts[i].replace(TRAILING, ''))
    const last = Array.from(text).pop() ?? ''

    if (/[\p{L}\p{N}]/u.test(last))
      parts[i] = parts[i].replace(new RegExp(`(${WS}*)$`, 'i'), '.$1')

    break
  }

  return parts.join('')
}

/** removes bold, italic, underline and other inline styles, keeping the text */
export const resetEntityRaw = (raw: string) => raw.replace(FORMATTING, '')

const RULES: Record<CorrectorRule, (raw: string) => string> = {
  removeStartWhitespace,
  removeEndWhitespace,
  removeExtraWhitespace,
  insertParagraphEndStop,
  resetEntityRaw,
}

/**
 * Order matters: formatting and spaces are cleaned first, so the full stop is
 * placed after the real last character.
 */
const ORDER: CorrectorRule[] = [
  'resetEntityRaw',
  'removeExtraWhitespace',
  'removeStartWhitespace',
  'removeEndWhitespace',
  'insertParagraphEndStop',
]

/** rules that only make sense for paragraphs (not for headings) */
export const PARAGRAPH_ONLY: CorrectorRule[] = [
  'insertParagraphEndStop',
  'resetEntityRaw',
]

export const correct = (
  raw: string,
  rules: CorrectorRule[],
  type: string,
): string =>
  ORDER.filter(
    (rule) =>
      rules.includes(rule) &&
      (type === 'paragraph' || !PARAGRAPH_ONLY.includes(rule)),
  ).reduce((value, rule) => RULES[rule](value), raw)

interface CorrectableEntity {
  type: string
  raw: string
  updatedAt?: string
}

interface CorrectableChapter {
  id: string
  entities: CorrectableEntity[]
}

/** one corrected item, kept to undo the correction */
export interface CorrectorChange {
  chapter: string
  entity: number
  before: string
  after: string
}

/**
 * Applies the rules to the items accepted by `filter` and returns what
 * changed (empty when nothing did).
 */
export const correctChapters = (
  chapters: CorrectableChapter[],
  rules: CorrectorRule[],
  filter: (entity: CorrectableEntity) => boolean,
  now: string,
): CorrectorChange[] => {
  const changes: CorrectorChange[] = []

  chapters.forEach((chapter) => {
    chapter.entities.forEach((entity, index) => {
      if (!filter(entity)) return

      const after = correct(entity.raw, rules, entity.type)
      if (after === entity.raw) return

      changes.push({
        chapter: chapter.id,
        entity: index,
        before: entity.raw,
        after,
      })
      entity.raw = after
      entity.updatedAt = now
    })
  })

  return changes
}

/**
 * Restores the text before the correction. An item edited (or moved) after
 * the correction no longer holds the corrected text and is kept as it is, so
 * nothing typed later is lost. Returns how many items were restored.
 */
export const revertChanges = (
  chapters: CorrectableChapter[],
  changes: CorrectorChange[],
  now: string,
) => {
  let restored = 0

  changes.forEach(({ chapter, entity, before, after }) => {
    const target = chapters.find(({ id }) => id === chapter)?.entities[entity]
    if (!target || target.raw !== after) return

    target.raw = before
    target.updatedAt = now
    restored++
  })

  return restored
}
