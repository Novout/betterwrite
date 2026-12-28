import { describe, expect, it } from 'vitest'
import { keepHeadings } from '../headings'

const style = { fontSize: 10, lineHeight: 1 }
const heading = { text: 'Title', style: 'heading-two' }
const paragraph = { text: 'text', style: 'paragraph', margin: [40, 5, 40, 0] }
const blank = { text: '', style: 'line-break', margin: [0, 8] }

describe('keepHeadings', () => {
  it('reserves the first lines of the text and gives the space back', () => {
    const [block, back, next] = keepHeadings([heading, paragraph], style)

    // 5 of margin + 2 lines of 15
    expect(block).toEqual({
      stack: [heading, { stack: [], margin: [0, 0, 0, 35] }],
      unbreakable: true,
    })
    expect(back).toEqual({ stack: [], margin: [0, -35, 0, 0] })
    expect(next).toBe(paragraph)
  })

  it('keeps together headings in sequence and the empty lines', () => {
    const other = { text: 'Other', style: 'heading-three' }
    const [block] = keepHeadings([heading, other, blank, paragraph], style)

    expect(block.stack.slice(0, 3)).toEqual([heading, other, blank])
  })

  it('reserves the whole height of an image', () => {
    const image = { image: 'x', height: 100, margin: [40, 10, 40, 10] }

    expect(keepHeadings([heading, image], style)[1].margin[1]).toBe(-110)
  })

  it('does not change what has nothing to be kept with', () => {
    const chapter = { style: 'heading-one', pageBreak: 'before' }

    for (const content of [
      [paragraph, blank, paragraph],
      [paragraph, heading],
      [heading, blank, chapter, paragraph],
    ])
      expect(keepHeadings(content, style)).toEqual(content)
  })
})
