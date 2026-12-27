import { describe, expect, it } from 'vitest'
import {
  correct,
  insertParagraphEndStop,
  removeEndWhitespace,
  removeExtraWhitespace,
  removeStartWhitespace,
  resetEntityRaw,
} from '../tools/corrector'

describe('corrector', () => {
  describe('removeStartWhitespace', () => {
    it('removes spaces and &nbsp; from the start', () => {
      expect(removeStartWhitespace('&nbsp; &nbsp;Texto')).toBe('Texto')
      expect(removeStartWhitespace('   Texto  ')).toBe('Texto  ')
    })

    it('keeps the markup and crosses empty tags', () => {
      expect(removeStartWhitespace('<b>&nbsp; Texto</b> fim')).toBe(
        '<b>Texto</b> fim',
      )
      expect(removeStartWhitespace(' <i> </i> <b>a</b>')).toBe(
        '<i></i><b>a</b>',
      )
    })

    it('does not touch the middle of the text', () => {
      expect(removeStartWhitespace('a&nbsp;&nbsp;b')).toBe('a&nbsp;&nbsp;b')
    })
  })

  describe('removeEndWhitespace', () => {
    it('removes spaces and &nbsp; from the end', () => {
      expect(removeEndWhitespace('Texto.&nbsp;&nbsp;')).toBe('Texto.')
      expect(removeEndWhitespace('<i>Texto </i>&nbsp;')).toBe('<i>Texto</i>')
    })
  })

  describe('removeExtraWhitespace', () => {
    it('collapses repeated spaces of any form into one', () => {
      expect(removeExtraWhitespace('a &nbsp; &nbsp;b')).toBe('a b')
      expect(removeExtraWhitespace('a\u00a0\u00a0b c')).toBe('a b c')
    })

    it('keeps single spaces, the ends and the markup', () => {
      expect(removeExtraWhitespace(' a <b class="x">b</b>&nbsp;')).toBe(
        ' a <b class="x">b</b>&nbsp;',
      )
    })
  })

  describe('insertParagraphEndStop', () => {
    it('adds a full stop after a letter or a number', () => {
      expect(insertParagraphEndStop('Era uma vez')).toBe('Era uma vez.')
      expect(insertParagraphEndStop('Capítulo 3')).toBe('Capítulo 3.')
      expect(insertParagraphEndStop('Ação')).toBe('Ação.')
    })

    it('keeps any final punctuation, quote or dash', () => {
      for (const raw of [
        'Fim.',
        'Será?',
        'Não!',
        'E então…',
        'Ele disse: “sim”',
        '«Oui»',
        '(nota)',
        'Pausa —',
        'Lista:',
      ])
        expect(insertParagraphEndStop(raw)).toBe(raw)
    })

    it('places the stop after the text, before spaces and closing tags', () => {
      expect(insertParagraphEndStop('<i>palavra</i>')).toBe('<i>palavra.</i>')
      expect(insertParagraphEndStop('fim&nbsp;')).toBe('fim.&nbsp;')
      expect(insertParagraphEndStop('fim <b> </b>')).toBe('fim. <b> </b>')
    })

    it('reads HTML entities as the character they show', () => {
      expect(insertParagraphEndStop('Tom &amp;')).toBe('Tom &amp;')
      expect(insertParagraphEndStop('A &amp; B')).toBe('A &amp; B.')
    })

    it('ignores empty paragraphs', () => {
      expect(insertParagraphEndStop('')).toBe('')
      expect(insertParagraphEndStop('&nbsp;')).toBe('&nbsp;')
    })
  })

  describe('resetEntityRaw', () => {
    it('removes formatting and keeps the text', () => {
      expect(resetEntityRaw('<b>a</b> <i>b</i> <u>c</u>')).toBe('a b c')
    })

    it('also removes tags with attributes (no broken HTML left)', () => {
      expect(
        resetEntityRaw('<span class="find" style="color:red">x</span>'),
      ).toBe('x')
    })

    it('keeps the entities of the text', () => {
      expect(resetEntityRaw('<b>a&nbsp;&amp;&nbsp;b</b>')).toBe(
        'a&nbsp;&amp;&nbsp;b',
      )
    })
  })

  describe('correct', () => {
    it('runs the selected rules in a safe order', () => {
      expect(
        correct(
          '&nbsp; <b>Era</b>&nbsp;&nbsp;uma <i>vez</i>&nbsp;',
          [
            'insertParagraphEndStop',
            'removeEndWhitespace',
            'removeStartWhitespace',
            'removeExtraWhitespace',
            'resetEntityRaw',
          ],
          'paragraph',
        ),
      ).toBe('Era uma vez.')
    })

    it('does nothing without rules', () => {
      expect(correct('&nbsp;texto', [], 'paragraph')).toBe('&nbsp;texto')
    })

    it('trims headings but never adds a stop or removes their style', () => {
      expect(
        correct(
          '&nbsp;<b>Título</b>&nbsp;',
          [
            'removeStartWhitespace',
            'removeEndWhitespace',
            'insertParagraphEndStop',
            'resetEntityRaw',
          ],
          'heading-two',
        ),
      ).toBe('<b>Título</b>')
    })
  })
})
