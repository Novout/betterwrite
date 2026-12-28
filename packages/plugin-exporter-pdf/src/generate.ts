import { usePDF } from 'vue3-pdfmake'
import { saveAs } from 'file-saver'
import { On, getWatermark, Watermark } from 'better-write-plugin-core'
import {
  ColorSchema,
  ColorSchemaReturn,
  ContextState,
  Entity,
  PDFDocOptions,
  PluginTypes,
  ProjectStateTemplatesGenerator,
} from 'better-write-types'
import { computed } from 'vue-demi'
import { getPDFUtils } from 'better-write-plugin-theme'
import { getLines, parse } from 'better-write-contenteditable-ast'
import { HEXToCMYK } from 'better-write-color-converter'
import { getDocumentImage } from 'better-write-image-converter'
import { createFonts } from './fonts'

/** images used by the document, already in a format accepted by the PDF */
interface PDFAssets {
  cover: string | null
  main: string | null
  lineBreak: string | null
}

export const PluginPDFSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  let __LIST__: any = {
    arr: [],
    exists: false,
    indent: 0,
  }

  const pdfmake = usePDF()
  type DocumentDefinition = Parameters<typeof pdfmake.createPdf>[0]
  const fonts = createFonts(stores, hooks, pdfmake)

  let generating = false
  let brokenImages = 0

  const isTheme = computed(() => stores.PDF.styles.switcher.theme)

  const utils = () => {
    const getColor = (
      color: string,
      setter: ColorSchema,
    ): ColorSchemaReturn => {
      return setter === 'CMYK' ? HEXToCMYK(color, 'pdfmake') : color
    }

    const getEntityGenerator = (
      entity: Entity,
    ): ProjectStateTemplatesGenerator | undefined => {
      const [generator] = stores.PROJECT.templates.generators.filter(
        (g) => g.className === entity.external?.paragraph?.class,
      )

      return generator
    }

    /** custom style of the block, only when it is active and still exists */
    const getCustomStyle = (entity: Entity) =>
      entity.external?.paragraph?.active
        ? getEntityGenerator(entity)
        : undefined

    /** text as the writer sees it, without the HTML and with substitutions */
    const getPlainText = (raw: string) =>
      parse(hooks.substitution.purge(raw))
        .map(({ text }) => text)
        .join('')
        .trim()

    /** [width, height] of the page, in the chosen orientation */
    const getPageSize = (): [number, number] => {
      const [a, b] = hooks.defines.pdf().base().pageSizeFixes()[
        stores.PDF.styles.base.pageSize
      ]

      return transform().pageOrientation(
        stores.PDF.styles.base.pageOrientation,
      ) === 'landscape'
        ? [Math.max(a, b), Math.min(a, b)]
        : [Math.min(a, b), Math.max(a, b)]
    }

    return { getColor, getCustomStyle, getPlainText, getPageSize }
  }

  /**
   * The options are saved with the translated label, in the language of the
   * moment, so every language is searched for the original value.
   */
  const fromLabel = <T extends string>(
    label: string,
    options: readonly T[],
    getLabels: (configuration: any) => Record<string, string>,
  ): T | undefined => {
    for (const locale of hooks.i18n.availableLocales) {
      const { editor } = hooks.i18n.getLocaleMessage(locale)
      const labels = getLabels(editor.pdf.configuration)
      const option = options.find((key) => labels[key] === label)

      if (option) return option
    }

    return options.find((key) => key === label)
  }

  const transform = () => {
    const pageOrientation = (b: string) =>
      fromLabel(b, ['portrait', 'landscape'] as const, (c) => c.orientation)

    const footerStyle = (b: string) =>
      fromLabel(b, ['simple', 'counter'] as const, (c) => c.footer.style)

    const summaryStyle = (b: string) =>
      fromLabel(b, ['default'] as const, (c) => c.summary.style)

    const alignment = (b: string) =>
      fromLabel(
        b,
        ['default', 'left', 'center', 'right'] as const,
        (c) => c.alignment,
      )

    const entityAlignment = (b: string) =>
      fromLabel(
        b,
        ['justify', 'left', 'center', 'right'] as const,
        (c) => c.alignment,
      )

    return {
      pageOrientation,
      footerStyle,
      summaryStyle,
      alignment,
      entityAlignment,
    }
  }

  const getIndent = (entity: Entity): number =>
    utils().getCustomStyle(entity)?.indent ?? stores.PDF.styles.paragraph.indent

  const generate = (options: PDFDocOptions, assets: PDFAssets) => {
    const { theme } = getPDFUtils()

    const headingOne = (entity: Entity) => {
      return {
        text: utils().getPlainText(entity.raw),
        margin: [
          base().pageMargins[0],
          stores.PDF.styles.headingOne.margin.top,
          base().pageMargins[2],
          stores.PDF.styles.headingOne.margin.bottom,
        ],
        pageBreak:
          stores.PDF.styles.headingOne.breakPage &&
          !hooks.project.isBlankProject()
            ? 'before'
            : undefined,
        style: 'heading-one',
        tocItem:
          stores.PDF.styles.switcher.summary &&
          transform().summaryStyle(stores.PDF.styles.base.summary.type) ===
            'default',
      }
    }

    const headingTwo = (entity: Entity) => {
      return {
        text: utils().getPlainText(entity.raw),
        margin: [
          base().pageMargins[0],
          stores.PDF.styles.headingTwo.margin.top,
          base().pageMargins[2],
          stores.PDF.styles.headingTwo.margin.bottom,
        ],
        style: 'heading-two',
        tocItem:
          stores.PDF.styles.switcher.summary &&
          hooks.project.isBlankProject() &&
          transform().summaryStyle(stores.PDF.styles.base.summary.type) ===
            'default',
      }
    }

    const headingThree = (entity: Entity) => {
      return {
        text: utils().getPlainText(entity.raw),
        margin: [
          base().pageMargins[0],
          stores.PDF.styles.headingThree.margin.top,
          base().pageMargins[2],
          stores.PDF.styles.headingThree.margin.bottom,
        ],
        style: 'heading-three',
      }
    }

    const paragraph = (entity: Entity) => {
      const generator = utils().getCustomStyle(entity)

      const obj: Record<string, any> = generator
        ? {
            font: fonts.resolve(generator.font),
            fontSize: generator.fontSize,
            lineHeight: generator.lineHeight,
            alignment: transform().entityAlignment(generator.alignment),
            characterSpacing: generator.characterSpacing,
            color: utils().getColor(generator.color, options.color),
            // white is the default, and would cover the theme and the images
            ...(generator.background?.toUpperCase() !== '#FFFFFF'
              ? {
                  background: utils().getColor(
                    generator.background,
                    options.color,
                  ),
                }
              : {}),
            italics: generator.italics,
            bold: generator.bold,
          }
        : {}

      let indent = ''

      if (entity.type === 'paragraph') indent = '\t'.repeat(getIndent(entity))

      const getParagraphs = () => {
        const rows = getLines(hooks.substitution.purge(entity.raw))

        return rows.map((row: string) => {
          return {
            text: getParagraph(indent + (row ? row : ' ') + '\n'),
          }
        })
      }

      const getParagraph = (text: string) => {
        const arr: Array<any> = []

        const ast = parse(text)

        ast.forEach(({ text, italic, bold, underline }) => {
          const und = underline ? { decoration: 'underline' } : {}

          if (options.bionicReading ?? stores.ABSOLUTE.bionicReading) {
            text.split(/(\s+)/).forEach((chunk) => {
              if (/^\s+$/.test(chunk) || chunk === '') {
                arr.push({ text: chunk, italics: italic, bold, ...und })
              } else {
                const len = Math.ceil(chunk.length * 0.45)
                arr.push({
                  text: chunk.slice(0, len),
                  italics: italic,
                  bold: true,
                  ...und,
                })
                arr.push({
                  text: chunk.slice(len),
                  italics: italic,
                  bold,
                  ...und,
                })
              }
            })
          } else {
            arr.push({ text, italics: italic, bold, ...und })
          }
        })

        return arr
      }

      return {
        text: getParagraphs(),
        style: generator ? 'none' : 'paragraph',
        preserveLeadingSpaces: true,
        margin: [
          base().pageMargins[0],
          generator
            ? generator.margin.top
            : stores.PDF.styles.paragraph.margin.top,
          base().pageMargins[2],
          generator
            ? generator.margin.bottom
            : stores.PDF.styles.paragraph.margin.bottom,
        ],
        ...obj,
      }
    }

    const list = async (entity: Entity) => {
      const generator = utils().getCustomStyle(entity)
      const { style: _, preserveLeadingSpaces: __, ...p } = paragraph(entity)

      __LIST__.arr.push({
        ...p,
        style: generator ? 'none' : 'text',
        // the sides are in the list: in the item they would leave its marker
        // behind, at the edge of the page
        margin: [
          0,
          generator
            ? generator.margin.top
            : stores.PDF.styles.paragraph.margin.top,
          0,
          generator
            ? generator.margin.bottom
            : stores.PDF.styles.paragraph.margin.bottom,
        ],
      })

      __LIST__.exists = true
      __LIST__.indent = getIndent(entity)
    }

    const checkbox = async (entity: Entity) => {
      const generator = utils().getCustomStyle(entity)
      const { style: _, preserveLeadingSpaces: __, ...p } = paragraph(entity)

      const indent = getIndent(entity)

      return {
        table: {
          widths: [1, 'auto'],
          body: [
            [
              {
                border: [false, false, false, false],
                margin: [
                  base().pageMargins[0] + -4 + indent * 10,
                  generator
                    ? generator.margin.top
                    : stores.PDF.styles.paragraph.margin.top,
                  base().pageMargins[2],
                  generator
                    ? generator.margin.bottom
                    : stores.PDF.styles.paragraph.margin.bottom,
                ],
                image: entity.external?.checkbox?.select
                  ? 'checked'
                  : 'unchecked',
                width: 15,
              },
              {
                border: [false, false, false, false],
                ...p,
                style: generator ? 'none' : 'text',
                margin: [
                  p.margin[0] + 9 + indent * 10,
                  0,
                  base().pageMargins[2],
                  0,
                ],
              },
            ],
          ],
        },
      }
    }

    const pageBreak = () => {
      return {
        text: '',
        style: 'page-break',
        pageBreak: 'after',
      }
    }

    const lineBreak = (fixed: boolean = true) => {
      if (assets.lineBreak && fixed) {
        return {
          image: 'line-break',
          width: stores.PDF.styles.lineBreak.image.width,
          height: stores.PDF.styles.lineBreak.image.height,
          alignment: 'center',
          margin: [
            0,
            stores.PDF.styles.lineBreak.spacing,
            0,
            stores.PDF.styles.lineBreak.spacing,
          ],
        }
      }

      return {
        text: '',
        margin: [0, fixed ? stores.PDF.styles.lineBreak.spacing : 8],
        style: 'line-break',
      }
    }

    const image = async (entity: Entity) => {
      const { alignment, size } = entity.external?.image ?? {}
      const raw = await getDocumentImage(entity.raw, size)

      if (!raw) {
        // a drawing that was never started has nothing to show
        if (entity.raw && entity.raw !== hooks.env.emptyLine()) brokenImages++

        return
      }

      const [left, top, right, bottom] = base().pageMargins
      const [pageWidth, pageHeight] = utils().getPageSize()

      const margin = [left, 10, right, 10]
      const maxWidth = pageWidth - left - right
      // an image taller than the page would be cut
      const maxHeight = pageHeight - top - bottom - 20

      if (alignment === 'full')
        return { image: raw, width: maxWidth, maxHeight, margin }

      if (alignment === 'auto' || !size?.width || !size?.height)
        return { image: raw, maxWidth, maxHeight, margin }

      const scale = Math.min(1, maxWidth / size.width, maxHeight / size.height)

      return {
        image: raw,
        width: size.width * scale,
        height: size.height * scale,
        alignment,
        margin,
      }
    }

    const frontCover = (arr: Array<any>) => {
      if (!assets.cover) {
        const defColor = utils().getColor(
          isTheme.value ? theme.paragraph : stores.PDF.styles.paragraph.color,
          options.color,
        )

        let _title = {
          text: stores.PROJECT.nameRaw,
          fontSize: 42,
          font: fonts.resolve(stores.PDF.styles.headingOne.font),
          color: defColor,
          alignment: 'center',
          margin: [0, 50],
        }

        let _subject = {
          text: stores.PROJECT.subject,
          fontSize: 11,
          font: fonts.resolve(stores.PDF.styles.paragraph.font),
          margin: [base().pageMargins[0], 50, base().pageMargins[2], 0],
          color: defColor,
          alignment: 'center',
        }

        let _creator = {
          text: stores.PROJECT.creator,
          fontSize: 11,
          font: fonts.resolve(stores.PDF.styles.paragraph.font),
          margin: [base().pageMargins[0], 180, base().pageMargins[2], 0],
          color: defColor,
          alignment: 'left',
          pageBreak: 'after',
        }

        arr.push(_title)
        arr.push(_subject)
        arr.push(_creator)

        return
      }

      // the image itself is the background of the page, to not depend on margins
      arr.push({ text: ' ', pageBreak: 'after' })
    }

    const frontCoverNotExists = (arr: Array<any>) => {
      let _break = {
        text: ' ',
        pageBreak: 'before',
      }
      let _break2 = {
        text: ' ',
        pageBreak: 'before',
      }

      arr.push(_break)
      arr.push(_break2)
    }

    const note = (arr: Array<any>) => {
      const defColor = utils().getColor(
        isTheme.value ? theme.paragraph : stores.PDF.styles.paragraph.color,
        options.color,
      )

      if (stores.PDF.styles.base.note.text) {
        let _text = {
          text: stores.PDF.styles.base.note.text,
          fontSize: 14,
          font: fonts.resolve(stores.PDF.styles.paragraph.font),
          color: defColor,
          alignment: 'center',
          margin: [base().pageMargins[0], 50, base().pageMargins[2], 50],
        }

        arr.push(_text)
      }
    }

    const summary = (arr: Array<any>) => {
      if (stores.PDF.styles.switcher.summary) {
        let _break = {
          text: ' ',
          pageBreak: 'before',
        }
        let _break2 = {
          text: ' ',
          pageBreak: 'after',
        }

        let _raw = {
          toc: {
            title: {
              text: stores.PROJECT.nameRaw,
              font: fonts.resolve(stores.PDF.styles.base.summary.fontFamily),
              fontSize: 28,
            },
          },
          pageBreak: 'after',
          alignment: 'center',
          font: fonts.resolve(stores.PDF.styles.base.summary.fontFamily),
          style: 'summary-default',
        }

        arr.push(_break)
        arr.push(_break2)
        arr.push(_raw)
      }
    }

    const content = async (): Promise<Array<any>> => {
      const arr: Array<any> = []
      const pages: Array<ContextState> = options.chapters
        ? options.chapters.filter((c) => c.select).map((c) => c.page)
        : stores.PROJECT.chapters

      __LIST__ = { arr: [], exists: false, indent: 0 }

      if (hooks.project.isCreativeProject()) {
        stores.PDF.styles.switcher.cover
          ? frontCover(arr)
          : frontCoverNotExists(arr)
        note(arr)
        summary(arr)
      }

      const onGenerateList = (entity?: Entity) => {
        if (
          __LIST__.exists &&
          (entity?.type !== 'list' || getIndent(entity) !== __LIST__.indent)
        ) {
          arr.push({
            // same marker of the editor and of the other exports
            ul: __LIST__.arr,
            style: 'text',
            margin: [
              base().pageMargins[0] + __LIST__.indent * 10,
              0,
              base().pageMargins[2],
              0,
            ],
          })

          __LIST__.exists = false
          __LIST__.arr = []
        }
      }

      for (const page of pages) {
        for (const entity of page.entities) {
          let _raw: any

          onGenerateList(entity)

          if (
            (entity.raw === hooks.env.emptyLine() ||
              entity.raw === '' ||
              entity.raw === ' ') &&
            entity.type === 'paragraph'
          ) {
            arr.push(lineBreak(false))
          } else {
            switch (entity.type) {
              case 'paragraph':
                _raw = await paragraph(entity)
                break
              case 'heading-one':
                _raw = await headingOne(entity)
                break
              case 'heading-two':
                _raw = await headingTwo(entity)
                break
              case 'heading-three':
                _raw = await headingThree(entity)
                break
              case 'list':
                _raw = await list(entity)
                break
              case 'checkbox':
                _raw = await checkbox(entity)
                break
              case 'line-break':
                _raw = await lineBreak(true)
                break
              case 'page-break':
                _raw = await pageBreak()
                break
              case 'image':
              case 'drau':
                _raw = await image(entity)
                break
            }

            if (_raw) arr.push(_raw)
          }
        }
      }

      onGenerateList()

      return arr
    }

    const base = (): Record<string, any> => {
      return {
        pageSize: stores.PDF.styles.base.pageSize,
        pageOrientation: transform().pageOrientation(
          stores.PDF.styles.base.pageOrientation,
        ),
        pageMargins: [
          stores.PDF.styles.base.pageMargins.left,
          stores.PDF.styles.base.pageMargins.top,
          stores.PDF.styles.base.pageMargins.right,
          stores.PDF.styles.base.pageMargins.bottom,
        ],
      }
    }

    const styles = () => {
      const paragraph = () => {
        const defColor = utils().getColor(
          isTheme.value ? theme.paragraph : stores.PDF.styles.paragraph.color,
          options.color,
        )
        const defDecorationColor = utils().getColor(
          stores.PDF.styles.paragraph.decorationColor,
          options.color,
        )

        return {
          font: fonts.resolve(stores.PDF.styles.paragraph.font),
          fontSize: stores.PDF.styles.paragraph.fontSize,
          lineHeight: stores.PDF.styles.paragraph.lineHeight,
          alignment: transform().entityAlignment(
            stores.PDF.styles.paragraph.alignment,
          ),
          characterSpacing: stores.PDF.styles.paragraph.characterSpacing,
          color: defColor,
          decorationColor: defDecorationColor,
        }
      }

      const text = () => {
        return {
          font: fonts.resolve(stores.PDF.styles.paragraph.font),
          fontSize: stores.PDF.styles.paragraph.fontSize,
          color: utils().getColor(
            isTheme.value ? theme.paragraph : stores.PDF.styles.paragraph.color,
            options.color,
          ),
        }
      }

      const headingOne = () => {
        const defColor = utils().getColor(
          isTheme.value
            ? theme['heading-one']
            : stores.PDF.styles.headingOne.color,
          options.color,
        )
        const defDecorationColor = utils().getColor(
          stores.PDF.styles.headingOne.decorationColor,
          options.color,
        )

        return {
          font: fonts.resolve(stores.PDF.styles.headingOne.font),
          fontSize: stores.PDF.styles.headingOne.fontSize,
          lineHeight: stores.PDF.styles.headingOne.lineHeight,
          bold: stores.PDF.styles.headingOne.bold,
          italics: stores.PDF.styles.headingOne.italics,
          alignment: transform().entityAlignment(
            stores.PDF.styles.headingOne.alignment,
          ),
          characterSpacing: stores.PDF.styles.headingOne.characterSpacing,
          color: defColor,
          decorationColor: defDecorationColor,
        }
      }

      const headingTwo = () => {
        const defColor = utils().getColor(
          isTheme.value
            ? theme['heading-two']
            : stores.PDF.styles.headingTwo.color,
          options.color,
        )
        const defDecorationColor = utils().getColor(
          stores.PDF.styles.headingTwo.decorationColor,
          options.color,
        )

        return {
          font: fonts.resolve(stores.PDF.styles.headingTwo.font),
          fontSize: stores.PDF.styles.headingTwo.fontSize,
          lineHeight: stores.PDF.styles.headingTwo.lineHeight,
          bold: stores.PDF.styles.headingTwo.bold,
          italics: stores.PDF.styles.headingTwo.italics,
          alignment: transform().entityAlignment(
            stores.PDF.styles.headingTwo.alignment,
          ),
          characterSpacing: stores.PDF.styles.headingTwo.characterSpacing,
          color: defColor,
          decorationColor: defDecorationColor,
        }
      }

      const headingThree = () => {
        const defColor = utils().getColor(
          isTheme.value
            ? theme['heading-three']
            : stores.PDF.styles.headingThree.color,
          options.color,
        )
        const defDecorationColor = utils().getColor(
          stores.PDF.styles.headingThree.decorationColor,
          options.color,
        )

        return {
          font: fonts.resolve(stores.PDF.styles.headingThree.font),
          fontSize: stores.PDF.styles.headingThree.fontSize,
          lineHeight: stores.PDF.styles.headingThree.lineHeight,
          bold: stores.PDF.styles.headingThree.bold,
          italics: stores.PDF.styles.headingThree.italics,
          alignment: transform().entityAlignment(
            stores.PDF.styles.headingThree.alignment,
          ),
          characterSpacing: stores.PDF.styles.headingThree.characterSpacing,
          color: defColor,
          decorationColor: defDecorationColor,
        }
      }

      const summaryDefault = () => {
        const defColor = utils().getColor(
          isTheme.value ? theme.paragraph : stores.PDF.styles.paragraph.color,
          options.color,
        )

        return {
          font: fonts.resolve(stores.PDF.styles.base.summary.fontFamily),
          fontSize: stores.PDF.styles.base.summary.fontSize,
          margin: [base().pageMargins[0], 30, base().pageMargins[2], 30],
          color: defColor,
        }
      }

      const background = () => {
        const defColor = utils().getColor(
          isTheme.value ? theme.page : stores.PDF.styles.base.background.color,
          options.color,
        )

        return {
          type: 'rect',
          x: 0,
          y: 0,
          w: utils().getPageSize()[0],
          h: utils().getPageSize()[1],
          color: defColor,
        }
      }

      return {
        text,
        paragraph,
        headingOne,
        headingTwo,
        headingThree,
        summaryDefault,
        background,
      }
    }

    return { content, styles, base }
  }

  const doc = async (options: PDFDocOptions, assets: PDFAssets) => {
    const encrypt = () => {
      if (!stores.PDF.styles.switcher.encryption) return {}

      const { encryption, permissions } = stores.PROJECT.pdf

      return {
        // AES-128 and the detailed permissions (older versions are 40 bits)
        version: '1.7',
        userPassword: encryption.userPassword,
        ownerPassword: encryption.ownerPassword,
        permissions: { ...permissions },
      }
    }

    const page = () => {
      const gen = generate(options, assets)

      return {
        pageSize: gen.base().pageSize,
        pageOrientation: gen.base().pageOrientation,
        pageMargins: {
          left: 0,
          top: gen.base().pageMargins[1],
          right: 0,
          bottom: gen.base().pageMargins[3],
        },
      }
    }

    const info = () => {
      return {
        info: {
          title: stores.PROJECT.nameRaw,
          author: stores.PROJECT.creator,
          subject: stores.PROJECT.subject,
          producer: 'betterwrite.io',
          keywords: stores.PROJECT.keywords,
        },
      }
    }

    const images = () => {
      return {
        // by name, so an image used in every page is saved only once
        ...(assets.cover ? { cover: assets.cover } : {}),
        ...(assets.main ? { main: assets.main } : {}),
        ...(assets.lineBreak ? { 'line-break': assets.lineBreak } : {}),
        checked:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAQAAACROWYpAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAF+2lUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDAgNzkuMTYwNDUxLCAyMDE3LzA1LzA2LTAxOjA4OjIxICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6cGhvdG9zaG9wPSJodHRwOi8vbnMuYWRvYmUuY29tL3Bob3Rvc2hvcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RFdnQ9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZUV2ZW50IyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOCAoTWFjaW50b3NoKSIgeG1wOkNyZWF0ZURhdGU9IjIwMTktMTItMzBUMDE6Mzc6MjArMDE6MDAiIHhtcDpNb2RpZnlEYXRlPSIyMDE5LTEyLTMwVDAxOjM4OjI4KzAxOjAwIiB4bXA6TWV0YWRhdGFEYXRlPSIyMDE5LTEyLTMwVDAxOjM4OjI4KzAxOjAwIiBkYzpmb3JtYXQ9ImltYWdlL3BuZyIgcGhvdG9zaG9wOkNvbG9yTW9kZT0iMSIgcGhvdG9zaG9wOklDQ1Byb2ZpbGU9IkRvdCBHYWluIDIwJSIgeG1wTU06SW5zdGFuY2VJRD0ieG1wLmlpZDowNzVjYjZmMy1jNGIxLTRiZjctYWMyOS03YzUxMWY5MWJjYzQiIHhtcE1NOkRvY3VtZW50SUQ9ImFkb2JlOmRvY2lkOnBob3Rvc2hvcDo5ZTM1YTc3ZC0zNDM0LTI5NGQtYmEwOC1iY2I5MjYyMjBiOGIiIHhtcE1NOk9yaWdpbmFsRG9jdW1lbnRJRD0ieG1wLmRpZDowYzc2MDY3Ny0xNDcwLTRlZDUtOGU4ZS1kNTdjODJlZDk1Y2UiPiA8eG1wTU06SGlzdG9yeT4gPHJkZjpTZXE+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJjcmVhdGVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjBjNzYwNjc3LTE0NzAtNGVkNS04ZThlLWQ1N2M4MmVkOTVjZSIgc3RFdnQ6d2hlbj0iMjAxOS0xMi0zMFQwMTozNzoyMCswMTowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTggKE1hY2ludG9zaCkiLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjA3NWNiNmYzLWM0YjEtNGJmNy1hYzI5LTdjNTExZjkxYmNjNCIgc3RFdnQ6d2hlbj0iMjAxOS0xMi0zMFQwMTozODoyOCswMTowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTggKE1hY2ludG9zaCkiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPC9yZGY6U2VxPiA8L3htcE1NOkhpc3Rvcnk+IDwvcmRmOkRlc2NyaXB0aW9uPiA8L3JkZjpSREY+IDwveDp4bXBtZXRhPiA8P3hwYWNrZXQgZW5kPSJyIj8+jHsR7AAAAUNJREFUOMvN1T9Lw0AYx/EviLVFxFH8M3USgyAFoUsQ0UV8F6Ui4qCTbuJg34HgptBdUATrUoxiqYMgiOBoIcW9BVED+jgkntGm9i6CmN+Sg/vAcc89dwBd5Clzj6uZGg7LJAC62UFipEgKcmroaeZj/gpcIAhl5rE1M0cJQbiCOsIrs5h8WZ4R6j72yBrhcRo+dhE8bCOcoYng/hFOMxAXb/DAHTNxcCGo7JE5LqhjsW2KP6nDcGecCv1vRdC2eJQDLllooach2hbvIghvLJJgM0QHdeq8F0x/5ETRM4b0DonF7be+Pf+y4A4bZnETok4E/XG3xxR3WhasUWeLCg2OGYnXGP1MkPwnLRmJf3UN+RfgtBGe5MnHVQShxBQZzdgcIgjXsKSu/KZmXgKxBkmKsZ6bffoAelilQs3goauyTi+8A8mhgeQlxdNWAAAAAElFTkSuQmCC',
        unchecked:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAQAAACROWYpAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAF+2lUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDAgNzkuMTYwNDUxLCAyMDE3LzA1LzA2LTAxOjA4OjIxICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6cGhvdG9zaG9wPSJodHRwOi8vbnMuYWRvYmUuY29tL3Bob3Rvc2hvcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RFdnQ9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZUV2ZW50IyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOCAoTWFjaW50b3NoKSIgeG1wOkNyZWF0ZURhdGU9IjIwMTktMTItMzBUMDE6Mzc6MjArMDE6MDAiIHhtcDpNb2RpZnlEYXRlPSIyMDE5LTEyLTMwVDAxOjM4OjU3KzAxOjAwIiB4bXA6TWV0YWRhdGFEYXRlPSIyMDE5LTEyLTMwVDAxOjM4OjU3KzAxOjAwIiBkYzpmb3JtYXQ9ImltYWdlL3BuZyIgcGhvdG9zaG9wOkNvbG9yTW9kZT0iMSIgcGhvdG9zaG9wOklDQ1Byb2ZpbGU9IkRvdCBHYWluIDIwJSIgeG1wTU06SW5zdGFuY2VJRD0ieG1wLmlpZDpjMGUyMmJhZC1lY2VkLTQzZWUtYjIzZC1jNDZjOTNiM2UzNWMiIHhtcE1NOkRvY3VtZW50SUQ9ImFkb2JlOmRvY2lkOnBob3Rvc2hvcDo5M2FhOTEzYy1hZDVmLWZmNGEtOWE5Ny1kMmUwZjdmYzFlYmUiIHhtcE1NOk9yaWdpbmFsRG9jdW1lbnRJRD0ieG1wLmRpZDozYmY2ODFlMy1hMTRhLTQyODMtOGIxNi0zNjQ4M2E2YmZlNjYiPiA8eG1wTU06SGlzdG9yeT4gPHJkZjpTZXE+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJjcmVhdGVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjNiZjY4MWUzLWExNGEtNDI4My04YjE2LTM2NDgzYTZiZmU2NiIgc3RFdnQ6d2hlbj0iMjAxOS0xMi0zMFQwMTozNzoyMCswMTowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTggKE1hY2ludG9zaCkiLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOmMwZTIyYmFkLWVjZWQtNDNlZS1iMjNkLWM0NmM5M2IzZTM1YyIgc3RFdnQ6d2hlbj0iMjAxOS0xMi0zMFQwMTozODo1NyswMTowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTggKE1hY2ludG9zaCkiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPC9yZGY6U2VxPiA8L3htcE1NOkhpc3Rvcnk+IDwvcmRmOkRlc2NyaXB0aW9uPiA8L3JkZjpSREY+IDwveDp4bXBtZXRhPiA8P3hwYWNrZXQgZW5kPSJyIj8+6AB6cQAAAPxJREFUOMvF1b1Kw1AYBuAnFf8QL8WlIHQJIriIdyEu4qCTXop7dwenTgUHpYvgJVhob8AuakE+h9hapJqcFDXvFDgPIXlzvgNLjnQ9GlRM340TK7DsUtRI2zqH09txxUzWn3IrhK4DecXs6wjhnqHwZk/K1fIiDAs81krCW54KPBDG8iTcNBIGf4ND1MWTdmrgqIOL5TM0S8SRhmMu1dAo+2DZ57t9eWajtKrvN1GVnrMK9HewhbBy+nPPJbTsJwmymOn8P7fkfLzQGCoG4G4S3vZc4J4QOnY0KyZ3LYQHjqcjf1Qxrx/inDXtWsfNlU1YdeZOP+Gg67mwwTvIDqR1iAowgQAAAABJRU5ErkJggg==',
      }
    }

    const content = async () => {
      const gen = generate(options, assets)

      const data = await gen.content()

      return {
        content: data,
        styles: {
          'heading-three': gen.styles().headingThree(),
          'heading-two': gen.styles().headingTwo(),
          'heading-one': gen.styles().headingOne(),
          'summary-default': gen.styles().summaryDefault(),
          paragraph: gen.styles().paragraph(),
          text: gen.styles().text(),
        },
        images: images(),
      }
    }

    /** what pdfmake gives to footer, header and background */
    type PageSize = { width: number; height: number }

    const footer = () => {
      const text = (
        currentPage: number,
        pageCount: number,
        pageSize: PageSize,
      ) => {
        return currentPage >= stores.PDF.styles.base.footer.start
          ? transform().footerStyle(stores.PDF.styles.base.footer.textType) ===
            'simple'
            ? currentPage.toString()
            : `${currentPage.toString()}/${pageCount}`
          : ''
      }

      const alignment = (
        currentPage: number,
        pageCount: number,
        pageSize: PageSize,
      ): any => {
        if (
          transform().alignment(stores.PDF.styles.base.footer.alignment) ===
          'default'
        ) {
          return currentPage % 2 ? 'right' : 'left'
        }

        if (
          transform().alignment(stores.PDF.styles.base.footer.alignment) ===
          'center'
        ) {
          return 'center'
        }

        if (
          transform().alignment(stores.PDF.styles.base.footer.alignment) ===
          'left'
        ) {
          return 'left'
        }

        if (
          transform().alignment(stores.PDF.styles.base.footer.alignment) ===
          'right'
        ) {
          return 'right'
        }
      }

      return { alignment, text }
    }

    const header = () => {
      const text = (
        currentPage: number,
        pageCount: number,
        pageSize: PageSize,
      ) => {
        return currentPage >= stores.PDF.styles.base.header.start
          ? stores.PDF.styles.base.header.content
          : ''
      }

      const alignment = (
        currentPage: number,
        pageCount: number,
        pageSize: PageSize,
      ): any => {
        if (
          transform().alignment(stores.PDF.styles.base.header.alignment) ===
          'default'
        ) {
          return currentPage % 2 ? 'left' : 'right'
        }

        if (
          transform().alignment(stores.PDF.styles.base.header.alignment) ===
          'center'
        ) {
          return 'center'
        }

        if (
          transform().alignment(stores.PDF.styles.base.header.alignment) ===
          'left'
        ) {
          return 'left'
        }

        if (
          transform().alignment(stores.PDF.styles.base.header.alignment) ===
          'right'
        ) {
          return 'right'
        }
      }

      return { alignment, text }
    }

    // app logo + "betterwrite.io" centered behind the content of the last page.
    // `lastPage` is resolved by a layout-only pass (see `countPages`), since
    // pdfmake calls `background` while pages are still being created.
    let lastPage = 0

    const watermark = (
      mark: Watermark | null,
      currentPage: number,
      pageSize: PageSize,
    ) => {
      if (!mark || !lastPage || currentPage !== lastPage) return []

      const height = pageSize.height * 0.5
      const width = height * mark.ratio

      return [
        {
          image: mark.dataUrl,
          width,
          height,
          absolutePosition: {
            x: (pageSize.width - width) / 2,
            y: (pageSize.height - height) / 2,
          },
        },
      ]
    }

    // page background (cover image / main image / theme color)
    const pageBackground = (currentPage: number): any[] | undefined => {
      const [width, height] = utils().getPageSize()

      if (
        currentPage === 1 &&
        assets.cover &&
        stores.PDF.styles.switcher.cover &&
        hooks.project.isCreativeProject()
      )
        return [{ image: 'cover', width, height }]

      if (currentPage >= 3 && assets.main && stores.PDF.styles.switcher.main)
        return [{ image: 'main', width, height }]

      const isWhite =
        stores.PDF.styles.base.background.color.toUpperCase() === '#FFFFFF'

      return !isTheme.value && isWhite
        ? undefined
        : [{ canvas: [generate(options, assets).styles().background()] }]
    }

    const addons = (mark: Watermark | null) => {
      const { theme } = getPDFUtils()

      return {
        background: function (currentPage: number, pageSize: PageSize) {
          const base = pageBackground(currentPage)
          const logo = watermark(mark, currentPage, pageSize)

          if (logo.length === 0) return base

          return [...(base ?? []), ...logo]
        },
        footer: stores.PDF.styles.switcher.footer
          ? function (
              currentPage: number,
              pageCount: number,
              pageSize: PageSize,
            ) {
              const defColor = utils().getColor(
                isTheme.value
                  ? theme.paragraph
                  : stores.PDF.styles.paragraph.color,
                options.color,
              )

              return [
                {
                  text: footer().text(currentPage, pageCount, pageSize),
                  margin: [15, 0],
                  fontSize: stores.PDF.styles.base.footer.textSize,
                  font: fonts.resolve(stores.PDF.styles.base.footer.fontFamily),
                  alignment: footer().alignment(
                    currentPage,
                    pageCount,
                    pageSize,
                  ),
                  color: defColor,
                },
              ]
            }
          : undefined,
        header: stores.PDF.styles.switcher.header
          ? function (
              currentPage: number,
              pageCount: number,
              pageSize: PageSize,
            ) {
              const defColor = utils().getColor(
                isTheme.value
                  ? theme.paragraph
                  : stores.PDF.styles.paragraph.color,
                options.color,
              )

              return [
                {
                  text: header().text(currentPage, pageCount, pageSize),
                  margin: [15, 5, 15, 0],
                  fontSize: stores.PDF.styles.base.header.textSize,
                  font: fonts.resolve(stores.PDF.styles.base.header.fontFamily),
                  decoration: 'underline',
                  alignment: header().alignment(
                    currentPage,
                    pageCount,
                    pageSize,
                  ),
                  color: defColor,
                },
              ]
            }
          : undefined,
      }
    }

    const [getContent, mark] = await Promise.all([
      content(),
      stores.EDITOR.configuration.watermark !== false
        ? getWatermark()
        : Promise.resolve(null),
    ])

    lastPage = 0

    const definition = {
      ...encrypt(),
      ...page(),
      ...info(),
      ...getContent,
      ...addons(mark),
    }

    if (mark) lastPage = await countPages(definition)

    return definition
  }

  /**
   * Layout-only pass to find the total of pages: `getStream()` resolves right
   * after pdfmake lays out the document (nothing is written). pdfmake mutates
   * the definition while processing it, so the content is cloned.
   * Background doesn't affect the layout, so the count matches the real pass.
   */
  const countPages = async (definition: Record<string, any>) => {
    try {
      let total = 0

      await pdfmake
        .createPdf({
          ...definition,
          content: structuredClone(definition.content),
          background: undefined,
          footer: (_: number, pageCount: number) => {
            total = pageCount
            return undefined
          },
        })
        .getStream()

      return total
    } catch {
      // without the count the watermark is skipped, the export still works
      return 0
    }
  }

  const getUsedFonts = () => {
    const { base, paragraph, headingOne, headingTwo, headingThree } =
      stores.PDF.styles

    const used = new Set<string>([
      paragraph.font,
      headingOne.font,
      headingTwo.font,
      headingThree.font,
      base.header.fontFamily,
      base.footer.fontFamily,
      base.summary.fontFamily,
    ])

    stores.PROJECT.chapters.forEach((page: ContextState) => {
      page.entities.forEach((entity: Entity) => {
        const font = utils().getCustomStyle(entity)?.font

        if (font) used.add(font)
      })
    })

    return [...used]
  }

  const getAssets = async (): Promise<PDFAssets> => {
    const { base, lineBreak, switcher } = stores.PDF.styles

    const [cover, main, line] = await Promise.all([
      switcher.cover ? getDocumentImage(base.background.data) : null,
      switcher.main ? getDocumentImage(base.background.main) : null,
      lineBreak.image.active
        ? getDocumentImage(lineBreak.image.data, lineBreak.image)
        : null,
    ])

    return { cover, main, lineBreak: line }
  }

  const build = async (options: PDFDocOptions): Promise<Blob> => {
    const used = getUsedFonts()
    const assets = await getAssets()

    const render = async (): Promise<Blob> => {
      brokenImages = 0

      // the definition is built without pdfmake types (the plugin used to
      // return `any`). E.g. `pageMargins` goes as { left, top, right, bottom }:
      // pdfmake accepts it (it is its internal format), its types do not
      const definition = (await doc(
        options,
        assets,
      )) as unknown as DocumentDefinition

      return pdfmake.createPdf(definition).getBlob()
    }

    await fonts.register(used)

    try {
      return await render()
    } catch (err) {
      if (!fonts.isRemote(used)) throw err

      if (hooks.env.isDev()) console.warn(err)

      // a font may have failed to download: the standard one is local
      await fonts.register(used, false)

      try {
        const blob = await render()

        // only now it is known that the fonts were the problem
        hooks.toast.warning(hooks.i18n.t('editor.pdf.inserts.fontsFallback'))

        return blob
      } catch {
        // not a font problem: the first error is the real one
        throw err
      }
    }
  }

  const run = async (
    options: PDFDocOptions | undefined,
    message: string,
    output: (blob: Blob) => void,
  ) => {
    if (generating) return

    let success = false

    if (!hooks.env.isEmptyProject(stores.PROJECT.name)) {
      generating = true

      hooks.toast.info(hooks.i18n.t('toast.generics.load'))
      emitter.emit('plugin-progress-start')
      stores.ABSOLUTE.load = true

      try {
        // the text being typed (and its fonts) goes to the project first
        await hooks.storage.normalize()

        const loaded = await fonts.load(getUsedFonts())

        if (!loaded && fonts.isOnline())
          hooks.toast.info(hooks.i18n.t('editor.pdf.inserts.nowOnline'))

        output(await build(options ?? ({} as PDFDocOptions)))

        success = true

        hooks.toast.success(hooks.i18n.t(message))

        if (brokenImages)
          hooks.toast.warning(hooks.i18n.t('toast.generics.brokenImages'))
      } catch (err) {
        if (hooks.env.isDev()) console.error(err)

        hooks.toast.error(hooks.i18n.t('toast.pdf.error'))
      } finally {
        generating = false
        stores.ABSOLUTE.load = false

        emitter.emit('plugin-progress-end')
      }
    }

    // the windows waiting for the document are released even on a failure
    hooks.emitter.emit('pdf-preview-exists', success)
  }

  let previewURL = ''

  const preview = (blob: Blob) => {
    const iframe = document.createElement('iframe')

    if (previewURL) URL.revokeObjectURL(previewURL)

    // a blob has no size limit, unlike a data URL
    previewURL = URL.createObjectURL(blob)

    iframe.src = previewURL
    iframe.style.width = '400px'
    iframe.style.height = '500px'
    iframe.style.overflow = 'hidden'

    document.querySelector('#pdf-preview-div')?.replaceChildren(iframe)
  }

  On.externals().PluginPDFGenerate(emitter, [
    (options: PDFDocOptions) =>
      run(options, 'toast.pdf.create', (blob) => {
        saveAs(blob, hooks.project.utils().exportFullName('pdf'))
        emitter.emit('plugin-document-exported')
      }),
    () => {},
  ])

  On.externals().PluginPDFPreview(emitter, [
    (options: PDFDocOptions) => run(options, 'toast.pdf.preview', preview),
    () => {},
  ])

  On.externals().PluginPDFInit(emitter, [
    async () => {
      await fonts.load()
    },
    () => {},
  ])
}
