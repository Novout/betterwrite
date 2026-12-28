/** lines of the next block that stay in the page of the heading */
const LINES = 2

/** line height of the fonts, in relation to their size (a bit above most) */
const LINE_RATIO = 1.5

type Node = Record<string, any>

const isHeading = (node?: Node) =>
  !!node && !node.pageBreak && /^heading-/.test(node.style ?? '')

/** the space between two paragraphs */
const isBlank = (node?: Node) =>
  !!node && node.style === 'line-break' && !node.pageBreak

/**
 * Keeps each heading in the same page of the text that follows it: the heading
 * goes in an unbreakable block with the space of the first lines, and that
 * space is given back right after it.
 *
 * pdfmake has `pageBreakBefore` for this, but it lays out the whole document
 * again for every heading that moves: too slow for a book.
 */
export const keepHeadings = (
  content: Node[],
  text: { fontSize: number; lineHeight: number },
): Node[] => {
  const result: Node[] = []

  for (let i = 0; i < content.length; i++) {
    if (!isHeading(content[i])) {
      result.push(content[i])
      continue
    }

    // headings in sequence, and the empty lines after them, go together
    const stack = [content[i]]
    while (isHeading(content[i + 1]) || isBlank(content[i + 1]))
      stack.push(content[++i])

    const next = content[i + 1]

    // nothing in this page to be kept with
    if (!next || next.pageBreak) {
      result.push(...stack)
      continue
    }

    const size = next.fontSize ?? text.fontSize
    const line = size * (next.lineHeight ?? text.lineHeight) * LINE_RATIO
    // an image is not divided between pages
    const space = Math.ceil(
      (next.margin?.[1] ?? 0) +
        (next.image ? (next.height ?? 0) : line * LINES),
    )

    result.push(
      {
        stack: [...stack, { stack: [], margin: [0, 0, 0, space] }],
        unbreakable: true,
      },
      { stack: [], margin: [0, -space, 0, 0] },
    )
  }

  return result
}
