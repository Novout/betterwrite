/**
 * Find / replace over entity `raw` (contenteditable HTML).
 *
 * Only the visible text is searched: markup (`<b>`, `<span …>`) is never
 * matched or changed, and HTML entities (`&nbsp;`, `&amp;`…) are compared as
 * the characters they show. Text that is not touched keeps its exact raw.
 */
import { Entity } from 'better-write-types'

export interface SearchOptions {
  caseSensitive: boolean
  wholeWord: boolean
}

export interface SearchMatch {
  /** index in PROJECT.chapters */
  chapter: number
  /** index in the chapter entities */
  entity: number
  /** n-th match inside the entity */
  occurrence: number
}

const SKIPPED_TYPES = ['image', 'drau', 'page-break', 'line-break']
const EMPTY_LINE = '__EMPTY_LINE__'

export const isSearchable = (entity: Entity) =>
  !SKIPPED_TYPES.includes(entity.type) &&
  typeof entity.raw === 'string' &&
  entity.raw !== EMPTY_LINE

const NAMED: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

export const decodeText = (text: string) =>
  text.replace(/&(#x?[0-9a-f]+|[a-z]+);?/gi, (all, code: string) => {
    if (code[0] === '#') {
      const n =
        code[1] === 'x' || code[1] === 'X'
          ? parseInt(code.slice(2), 16)
          : parseInt(code.slice(1), 10)

      return Number.isFinite(n) ? String.fromCodePoint(n) : all
    }

    return NAMED[code.toLowerCase()] ?? all
  })

export const encodeText = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/ /g, '&nbsp;')

/** raw split in text and markup; markup parts are at the odd indexes */
const split = (raw: string) => raw.split(/(<[^>]*>)/g)

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** `null` when there is nothing to search */
export const buildRegex = (query: string, options: SearchOptions) => {
  if (!query) return null

  // a typed space also matches the non-breaking spaces of the editor
  let source = escapeRegex(query).replace(/ /g, '[ \\u00a0]')

  if (options.wholeWord)
    source = `(?<![\\p{L}\\p{N}_])(?:${source})(?![\\p{L}\\p{N}_])`

  return new RegExp(source, options.caseSensitive ? 'gu' : 'giu')
}

/** calls `fn` for every text part of `raw` (decoded) and rebuilds the raw */
const mapText = (
  raw: string,
  fn: (text: string) => { text: string; changed: boolean },
  encode: boolean,
) =>
  split(raw)
    .map((part, index) => {
      if (index % 2 === 1 || !part) return part

      const result = fn(decodeText(part))

      if (!result.changed) return part

      return encode ? encodeText(result.text) : result.text
    })
    .join('')

export const countIn = (raw: string, query: string, options: SearchOptions) => {
  const regex = buildRegex(query, options)
  if (!regex) return 0

  return split(raw)
    .filter((_, index) => index % 2 === 0)
    .reduce(
      (total, part) => total + (decodeText(part).match(regex)?.length ?? 0),
      0,
    )
}

export const findAll = (
  chapters: Array<{ entities: Entity[] }>,
  query: string,
  options: SearchOptions,
): SearchMatch[] => {
  const matches: SearchMatch[] = []
  if (!query) return matches

  chapters.forEach((chapter, c) => {
    chapter.entities.forEach((entity, e) => {
      if (!isSearchable(entity)) return

      const total = countIn(entity.raw, query, options)

      for (let o = 0; o < total; o++)
        matches.push({ chapter: c, entity: e, occurrence: o })
    })
  })

  return matches
}

/**
 * Raw with the matches wrapped in `<mark>`; `current` (occurrence index)
 * gets the `data-current` attribute.
 */
export const highlight = (
  raw: string,
  query: string,
  options: SearchOptions,
  current = -1,
) => {
  const regex = buildRegex(query, options)
  if (!regex) return raw

  let n = 0

  return split(raw)
    .map((part, index) => {
      if (index % 2 === 1 || !part) return part

      const text = decodeText(part)
      let out = ''
      let last = 0

      for (const match of text.matchAll(regex)) {
        const at = match.index ?? 0

        out += encodeText(text.slice(last, at))
        out += `<mark class="wb-search-match"${
          n === current ? ' data-current="true"' : ''
        }>${encodeText(match[0])}</mark>`

        last = at + match[0].length
        n++
      }

      return last === 0 && out === ''
        ? part
        : out + encodeText(text.slice(last))
    })
    .join('')
}

/**
 * Replaces every match (or only the `only`-th one) in the visible text.
 * The replacement is literal (`$1`, `$&` are not special).
 */
export const replaceIn = (
  raw: string,
  query: string,
  replacement: string,
  options: SearchOptions,
  only?: number,
) => {
  const regex = buildRegex(query, options)
  if (!regex) return { raw, count: 0 }

  let n = 0
  let count = 0

  const result = mapText(
    raw,
    (text) => {
      const replaced = text.replace(regex, (match) => {
        const index = n++

        if (only !== undefined && index !== only) return match

        count++
        return replacement
      })

      return { text: replaced, changed: replaced !== text }
    },
    true,
  )

  return { raw: count > 0 ? result : raw, count }
}
