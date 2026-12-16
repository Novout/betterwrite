import { afterEach, describe, expect, it, vi } from 'vitest'
import { get } from '../index'

const options = {
  key: 'key',
  maxFonts: 1,
  requiredFonts: ['Required'],
  globalStyle: false,
}

const answer = (body: object, ok = true) =>
  vi.stubGlobal('fetch', async () => ({
    ok,
    status: 403,
    json: async () => body,
  }))

describe('google fonts', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('always has the files of the required fonts', async () => {
    answer({
      items: [
        { family: 'No regular', files: { '300': 'http://a' } },
        {
          family: 'Popular',
          files: { regular: 'http://b', '700': 'http://c' },
        },
        { family: 'Other', files: { regular: 'http://d' } },
        { family: 'Required', files: { regular: 'http://e' } },
      ],
    })

    const { normalize, names } = await get(options)

    expect(names).toEqual(['Popular', 'Required'])
    expect(normalize.Popular).toEqual({
      normal: 'https://b',
      italics: 'https://b',
      bold: 'https://c',
      bolditalics: 'https://c',
    })
    expect(normalize.Required.normal).toBe('https://e')
  })

  it('rejects when the key is refused', async () => {
    answer({ error: {} }, false)

    await expect(get(options)).rejects.toThrow('403')
  })
})
