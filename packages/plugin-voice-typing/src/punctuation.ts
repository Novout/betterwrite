/**
 * Joins a recognized (final) phrase to the text before the insertion point,
 * adding punctuation from the pause between phrases.
 */

// pause (ms) since the previous final phrase that becomes a period / comma
export const GAP_PERIOD = 2000
export const GAP_COMMA = 700

const SENTENCE_END = /[.!?]$/
const PUNCTUATION_END = /[.!?,;:]$/

export const capitalize = (s: string) =>
  s.length === 0 ? s : s[0].toLocaleUpperCase() + s.slice(1)

export interface JoinedSegment {
  /** text to insert at the insertion point */
  text: string
  /** trailing whitespace before the insertion point to remove first */
  trimBefore: number
}

/**
 * @param before text before the insertion point (same block/paragraph)
 * @param phrase recognized phrase
 * @param gap ms since the previous final phrase of the session (0 = first)
 */
export const joinPhrase = (
  before: string,
  phrase: string,
  gap: number,
): JoinedSegment => {
  const segment = phrase.trim().replace(/\s+/g, ' ')
  if (!segment) return { text: '', trimBefore: 0 }

  const trimmed = before.replace(/\s+$/, '')
  const trimBefore = before.length - trimmed.length

  // start of the block
  if (!trimmed) return { text: capitalize(segment), trimBefore }

  if (gap >= GAP_PERIOD && !PUNCTUATION_END.test(trimmed))
    return { text: `. ${capitalize(segment)}`, trimBefore }

  if (gap >= GAP_COMMA && !PUNCTUATION_END.test(trimmed))
    return { text: `, ${segment}`, trimBefore }

  if (SENTENCE_END.test(trimmed))
    return { text: ` ${capitalize(segment)}`, trimBefore }

  return { text: ` ${segment}`, trimBefore }
}
