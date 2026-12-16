import { describe, expect, it } from 'vitest'
import { escapeText } from '../xml'

describe('epub xml', () => {
  it('escapes everything and drops what XML forbids', () => {
    expect(escapeText('A & <b> "c"')).toBe('A &amp; &lt;b&gt; &quot;c&quot;')
    expect(escapeText('a\u000bb\u00a0c')).toBe('ab c')
    expect(escapeText(undefined)).toBe('')
  })
})
