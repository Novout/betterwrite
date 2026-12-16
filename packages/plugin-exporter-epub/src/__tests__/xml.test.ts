import { describe, expect, it } from 'vitest'
import { escapeContent, escapeText } from '../xml'

describe('epub xml', () => {
  it('escapes the text once and keeps the formatting', () => {
    const text = escapeContent(
      'Tom & Jerry &amp; R&D; &lt;3 a&nbsp;b 1 < 2 <b class="x">c</b> &#8212;',
    )

    expect(text).toBe(
      'Tom &amp; Jerry &amp; R&amp;D; &lt;3 a b 1 &lt; 2 <b class="x">c</b> &#8212;',
    )
    expect(escapeContent(text)).toBe(text)
  })

  it('escapes everything in plain text', () => {
    expect(escapeText('A & <b> "c"')).toBe('A &amp; &lt;b&gt; &quot;c&quot;')
    expect(escapeText(undefined)).toBe('')
  })
})
