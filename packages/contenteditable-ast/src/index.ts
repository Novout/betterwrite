import { fromHtml } from 'hast-util-from-html'
import type { Element, RootContent } from 'hast'
import { TextAST, TextASTTag } from 'better-write-types'

export const getRows = (text: string): string[] => {
  return text
    .split(new RegExp(/<div>(.*?)<\/div>/))
    .map((t) => t?.replaceAll('<br>', ' '))
    .filter((_) => _ && !_.includes('<div>') && !_.includes('</div>'))
}

/**
 * Visual lines of a text block. Unlike `getRows`, empty lines and `<br>`
 * breaks are kept (the `<br>` a browser leaves at the end of a line is not
 * visible, so it doesn't count).
 */
export const getLines = (raw: string): string[] =>
  raw
    .replace(/<br\s*\/?>(?=<\/div>|$)/gi, '')
    .replace(/<\/div>\s*<div[^>]*>/gi, '\n')
    .replace(/^<div[^>]*>|<\/div>$/gi, '')
    .replace(/<\/?div[^>]*>|<br\s*\/?>/gi, '\n')
    .split('\n')

/**
 * Applies `fn` to the text of a raw, never to its tags, attributes and HTML
 * entities. Non-breaking spaces (left by the browser while typing) become
 * plain spaces.
 */
export const mapText = (raw: string, fn: (text: string) => string): string =>
  raw
    .replace(/&nbsp;|&#160;?/g, ' ')
    .split(/(<\/?[a-z][^>]*>|&(?:[a-z][a-z0-9]*|#\d+|#x[0-9a-f]+);)/i)
    .map((part, index) => (index % 2 || !part ? part : fn(part)))
    .join('')

/** formatting added by a tag, on top of the one it is inside of */
const formatting = (element: Element): Partial<TextASTTag> => {
  switch (element.tagName) {
    case 'b':
    case 'strong':
      return { bold: true }
    case 'i':
    case 'em': {
      const { className } = element.properties

      // the bold of the app (e.g. substitutions) is an <i class="font-bold">
      return Array.isArray(className) && className.includes('font-bold')
        ? { bold: true }
        : { italic: true }
    }
    case 'u':
      return { underline: true }
    case 'a': {
      const { href } = element.properties

      return { link: true, ...(typeof href === 'string' ? { href } : {}) }
    }
  }

  return {}
}

export const parse = (row: string) => {
  const nodes: TextAST[] = []

  const walk = (children: RootContent[], tags: TextASTTag) => {
    children.forEach((node) => {
      if (node.type === 'element')
        walk(node.children, { ...tags, ...formatting(node) })

      if (node.type === 'text') nodes.push({ text: node.value, ...tags })
    })
  }

  walk(fromHtml(row, { fragment: true }).children, {
    bold: false,
    italic: false,
    underline: false,
    link: false,
  })

  return nodes
}

export * as ASTUtils from './utils'
