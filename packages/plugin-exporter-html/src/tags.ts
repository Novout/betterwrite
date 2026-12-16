import { Entity } from 'better-write-types'
import { escapeAttribute, escapeText } from './inline'

export const STYLES = () => `
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      body {
        background: #fff;
        color: #1f2937;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: 1.125rem;
        line-height: 1.7;
        -webkit-font-smoothing: antialiased;
      }

      main {
        max-width: 48rem;
        margin: 0 auto;
        padding: 4rem 1.5rem;
        overflow-wrap: break-word;
      }

      section + section {
        margin-top: 6rem;
      }

      h1, h2, h3 {
        line-height: 1.3;
        text-align: center;
      }

      h1 {
        margin: 2rem 0;
        font-size: 2rem;
      }

      h2 {
        margin: 3rem 0 1.5rem;
        font-size: 1.5rem;
      }

      h3 {
        margin: 2rem 0 1rem;
        font-size: 1.25rem;
      }

      p {
        text-align: justify;
        text-indent: 1.75rem;
      }

      ul {
        margin: 0.5rem 0;
        padding-left: 3.25rem;
      }

      a {
        color: inherit;
      }

      figure {
        margin: 1.5rem 0;
      }

      img {
        display: inline-block;
        max-width: 100%;
        height: auto;
        vertical-align: middle;
      }

      .full {
        width: 100%;
      }

      .left {
        text-align: left;
      }

      .center {
        text-align: center;
      }

      .right {
        text-align: right;
      }

      .checkbox {
        display: flex;
        align-items: baseline;
        gap: 0.5rem;
        padding-left: 1.75rem;
      }

      .line-break {
        height: 1.7em;
      }

      .page-break {
        margin: 4rem 0;
        border: 0;
        border-top: 1px solid #d1d5db;
      }

      @media print {
        main {
          max-width: none;
          padding: 0;
        }

        section + section {
          margin-top: 0;
          break-before: page;
        }

        h1, h2, h3 {
          break-after: avoid;
        }

        figure {
          break-inside: avoid;
        }

        .page-break {
          margin: 0;
          border: 0;
          break-after: page;
        }
      }
    `

export interface HtmlDocument {
  lang: string
  title: string
  author?: string
  description?: string
  keywords?: string
}

const META = (name: string, content?: string) =>
  content?.trim()
    ? `\n    <meta name="${name}" content="${escapeAttribute(content)}">`
    : ''

export const HTML = (content: string, doc: HtmlDocument) => `<!DOCTYPE html>
<html lang="${escapeAttribute(doc.lang)}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeText(doc.title)}</title>${META('author', doc.author)}${META('description', doc.description)}${META('keywords', doc.keywords)}
    <style>${STYLES()}</style>
  </head>
  <body>
    <main>
${content}
    </main>
  </body>
</html>
`

export const CHAPTER = (content: string) => `<section>\n${content}\n</section>`

export const PARAGRAPH = (text: string) => `<p>${text}</p>`

export const HEADING = (level: 1 | 2 | 3, text: string) =>
  `<h${level}>${text}</h${level}>`

export const PAGE_BREAK = () => `<hr class="page-break">`

export const LINE_BREAK = () => `<div class="line-break"></div>`

export const IMAGE = ({ raw, external }: Entity) => {
  const image = external?.image
  const alignment = image?.alignment ?? 'full'
  const full = alignment === 'full'
  const name = image?.name.startsWith('__') ? '' : (image?.name ?? '')

  const position = ['left', 'center', 'right'].includes(alignment)
    ? ` class="${alignment}"`
    : ''
  const size =
    !full && image?.size.width ? ` width="${Number(image.size.width)}"` : ''

  return `<figure${position}><img src="${escapeAttribute(raw)}" alt="${escapeAttribute(name)}"${full ? ' class="full"' : size}></figure>`
}

// as an image (not inline SVG): nothing inside the drawing can run
export const DRAU = (svg: string) =>
  `<figure><img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}" alt="" class="full"></figure>`

export const LIST_ITEM = (text: string) => `<li>${text}</li>`

export const LIST = (items: string[]) => `<ul>\n${items.join('\n')}\n</ul>`

export const CHECKBOX = (text: string, checked: boolean) =>
  `<div class="checkbox"><input type="checkbox" disabled${checked ? ' checked' : ''}><span>${text}</span></div>`
