import { describe, it, expect } from 'vitest'
import { Entity, EntityType } from 'better-write-types'
import {
  chapterImpact,
  chapterNames,
  countCharacters,
  countFixed,
  countHeadings,
  countLetters,
  countParagraphs,
  countSentences,
  countWords,
  wordOccurrences,
} from '../statistics'

const entity = (raw: string, type: EntityType = 'paragraph') =>
  ({ raw, type }) as Entity
const page = (...raws: string[]) => ({ entities: raws.map((r) => entity(r)) })

describe('statistics', () => {
  it('counts only the visible text', () => {
    const p = page('<b>Olá</b>,&nbsp;<a href="x y">mundo</a> &amp; você!')

    expect(countCharacters(p)).toBe('Olá, mundo & você!'.length)
    expect(countLetters(p)).toBe(12)
    expect(countWords(p)).toBe(3)
  })

  it('does not count blank or fixed items as text', () => {
    const p = {
      entities: [
        entity(''),
        entity('__EMPTY_LINE__'),
        entity('&nbsp;'),
        entity('__PAGE_BREAK__', 'page-break'),
        entity('__LINE_BREAK__', 'line-break'),
        entity('data:image/png;base64,aaa bbb', 'image'),
        entity('<svg></svg>', 'drau'),
      ],
    }

    expect(countWords(p)).toBe(0)
    expect(countLetters(p)).toBe(0)
    expect(countParagraphs(p)).toBe(0)
    expect(countFixed(p)).toBe(4)
  })

  it('counts words regardless of extra spaces, dashes and line breaks', () => {
    expect(countWords(page('um  dois <br>três'))).toBe(3)
    expect(countWords(page('um<br>dois<div>três</div>'))).toBe(3)
    expect(countWords(page('— Olá — disse.'))).toBe(2)
    expect(countWords(page("guarda-chuva d'água 3.14 10,5"))).toBe(4)
    expect(countWords(page('fim.Outro'))).toBe(2)
  })

  it('counts sentences ending in accents, quotes and ellipsis', () => {
    expect(countSentences(page('Eu vi você. Olá?! E então... Sim…'))).toBe(4)
    expect(countSentences(page('“Venha cá!” Ele foi (rápido).'))).toBe(2)
    expect(countSentences(page('Custa 3.14 reais'))).toBe(0)
    expect(countSentences(page('Fim.&nbsp;Outro.'))).toBe(2)
  })

  it('counts headings and paragraphs', () => {
    const p = { entities: [entity('A', 'heading-one'), entity('b')] }

    expect(countHeadings(p)).toBe(1)
    expect(countParagraphs(p)).toBe(1)
  })

  it('computes the relative size without NaN for empty projects', () => {
    const [a, b] = [page('1234567890'), page('12345')]

    expect(chapterImpact([a, b], a)).toBe(100)
    expect(chapterImpact([a, b], b)).toBe(50)
    expect(chapterImpact([page('')], page(''))).toBe(0)
  })

  it('lists words by frequency with an inclusive minimum length', () => {
    const p = page('Guarda-chuva e <b>guarda-chuva</b> &amp; sol, sol; Sol')

    expect(wordOccurrences(p, 3)).toEqual([
      ['sol', 3],
      ['guarda-chuva', 2],
    ])
    expect(wordOccurrences(p, 4)).toEqual([['guarda-chuva', 2]])
    expect(wordOccurrences(p, 1)).toContainEqual(['e', 1])
  })

  it('gives every chapter a readable and unique name', () => {
    const title = 'Capítulo 1 | 2026-12-14T19:56:16.854Z'

    expect(
      chapterNames([
        { title, entities: [entity('<b>Início</b>&nbsp;', 'heading-one')] },
        { title, entities: [entity('Início', 'heading-one')] },
        { title, entities: [entity('data:image', 'image')] },
        { title, entities: [] },
      ]),
    ).toEqual(['Início', 'Início (2)', 'Capítulo 1', 'Capítulo 1 (2)'])
  })
})
