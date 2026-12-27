import { describe, expect, it } from 'vitest'
import {
  correct,
  correctChapters,
  insertParagraphEndStop,
  removeEndWhitespace,
  removeExtraWhitespace,
  removeStartWhitespace,
  resetEntityRaw,
  revertChanges,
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

  describe('undo', () => {
    const chapters = () => [
      {
        id: 'c1',
        entities: [
          { type: 'paragraph', raw: 'Era uma vez' },
          { type: 'image', raw: 'data:image' },
          { type: 'paragraph', raw: 'Fim.' },
        ],
      },
      { id: 'c2', entities: [{ type: 'paragraph', raw: 'Outro' }] },
    ]
    const notImage = (entity: { type: string }) => entity.type !== 'image'

    it('records only the items that changed and skips filtered ones', () => {
      const data = chapters()
      const changes = correctChapters(
        data,
        ['insertParagraphEndStop'],
        notImage,
        'now',
      )

      expect(changes).toEqual([
        {
          chapter: 'c1',
          entity: 0,
          before: 'Era uma vez',
          after: 'Era uma vez.',
        },
        { chapter: 'c2', entity: 0, before: 'Outro', after: 'Outro.' },
      ])
      expect(data[0].entities[0]).toMatchObject({
        raw: 'Era uma vez.',
        updatedAt: 'now',
      })
      expect(data[0].entities[1].raw).toBe('data:image')
      expect(data[0].entities[2]).not.toHaveProperty('updatedAt')
    })

    it('restores the text from before the correction', () => {
      const data = chapters()
      const changes = correctChapters(
        data,
        ['insertParagraphEndStop'],
        notImage,
        'now',
      )

      expect(revertChanges(data, changes, 'later')).toBe(2)
      expect(data.map((c) => c.entities.map((e) => e.raw))).toEqual([
        ['Era uma vez', 'data:image', 'Fim.'],
        ['Outro'],
      ])
    })

    it('keeps items edited after the correction', () => {
      const data = chapters()
      const changes = correctChapters(
        data,
        ['insertParagraphEndStop'],
        notImage,
        'now',
      )

      data[1].entities[0].raw = 'Outro texto novo'
      // a removed item shifts the next ones: the wrong one is not touched
      data[0].entities.splice(0, 1)

      expect(revertChanges(data, changes, 'later')).toBe(0)
      expect(data[1].entities[0].raw).toBe('Outro texto novo')
      expect(data[0].entities[0].raw).toBe('data:image')
    })

    it('ignores chapters that no longer exist', () => {
      const data = chapters()
      const changes = correctChapters(
        data,
        ['insertParagraphEndStop'],
        notImage,
        'now',
      )

      expect(revertChanges([data[1]], changes, 'later')).toBe(1)
    })
  })
})
