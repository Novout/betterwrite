import { describe, expect, it } from 'vitest'
import { insertTextAtCaret, keepSpaces } from '../tools/insert-text'

const editable = (html: string) => {
  const root = document.createElement('div')
  root.contentEditable = 'true'
  root.innerHTML = html
  document.body.appendChild(root)

  return root
}

const select = (
  start: Node,
  startOffset: number,
  end = start,
  endOffset = startOffset,
) => {
  const range = document.createRange()
  range.setStart(start, startOffset)
  range.setEnd(end, endOffset)

  const selection = document.getSelection()!
  selection.removeAllRanges()
  selection.addRange(range)
}

describe('insertTextAtCaret', () => {
  it('keeps spaces that HTML would collapse', () => {
    expect(keepSpaces('— ')).toBe('—\u00a0')
    expect(keepSpaces(' a  b ')).toBe('\u00a0a\u00a0\u00a0b\u00a0')
    expect(keepSpaces('a b')).toBe('a b')
    expect(keepSpaces('um\ndois\r\ntrês')).toBe('um dois três')
  })

  it('inserts at the caret after formatted text', () => {
    const root = editable('<b>Era</b> uma vez')
    const text = root.lastChild!

    select(text, 4) // " uma| vez"

    expect(insertTextAtCaret(root, '—')).toBe(true)
    expect(root.innerHTML).toBe('<b>Era</b> uma— vez')
  })

  it('inserts inside a formatted element, without breaking it', () => {
    const root = editable('a <i>palavra</i> b')
    const italic = root.querySelector('i')!.firstChild!

    select(italic, 3)
    insertTextAtCaret(root, '-')

    expect(root.innerHTML).toBe('a <i>pal-avra</i> b')
  })

  it('replaces the selection and leaves the caret after the text', () => {
    const root = editable('um dois três')
    const text = root.firstChild!

    select(text, 3, text, 7) // "dois"
    insertTextAtCaret(root, '2')
    insertTextAtCaret(root, '!')

    expect(root.textContent).toBe('um 2! três')
  })

  it('escapes the inserted text (never markup)', () => {
    const root = editable('x')

    select(root.firstChild!, 1)
    insertTextAtCaret(root, '<b>&</b>')

    expect(root.innerHTML).toBe('x&lt;b&gt;&amp;&lt;/b&gt;')
  })

  it('does nothing when the caret is outside the element', () => {
    const root = editable('dentro')
    const other = editable('fora')

    select(other.firstChild!, 2)

    expect(insertTextAtCaret(root, 'x')).toBe(false)
    expect(root.innerHTML).toBe('dentro')
    expect(other.innerHTML).toBe('fora')
  })
})
