import { get } from 'better-write-google-fonts-api'
import { PluginTypes } from 'better-write-types'

/** font of the documents when the Google Fonts are not available */
const STANDARD = 'Roboto'

/**
 * Fonts of the document. Google Fonts depend on the network and on the API key,
 * so any font that can't be used is replaced by the Roboto shipped with
 * pdfmake: a missing font never blocks the export.
 */
export const createFonts = (
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
  pdfmake: any,
) => {
  const online = hooks.vueuse.core.useOnline()
  let google = true

  const isLoaded = () => Object.keys(stores.PDF.normalize ?? {}).length !== 0

  const isAvailable = (font: string) =>
    google && online.value && !!stores.PDF.normalize[font]?.normal

  const resolve = (font: string) => (isAvailable(font) ? font : STANDARD)

  const load = async () => {
    // don't force google fonts request
    if (isLoaded()) return

    try {
      const { normalize, names } = await get({
        key: hooks.env.googleFontsKey(),
        maxFonts: hooks.env.googleMaxFonts(),
        requiredFonts: ['Roboto', 'EB Garamond', 'Cormorant Garamond'],
        globalStyle: true,
      })

      stores.PDF.loadFonts({ names, normalize })
    } catch (err) {
      if (hooks.env.isDev()) console.warn(err)
    }
  }

  /**
   * Gives the `used` fonts to pdfmake. With `useGoogle: false` every text goes
   * with the standard font.
   */
  const register = async (used: string[], useGoogle = true) => {
    google = useGoogle

    const fonts: Record<string, any> = {}

    ;[...used, STANDARD].filter(isAvailable).forEach((font) => {
      fonts[font] = { ...stores.PDF.normalize[font] }
    })

    if (!fonts[STANDARD]) {
      // almost 1 MB, only loaded when needed
      const { default: vfs } = await import('pdfmake/build/vfs_fonts.js')

      pdfmake.addVirtualFileSystem(vfs)

      fonts[STANDARD] = {
        normal: 'Roboto-Regular.ttf',
        bold: 'Roboto-Medium.ttf',
        italics: 'Roboto-Italic.ttf',
        bolditalics: 'Roboto-MediumItalic.ttf',
      }
    }

    // replaces the previous ones: pdfmake downloads every registered font
    pdfmake.setFonts(fonts)

    if (online.value && used.some((font) => resolve(font) !== font))
      hooks.toast.info(hooks.i18n.t('editor.pdf.inserts.nowOnline'))
  }

  /** some font of the last `register` depends on the network */
  const isRemote = (used: string[]) => [...used, STANDARD].some(isAvailable)

  return { load, register, resolve, isRemote }
}
