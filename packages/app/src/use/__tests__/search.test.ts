import { describe, it, expect } from 'vitest'
import {
  buildRegex,
  countIn,
  decodeText,
  encodeText,
  findAll,
  highlight,
  replaceIn,
} from '../tools/search'
import { Entity } from 'better-write-types'

const opts = { caseSensitive: false, wholeWord: false }
const entity = (raw: string, type = 'paragraph') => ({ type, raw }) as Entity

describe('search', () => {
  describe('countIn()', () => {
    it('is case-insensitive by default', () => {
      expect(countIn('O gato viu o Gato', 'gato', opts)).toBe(2)
    })

    it('respects caseSensitive', () => {
      expect(
        countIn('O gato viu o Gato', 'gato', { ...opts, caseSensitive: true }),
      ).toBe(1)
    })

    it('never matches markup', () => {
      expect(countIn('<b>texto</b> <span class="x">b</span>', 'b', opts)).toBe(
        1,
      )
      expect(countIn('<span>oi</span>', 'span', opts)).toBe(0)
    })

    it('finds text split by markup only inside each text part', () => {
      expect(countIn('o <b>Gato</b> correu', 'gato', opts)).toBe(1)
    })

    it('matches entities as the characters they show', () => {
      expect(countIn('Tom &amp; Jerry', '&', opts)).toBe(1)
      expect(countIn('Tom &amp; Jerry', 'amp', opts)).toBe(0)
      expect(countIn('um&nbsp;dois', 'um dois', opts)).toBe(1)
    })

    it('does not count overlapping matches', () => {
      expect(countIn('aaa', 'aa', opts)).toBe(1)
    })

    it('whole word ignores parts of words (accents included)', () => {
      const whole = { ...opts, wholeWord: true }

      expect(countIn('gato gatos ingato gato.', 'gato', whole)).toBe(2)
      expect(countIn('são sãozinho', 'são', whole)).toBe(1)
    })

    it('treats regex characters literally', () => {
      expect(countIn('custa $5 (ou mais).', '$5 (', opts)).toBe(1)
      expect(countIn('abc', '.', opts)).toBe(0)
    })

    it('empty query finds nothing', () => {
      expect(buildRegex('', opts)).toBeNull()
      expect(countIn('abc', '', opts)).toBe(0)
    })
  })

  describe('findAll()', () => {
    it('lists every occurrence across chapters, skipping non text', () => {
      const chapters = [
        {
          entities: [
            entity('gato e gato'),
            entity('gato', 'image'),
            entity('__EMPTY_LINE__'),
          ],
        },
        { entities: [entity('título'), entity('outro GATO')] },
      ]

      expect(findAll(chapters, 'gato', opts)).toEqual([
        { chapter: 0, entity: 0, occurrence: 0 },
        { chapter: 0, entity: 0, occurrence: 1 },
        { chapter: 1, entity: 1, occurrence: 0 },
      ])
    })
  })

  describe('highlight()', () => {
    it('wraps matches, keeps markup and marks the current one', () => {
      expect(highlight('a <b>gato</b> e gato', 'gato', opts, 1)).toBe(
        'a <b><mark class="wb-search-match">gato</mark></b> e <mark class="wb-search-match" data-current="true">gato</mark>',
      )
    })

    it('escapes the text it rewrites', () => {
      expect(highlight('1 &lt; 2 x', 'x', opts)).toBe(
        '1 &lt; 2 <mark class="wb-search-match">x</mark>',
      )
    })

    it('keeps raw untouched when nothing matches', () => {
      expect(highlight('<i>a&nbsp;b</i>', 'z', opts)).toBe('<i>a&nbsp;b</i>')
    })
  })

  describe('replaceIn()', () => {
    it('replaces all matches in the text, never in markup', () => {
      expect(replaceIn('o gato e o <b>Gato</b>', 'b', 'X', opts).raw).toBe(
        'o gato e o <b>Gato</b>',
      )
      expect(replaceIn('o gato e o <b>Gato</b>', 'gato', 'cão', opts)).toEqual({
        raw: 'o cão e o <b>cão</b>',
        count: 2,
      })
    })

    it('replaces only the n-th occurrence', () => {
      expect(replaceIn('gato gato gato', 'gato', 'cão', opts, 1)).toEqual({
        raw: 'gato cão gato',
        count: 1,
      })
    })

    it('uses the replacement literally and encodes it', () => {
      expect(replaceIn('x', 'x', '$& <b>', opts).raw).toBe('$&amp; &lt;b&gt;')
    })

    it('keeps the raw identical when nothing changes', () => {
      const raw = 'a&nbsp;b &quot;c&quot;'
      expect(replaceIn(raw, 'z', 'y', opts)).toEqual({ raw, count: 0 })
    })

    it('can remove text (empty replacement)', () => {
      expect(replaceIn('um gato aqui', ' gato', '', opts).raw).toBe('um aqui')
    })
  })

  it('decode/encode keep the editor non-breaking spaces', () => {
    expect(encodeText(decodeText('a&nbsp;&amp;&lt;b'))).toBe(
      'a&nbsp;&amp;&lt;b',
    )
  })
})
