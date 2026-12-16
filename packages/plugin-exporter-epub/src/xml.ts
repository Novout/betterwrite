/**
 * EPUB pages are XHTML: a bare `&`, a stray `<` or an HTML-only entity such as
 * `&nbsp;` makes the whole book invalid, and the library writes the text as is.
 */
const escapeAmpersand = (text: string) =>
  text
    .replace(/&nbsp;?/g, ' ')
    .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;')

/** text of the book: the formatting tags are kept */
export const escapeContent = (raw: string) =>
  escapeAmpersand(raw).replace(/<(?!\/?[a-z][^<>]*>)/gi, '&lt;')

/** plain text, such as the title and the author */
export const escapeText = (text = '') =>
  escapeAmpersand(text)
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
