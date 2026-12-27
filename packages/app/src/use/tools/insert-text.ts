/**
 * Inserts plain text at the caret of a contenteditable, replacing the
 * selection, with the Selection/Range API (replaces the deprecated
 * `document.execCommand('insertText')`).
 */

/** spaces that HTML would collapse (edges and runs) become non-breaking */
export const keepSpaces = (text: string) =>
  text
    .replace(/\r\n?|\n/g, ' ')
    .replace(/ {2,}/g, (run) => '\u00a0'.repeat(run.length))
    .replace(/^ | $/g, '\u00a0')

/**
 * Returns `false` (and changes nothing) when the selection is not inside
 * `root`. The caret ends right after the inserted text.
 */
export const insertTextAtCaret = (root: HTMLElement, text: string) => {
  const selection = root.ownerDocument.getSelection()
  if (!selection || !selection.rangeCount) return false

  const range = selection.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer)) return false

  range.deleteContents()

  let node = root.ownerDocument.createTextNode(keepSpaces(text))
  range.insertNode(node)

  // merge with the neighbour text nodes, as typing would leave them
  let caret = node.length
  const previous = node.previousSibling

  if (previous instanceof Text) {
    caret += previous.length
    previous.appendData(node.data)
    node.remove()
    node = previous
  }

  const next = node.nextSibling
  if (next instanceof Text) {
    node.appendData(next.data)
    next.remove()
  }

  const after = root.ownerDocument.createRange()
  after.setStart(node, caret)
  after.collapse(true)
  selection.removeAllRanges()
  selection.addRange(after)

  return true
}
