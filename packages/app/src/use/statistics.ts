/**
 * Project statistics over entity `raw` (contenteditable HTML).
 *
 * Everything is counted on the text the user sees: markup is dropped and HTML
 * entities (`&nbsp;`, `&amp;`…) count as the character they show.
 */
import { ContextState, Entity } from 'better-write-types'
import { useEnv } from './env'
import { decodeText } from './tools/search'

type Page = Pick<ContextState, 'entities'>

const FIXED_TYPES = ['image', 'drau', 'page-break', 'line-break']

// inner apostrophes/hyphens belong to the word (d'água, guarda-chuva), as do
// the separators of a number (3.14, 10,5)
const WORD =
  /[\p{L}\p{M}\p{N}]+(?:(?:['’‑-]|(?<=\p{N})[.,](?=\p{N}))[\p{L}\p{M}\p{N}]+)*/gu

// terminators after some content, optionally followed by closing quotes
const SENTENCE_END =
  /(?<=[\p{L}\p{M}\p{N}"'”’»)\]%])[.?!…]+["'”’»)\]]*(?=\s|$)/gu

const count = (text: string, regex: RegExp) => text.match(regex)?.length ?? 0

const isFixed = ({ type }: Entity) => FIXED_TYPES.includes(type)

/** visible text of an entity; '' for empty lines and fixed items */
export const entityText = (entity: Entity) => {
  if (isFixed(entity) || !entity.raw || entity.raw === useEnv().emptyLine())
    return ''

  return decodeText(
    entity.raw
      // line boundaries, otherwise "one<br>two" would become a single word
      .replace(/<br\s*\/?>|<\/?(?:div|p)\b[^>]*>/gi, '\n')
      .replace(/<[^>]*>/g, ''),
  )
}

const sum = (page: Page, fn: (text: string) => number) =>
  page.entities.reduce((total, entity) => total + fn(entityText(entity)), 0)

export const countCharacters = (page: Page) =>
  sum(page, (text) => [...text.replace(/\n/g, '')].length)

export const countLetters = (page: Page) =>
  sum(page, (text) => count(text, /\p{L}/gu))

export const countWordsInText = (text: string) => count(text, WORD)

export const countWords = (page: Page) => sum(page, countWordsInText)

export const countSentences = (page: Page) =>
  sum(page, (text) => count(text, SENTENCE_END))

export const countParagraphs = (page: Page) =>
  page.entities.filter(
    (entity) => entity.type === 'paragraph' && entityText(entity).trim(),
  ).length

export const countHeadings = (page: Page) =>
  page.entities.filter(({ type }) => type.includes('heading')).length

export const countFixed = (page: Page) => page.entities.filter(isFixed).length

/** chapter size (0-100) relative to the longest chapter */
export const chapterImpact = (chapters: Page[], page: Page) => {
  const longest = Math.max(0, ...chapters.map(countCharacters))

  return longest ? (100 * countCharacters(page)) / longest : 0
}

/** [word, occurrences], most frequent first; `min` is the minimum length */
export const wordOccurrences = (page: Page, min = 0): [string, number][] => {
  const words = new Map<string, number>()

  page.entities.forEach((entity) => {
    entityText(entity)
      .normalize('NFC')
      .toLowerCase()
      .match(WORD)
      ?.forEach((word) => {
        if ([...word].length >= min) words.set(word, (words.get(word) ?? 0) + 1)
      })
  })

  return [...words].sort((a, b) => b[1] - a[1])
}

/**
 * Chapter names to display: the text of the first item, else the internal
 * title. Repeated names get a suffix so each chapter stays selectable.
 */
export const chapterNames = (
  chapters: Pick<ContextState, 'entities' | 'title'>[],
) => {
  const used = new Set<string>()

  return chapters.map((page) => {
    const first = page.entities[0]
    const name =
      (first && entityText(first).replace(/\s+/g, ' ').trim()) ||
      // internal titles look like "Capítulo 1 | 2026-12-14T19:56:16.854Z"
      page.title.split('|')[0].trim()

    let unique = name
    for (let i = 2; used.has(unique); i++) unique = `${name} (${i})`
    used.add(unique)

    return unique
  })
}
