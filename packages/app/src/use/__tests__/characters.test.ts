import { describe, expect, it } from 'vitest'
import { HEXToRGBA } from 'better-write-color-converter'
import { entityText } from '../statistics'
import { countName, listCharacters } from '../tools/characters'

const text = (raw: string) => entityText({ type: 'paragraph', raw } as any)

describe('countName', () => {
  it('strict: the exact name, next to punctuation too', () => {
    expect(countName('Ana, ana e "Ana".', 'Ana', 'strict')).toBe(2)
    expect(countName('Anabela', 'Ana', 'strict')).toBe(0)
  })

  it('default: the whole name in any case', () => {
    expect(countName('ANA comeu a banana da Ana', 'Ana', 'default')).toBe(2)
    expect(countName('Érica e Joséphine', 'José', 'default')).toBe(0)
  })

  it('all: also inside other words', () => {
    expect(countName('A banana da Ana', 'Ana', 'all')).toBe(2)
  })

  it('finds names of several words, over formatting and entities', () => {
    const raw = '<b>Frodo</b>&nbsp;Bol<i>seiro</i>, Tom &amp; Jerry'

    expect(countName(text(raw), 'Frodo Bolseiro', 'strict')).toBe(1)
    expect(countName(text(raw), 'Tom & Jerry', 'default')).toBe(1)
  })

  it('takes the name literally, and never an empty one', () => {
    expect(countName('Dr. X', 'Dr.', 'default')).toBe(1)
    expect(countName('Dra X', 'Dr.', 'all')).toBe(0)
    expect(countName('texto', '  ', 'all')).toBe(0)
  })
})

it('lists only the files that are characters', () => {
  const files = [{ extra: { name: 'Ana' } }, { extra: {} }, {}]

  expect(listCharacters([{ folders: [{ files }] }] as any)).toEqual([
    { name: 'Ana' },
  ])
})

it('keeps the opacity 0 transparent', () => {
  expect(HEXToRGBA('#ff0000', 0)).toBe('rgba(255,0,0,0)')
  expect(HEXToRGBA('#ff0000')).toBe('rgba(255,0,0,1)')
})
