import { GoogleFont, GoogleFontsGetOption } from 'better-write-types'

export const setGlobal = (vfs: Record<any, any>) => {
  const _style = document.createElement('style')

  Object.entries(vfs).forEach(([key, content]: Array<any>) => {
    _style.appendChild(
      document.createTextNode(
        // quoted: names such as "Exo 2" are invalid otherwise
        `@font-face { font-family: "${key}"; src: url("${content.normal}"); }\n`,
      ),
    )
  })

  document.head.appendChild(_style)
}

const secure = (url?: string) => url?.replace(/^http:\/\//i, 'https://')

const normalizeFont = ({ files }: GoogleFont) => {
  const normal = secure(files['regular'])
  const bold = secure(files['700']) ?? normal

  return {
    normal,
    italics: secure(files['italic']) ?? normal,
    bold,
    bolditalics: secure(files['700italic']) ?? bold,
  }
}

/** Rejects when the API doesn't answer with a font list (network, key...). */
export const get = async (
  options: GoogleFontsGetOption,
): Promise<{ normalize: Record<string, any>; names: string[] }> => {
  const response = await fetch(
    `https://www.googleapis.com/webfonts/v1/webfonts?key=${options.key}&sort=popularity`,
  )

  if (!response.ok) throw new Error(`Google Fonts: HTTP ${response.status}`)

  const data = await response.json()

  if (!Array.isArray(data.items)) throw new Error('Google Fonts: empty list')

  // some families don't have the regular style and can't be used as a font
  const items = (data.items as GoogleFont[]).filter(
    ({ files }) => files['regular'],
  )

  const normalize: Record<string, any> = {}

  // the required ones always enter, regardless of their popularity
  items
    .filter(
      ({ family }, index) =>
        index < options.maxFonts || options.requiredFonts.includes(family),
    )
    .forEach((item) => (normalize[item.family] = normalizeFont(item)))

  if (options.globalStyle) setGlobal(normalize)

  return { normalize, names: Object.keys(normalize).sort() }
}
