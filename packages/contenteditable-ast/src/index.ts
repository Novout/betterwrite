import { fromHtml } from 'hast-util-from-html'
import type { RootContent } from 'hast'
import {
  TextAST,
  TextASTElement,
  TextASTTag,
  TextASTTagArgument,
} from 'better-write-types'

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

export const parse = (row: string) => {
  const nodes: TextAST[] = []

  const _TAG_NAMES_: TextASTTag = {
    bold: false,
    italic: false,
    underline: false,
    link: false,
  }

  const htmlNodes = fromHtml(row, { fragment: true }).children

  const elementText = (element: TextASTElement) => {
    nodes.push({
      text: element.text,
      bold: _TAG_NAMES_.bold || false,
      italic: _TAG_NAMES_.italic || false,
      underline: _TAG_NAMES_.underline || false,
      link: _TAG_NAMES_.link || false,
    })
  }

  const wrapTag = (tag: TextASTTagArgument, value: boolean) => {
    switch (tag) {
      case 'b':
        _TAG_NAMES_.bold = value
        break
      case 'i':
        _TAG_NAMES_.italic = value
        break
      case 'u':
        _TAG_NAMES_.underline = value
        break
      case 'a':
        _TAG_NAMES_.link = value
        break
    }
  }

  const textAST = (children: RootContent[], prevTag: TextASTTagArgument) => {
    children.forEach((node: RootContent) => {
      if (node.type === 'element') {
        wrapTag(node.tagName as TextASTTagArgument, true)

        if (node.children)
          textAST(node.children, node.tagName as TextASTTagArgument)
      }

      if (node.type === 'text') {
        elementText({
          text: node.value,
        })
      }
    })

    wrapTag(prevTag, false)
  }

  textAST(htmlNodes, 'root')

  return nodes
}

export * as ASTUtils from './utils'
