/** escapes text that may already have HTML entities (`&amp;` stays as is) */
export const escapeText = (text: string) =>
  text
    .replace(/&(?!(?:[a-z][a-z0-9]*|#\d+|#x[0-9a-f]+);)/gi, '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

export const escapeAttribute = (text: string) =>
  escapeText(text).replaceAll('"', '&quot;')

const attribute = (tag: string, name: string) =>
  tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1] ?? ''

/** exported tag for an editor tag ('' = keep only the text) */
const opening = (name: string, tag: string): string => {
  switch (name) {
    case 'b':
    case 'strong':
      return '<strong>'
    case 'i':
    case 'em':
      // the bold of the editor (and of the substitutions) is an <i> with a
      // class, meaningless outside the app
      return /\bfont-bold\b/.test(attribute(tag, 'class')) ? '<strong>' : '<em>'
    case 'u':
      return '<u>'
    case 's':
    case 'del':
      return '<s>'
    case 'a': {
      const href = attribute(tag, 'href').trim()

      return /^(https?:|mailto:)/i.test(href)
        ? `<a href="${escapeAttribute(href)}">`
        : ''
    }
  }

  return ''
}

/**
 * Text of a block as clean, balanced HTML: formatting and links only. Editor
 * classes, marks (find, corrector) and anything else, scripts included, are
 * left out.
 */
export const inline = (raw: string): string => {
  const open: { name: string; close: string }[] = []
  let html = ''

  raw.split(/(<\/?[a-z][^>]*>)/i).forEach((part, index) => {
    if (index % 2 === 0) {
      html += escapeText(part)
      return
    }

    const name = part.match(/^<\/?([a-z][a-z0-9]*)/i)![1].toLowerCase()

    if (!part.startsWith('</')) {
      if (name === 'br' || part.endsWith('/>')) return

      const tag = opening(name, part)

      html += tag
      open.push({
        name,
        close: tag && `</${tag.match(/^<([a-z]+)/)![1]}>`,
      })
      return
    }

    if (!open.some((item) => item.name === name)) return

    let last
    do {
      last = open.pop()!
      html += last.close
    } while (last.name !== name)
  })

  while (open.length) html += open.pop()!.close

  return html
}
