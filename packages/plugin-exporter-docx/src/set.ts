import * as docx from 'docx'
import { saveAs } from 'file-saver'
import {
  ContextState,
  DOCXDocOptions,
  DOCXStateStylesHeading,
  Entity,
  PluginTypes,
  ProjectStateTemplatesGenerator,
} from 'better-write-types'
import { On, getWatermark, Watermark } from 'better-write-plugin-core'
import { getLines, parse } from 'better-write-contenteditable-ast'
import { getDocumentImage, getImageSize } from 'better-write-image-converter'

/** area of the page inside the margins (A4 with 1in on each side), in pixels */
const PAGE = { width: 602, height: 930 }

// the styles are in pixels: 1px = 0.75pt = 1.5 half-points = 15 twips. Word
// only accepts whole numbers.
const toHalfPoints = (px: number) => Math.round(px * 1.5)
const toTwips = (px: number) => Math.round(px * 15)

const toColor = (color?: string) =>
  color?.match(/^#?([0-9a-f]{6})/i)?.[1]?.toUpperCase()

export const PluginDocxSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  const { isLoading } = hooks.vueuse.integration.progress

  let generating = false

  const isEmpty = (raw: string) =>
    !raw || !raw.trim() || raw === hooks.env.emptyLine()

  /** custom style of the block, only when it is active and still exists */
  const getCustomStyle = (
    entity: Entity,
  ): ProjectStateTemplatesGenerator | undefined =>
    entity.external?.paragraph?.active
      ? stores.PROJECT.templates.generators.find(
          (g) => g.className === entity.external?.paragraph?.class,
        )
      : undefined

  const getAlignment = (label: string) =>
    hooks.transformer
      .docx()
      .entityAlignment(
        label,
        'setter',
      ) as (typeof docx.AlignmentType)[keyof typeof docx.AlignmentType]

  const styles = (): docx.IStylesOptions => {
    const heading = (style: DOCXStateStylesHeading) => ({
      run: {
        size: toHalfPoints(style.size),
        bold: style.bold,
        italics: style.italics,
        color: toColor(style.color),
      },
      paragraph: {
        alignment: getAlignment(style.alignment),
        // a title never stays alone at the end of a page
        keepNext: true,
        spacing: {
          before: toTwips(style.margin.top),
          after: toTwips(style.margin.bottom),
        },
      },
    })

    const { headingOne, headingTwo, headingThree } = stores.DOCX.styles

    return {
      default: {
        heading1: heading(headingOne),
        heading2: heading(headingTwo),
        heading3: heading(headingThree),
      },
    }
  }

  /** style of the text and of the paragraph of a block */
  const getBlockStyle = (entity: Entity) => {
    const custom = getCustomStyle(entity)
    const base = stores.DOCX.styles.paragraph
    const { margin, alignment, indent, bold, italics, color } = custom ?? base

    const background = toColor(custom?.background)

    const run: docx.IRunOptions = {
      bold,
      italics,
      color: toColor(color),
      size: toHalfPoints(custom ? custom.fontSize : base.size),
      ...(custom?.font ? { font: custom.font } : {}),
      ...(custom?.characterSpacing
        ? { characterSpacing: toTwips(custom.characterSpacing) }
        : {}),
      // white is the default and would cover the watermark
      ...(background && background !== 'FFFFFF'
        ? {
            shading: {
              type: docx.ShadingType.CLEAR,
              color: 'auto',
              fill: background,
            },
          }
        : {}),
    }

    const spacing = {
      before: toTwips(margin.top),
      after: toTwips(margin.bottom),
      ...(custom?.lineHeight && custom.lineHeight !== 1
        ? {
            line: Math.round(custom.lineHeight * 240),
            lineRule: docx.LineRuleType.AUTO,
          }
        : {}),
    }

    return {
      run,
      spacing,
      alignment: getAlignment(alignment),
      firstLine: Math.round((indent ?? 0) * 125),
    }
  }

  const getRuns = (
    row: string,
    style: docx.IRunOptions,
    bionicReading: boolean,
  ): docx.TextRun[] =>
    parse(row).flatMap((node) => {
      const base: docx.IRunOptions = {
        ...style,
        bold: node.bold || style.bold,
        italics: node.italic || style.italics,
        ...(node.underline
          ? { underline: { type: docx.UnderlineType.SINGLE } }
          : {}),
      }

      if (!bionicReading) return new docx.TextRun({ ...base, text: node.text })

      return node.text
        .split(/(\s+)/)
        .filter(Boolean)
        .flatMap((chunk) => {
          if (/^\s+$/.test(chunk))
            return new docx.TextRun({ ...base, text: chunk })

          const middle = Math.ceil(chunk.length * 0.45)

          return [
            new docx.TextRun({
              ...base,
              text: chunk.slice(0, middle),
              bold: true,
            }),
            new docx.TextRun({ ...base, text: chunk.slice(middle) }),
          ]
        })
    })

  const create = (bionicReading: boolean) => {
    const paragraphs: docx.Paragraph[] = []

    let brokenImages = 0
    // the break goes in the next block, otherwise the new page would start with
    // an empty line
    let breakPage = false

    const add = (options: docx.IParagraphOptions) => {
      paragraphs.push(
        new docx.Paragraph({
          ...options,
          pageBreakBefore: breakPage || options.pageBreakBefore,
        }),
      )

      breakPage = false
    }

    const addPageBreak = () => {
      if (breakPage) add({})

      breakPage = true
    }

    const addEmptyLine = () => add({ spacing: { before: 80, after: 80 } })

    const addHeading = (
      { raw }: Entity,
      heading: (typeof docx.HeadingLevel)[keyof typeof docx.HeadingLevel],
    ) =>
      add({
        heading,
        text: parse(hooks.substitution.purge(raw))
          .map(({ text }) => text)
          .join('')
          .trim(),
        pageBreakBefore:
          heading === docx.HeadingLevel.HEADING_1 &&
          paragraphs.length !== 0 &&
          !hooks.project.isBlankProject(),
      })

    const addText = (entity: Entity) => {
      const isParagraph = entity.type === 'paragraph'

      if (isParagraph && isEmpty(entity.raw)) return addEmptyLine()

      const { run, spacing, alignment, firstLine } = getBlockStyle(entity)
      const rows = getLines(hooks.substitution.purge(entity.raw)).map((row) =>
        getRuns(row, run, bionicReading),
      )

      if (isParagraph) {
        // only one block for the writer: the margins are around all the lines
        rows.forEach((children, index) =>
          add({
            children,
            alignment,
            indent: { firstLine },
            spacing: {
              ...spacing,
              before: index === 0 ? spacing.before : 0,
              after: index === rows.length - 1 ? spacing.after : 0,
            },
          }),
        )

        return
      }

      const children: docx.ParagraphChild[] = rows.flatMap((runs, index) =>
        index === 0 ? runs : [new docx.TextRun({ break: 1 }), ...runs],
      )

      if (entity.type === 'list') {
        // the indentation is the one of the bullet
        add({ children, alignment, spacing, bullet: { level: 0 } })

        return
      }

      const font = 'Segoe UI Symbol'

      add({
        children: [
          new docx.CheckBox({
            checked: !!entity.external?.checkbox?.select,
            checkedState: { value: '2611', font },
            uncheckedState: { value: '2610', font },
          }),
          new docx.TextRun({ ...run, text: ' ' }),
          ...children,
        ],
        alignment,
        spacing,
        indent: { left: firstLine },
      })
    }

    const addImage = async (entity: Entity) => {
      const { alignment, size, name } = entity.external?.image ?? {}
      const raw = await getDocumentImage(entity.raw, size)

      if (!raw) {
        // a drawing that was never started has nothing to show
        if (!isEmpty(entity.raw)) brokenImages++

        return
      }

      const isCustomSize =
        alignment !== 'full' &&
        alignment !== 'auto' &&
        !!size?.width &&
        !!size?.height

      let { width, height } = PAGE

      try {
        ;({ width, height } = isCustomSize ? size : await getImageSize(raw))
      } catch {
        brokenImages++

        return
      }

      const scale = Math.min(
        alignment === 'full' ? Infinity : 1,
        PAGE.width / width,
        PAGE.height / height,
      )

      const [, data] = raw.split(',')

      add({
        alignment:
          alignment === 'center' || alignment === 'right'
            ? alignment
            : docx.AlignmentType.LEFT,
        spacing: { before: 150, after: 150 },
        children: [
          new docx.ImageRun({
            type: data.startsWith('iVBOR') ? 'png' : 'jpg',
            data: Uint8Array.from(atob(data), (c) => c.charCodeAt(0)),
            transformation: {
              width: Math.round(width * scale),
              height: Math.round(height * scale),
            },
            ...(name
              ? { altText: { name, title: name, description: name } }
              : {}),
          }),
        ],
      })
    }

    const addContent = async () => {
      const { HeadingLevel } = docx

      for (const { entities } of stores.PROJECT.chapters as ContextState[]) {
        for (const entity of entities) {
          switch (entity.type) {
            case 'paragraph':
            case 'list':
            case 'checkbox':
              addText(entity)
              break
            case 'heading-one':
              addHeading(entity, HeadingLevel.HEADING_1)
              break
            case 'heading-two':
              addHeading(entity, HeadingLevel.HEADING_2)
              break
            case 'heading-three':
              addHeading(entity, HeadingLevel.HEADING_3)
              break
            case 'image':
            case 'drau':
              await addImage(entity)
              break
            case 'page-break':
              addPageBreak()
              break
            case 'line-break':
              addEmptyLine()
              break
          }
        }
      }
    }

    const addAnnotation = (raw = '') => {
      const { paragraph } = stores.DOCX.styles

      add({
        alignment: getAlignment(paragraph.alignment),
        children: [
          new docx.TextRun({
            text: raw,
            size: toHalfPoints(paragraph.size),
            color: toColor(paragraph.color),
          }),
        ],
      })
    }

    const addCredits = () => {
      addPageBreak()
      // plain text: as a title, it would enter in the index of the book
      add({
        alignment: docx.AlignmentType.CENTER,
        children: [
          new docx.TextRun({
            text: `${hooks.i18n.t('editor.pdf.note.bw')} betterwrite.io`,
            bold: true,
            size: 24,
          }),
        ],
      })
    }

    const flow = async () => {
      for (const { type, raw } of stores.DOCX.flow) {
        switch (type) {
          case 'annotation':
            addAnnotation(raw)
            break
          case 'content':
            await addContent()
            break
          case 'break-page':
            addPageBreak()
            break
          case 'bw':
            addCredits()
            break
        }
      }

      if (breakPage) add({})

      return { paragraphs, brokenImages }
    }

    return { flow }
  }

  // App logo + "betterwrite.io" behind the text, centered on the LAST page.
  // Word paginates the document itself, so the image is anchored to a
  // paragraph appended at the very end: a floating image positioned
  // relative to the page is drawn on the page of its anchor.
  const watermark = (mark: Watermark | null): docx.Paragraph[] => {
    if (!mark) return []

    // A4 height ≈ 11.69in; logo takes half of it (pixels @96dpi)
    const height = Math.round(11.69 * 96 * 0.5)
    const width = Math.round(height * mark.ratio)

    return [
      new docx.Paragraph({
        spacing: { before: 0, after: 0 },
        children: [
          new docx.ImageRun({
            type: 'png',
            data: mark.data,
            transformation: { width, height },
            floating: {
              horizontalPosition: {
                relative: docx.HorizontalPositionRelativeFrom.PAGE,
                align: docx.HorizontalPositionAlign.CENTER,
              },
              verticalPosition: {
                relative: docx.VerticalPositionRelativeFrom.PAGE,
                align: docx.VerticalPositionAlign.CENTER,
              },
              behindDocument: true,
              allowOverlap: true,
            },
          }),
        ],
      }),
    ]
  }

  const footer = () =>
    new docx.Footer({
      children: [
        new docx.Paragraph({
          alignment: docx.AlignmentType.CENTER,
          children: [new docx.TextRun({ children: [docx.PageNumber.CURRENT] })],
        }),
      ],
    })

  const doc = async (options?: DOCXDocOptions) => {
    const { paragraphs, brokenImages } = await create(
      options?.bionicReading ?? !!stores.ABSOLUTE.bionicReading,
    ).flow()

    const mark =
      stores.EDITOR.configuration.watermark !== false
        ? await getWatermark()
        : null

    const file = new docx.Document({
      creator: stores.PROJECT.creator,
      title: stores.PROJECT.nameRaw,
      description: stores.PROJECT.subject,
      subject: stores.PROJECT.subject,
      keywords: stores.PROJECT.keywords,
      styles: styles(),
      sections: [
        {
          properties: {
            page: {
              pageNumbers: {
                start: 1,
                formatType: docx.NumberFormat.DECIMAL,
              },
            },
            type: docx.SectionType.NEXT_PAGE,
          },
          children: [...paragraphs, ...watermark(mark)],
          footers: { default: footer() },
        },
      ],
    })

    return { file, brokenImages }
  }

  const download = async (options?: DOCXDocOptions) => {
    if (generating) return

    generating = true
    isLoading.value = true

    hooks.toast.info(hooks.i18n.t('toast.generics.load'))

    try {
      // the text being typed is only in the editor until now: it has to be in
      // the project before the document is built
      await hooks.storage.normalize()

      const { file, brokenImages } = await doc(options)

      saveAs(
        await docx.Packer.toBlob(file),
        hooks.project.utils().exportFullName('docx'),
      )

      hooks.toast.success(hooks.i18n.t('toast.project.docx.generate'))
      emitter.emit('plugin-document-exported')

      if (brokenImages)
        hooks.toast.warning(hooks.i18n.t('toast.generics.brokenImages'))
    } catch (err) {
      if (hooks.env.isDev()) console.error(err)

      hooks.toast.error(hooks.i18n.t('toast.generics.error'))
    } finally {
      generating = false
      isLoading.value = false
    }
  }

  On.externals().PluginDocxGenerate(emitter, [
    (options?: DOCXDocOptions) => download(options),
    () => {},
  ])
}
