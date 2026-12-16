import { ProjectStateTemplatesGenerator } from 'better-write-types'

/**
 * The color of the text, the font and the background are left to the reader
 * (night mode, font chosen by who is reading...).
 */
const BASE = `body {
  text-align: justify;
  overflow-wrap: break-word;
}

h1, h2, h3 {
  line-height: 1.3;
  text-align: center;
  break-after: avoid;
  page-break-after: avoid;
}

h1 {
  margin: 2em 0 1.5em;
}

h2 {
  margin: 1.75em 0 1em;
}

h3 {
  margin: 1.5em 0 0.75em;
}

p {
  margin: 0;
  text-indent: 1.75em;
}

p:empty {
  display: none;
}

ul {
  margin: 0.5em 0;
  padding-left: 3em;
}

p.checkbox {
  padding-left: 3.25em;
  text-indent: -1.5em;
}

figure {
  margin: 1em 0;
  text-align: left;
  break-inside: avoid;
  page-break-inside: avoid;
}

figure.center {
  text-align: center;
}

figure.right {
  text-align: right;
}

img {
  max-width: 100%;
  max-height: 95vh;
  height: auto;
  object-fit: contain;
}

img.full {
  width: 100%;
}

.page-break {
  break-after: page;
  page-break-after: always;
}
`

const toEm = (px: number) => `${Number((px / 16).toFixed(3))}em`

/** custom style of the project, with `alignment` already as a CSS value */
export const customStyle = (
  selector: string,
  alignment: string,
  generator: ProjectStateTemplatesGenerator,
) => {
  const { margin, bold, italics, lineHeight, characterSpacing } = generator
  const color = generator.color?.match(/^#[0-9a-f]{6}/i)?.[0].toLowerCase()
  const background = generator.background
    ?.match(/^#[0-9a-f]{6}/i)?.[0]
    .toLowerCase()

  const rules = [
    `margin: ${toEm(margin.top)} 0 ${toEm(margin.bottom)}`,
    `text-align: ${alignment}`,
    bold && 'font-weight: bold',
    italics && 'font-style: italic',
    lineHeight && lineHeight !== 1 && `line-height: ${lineHeight * 1.2}`,
    characterSpacing && `letter-spacing: ${toEm(characterSpacing)}`,
    // the defaults would make the text disappear in the night mode
    color && color !== '#000000' && `color: ${color}`,
    background && background !== '#ffffff' && `background: ${background}`,
  ].filter(Boolean)

  return `
${selector} {
  ${rules.join(';\n  ')};
}

${selector} p {
  text-indent: ${toEm((generator.indent ?? 0) * 8)};
}
`
}

export const getStyles = (custom: string[]) => BASE + custom.join('')
