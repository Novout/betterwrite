/** characters that XML forbids, even escaped (left by some pasted texts) */
const INVALID = /[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g

/**
 * Text of the book: the pages of an EPUB are XHTML and the library writes the
 * text as is, so a bare `&` or `<` would make the whole book invalid.
 */
export const escapeText = (text = '') =>
  text
    .replace(INVALID, '')
    .replaceAll(' ', ' ')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
