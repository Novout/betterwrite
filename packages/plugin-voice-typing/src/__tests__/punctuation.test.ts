import { describe, it, expect } from 'vitest'
import { joinPhrase, GAP_COMMA, GAP_PERIOD } from '../punctuation'

describe('joinPhrase', () => {
  it('capitalizes at the start of an empty block', () => {
    expect(joinPhrase('', 'era uma vez', 0)).toEqual({
      text: 'Era uma vez',
      trimBefore: 0,
    })
  })

  it('joins with a space without a pause', () => {
    expect(joinPhrase('Era uma vez', 'um gato', 0).text).toBe(' um gato')
  })

  it('short pause → comma', () => {
    expect(joinPhrase('Era uma vez', 'um gato', GAP_COMMA).text).toBe(
      ', um gato',
    )
  })

  it('long pause → period and capital letter', () => {
    expect(joinPhrase('Era uma vez', 'o fim', GAP_PERIOD).text).toBe('. O fim')
  })

  it('does not double punctuation the user already has', () => {
    expect(joinPhrase('Fim.', 'outra frase', GAP_PERIOD).text).toBe(
      ' Outra frase',
    )
    expect(joinPhrase('Olá,', 'mundo', GAP_COMMA).text).toBe(' mundo')
  })

  it('capitalizes after a sentence end even without a pause', () => {
    expect(joinPhrase('Acabou!', 'nova frase', 0).text).toBe(' Nova frase')
  })

  it('removes trailing whitespace before the insertion point', () => {
    expect(joinPhrase('Era uma vez   ', 'fim', GAP_PERIOD)).toEqual({
      text: '. Fim',
      trimBefore: 3,
    })
  })

  it('normalizes the phrase and ignores empty ones', () => {
    expect(joinPhrase('a', '  b   c  ', 0).text).toBe(' b c')
    expect(joinPhrase('a', '   ', 0).text).toBe('')
  })
})
