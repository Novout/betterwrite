import {
  ContextState,
  Entity,
  EPUBDocOptions,
  PluginTypes,
} from 'better-write-types'
import { On } from 'better-write-plugin-core'
import { getDocumentImage } from 'better-write-image-converter'
import { Epub, ready, type EpubImageBrowser } from 'epub-gen3/browser'
import { saveAs } from 'file-saver'
import { epubChapter, isImage } from './content'
import { customStyle, getStyles } from './styles'
import { escapeText } from './xml'

/** the library creates the folder `images` */
const toImage = (id: string, url: string, cover = false) => {
  const data = url.slice(url.indexOf(',') + 1)

  return {
    id,
    path: `${id}.${data.startsWith('iVBOR') ? 'png' : 'jpg'}`,
    data,
    cover,
  }
}

export const PluginEpubSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  const { isLoading } = hooks.vueuse.integration.progress

  let generating = false

  const getCustomIndex = ({ external }: Entity) =>
    external?.paragraph?.active
      ? stores.PROJECT.templates.generators.findIndex(
          ({ className }) => className === external.paragraph?.class,
        )
      : -1

  const getCSS = () =>
    getStyles(
      stores.PROJECT.templates.generators.map((generator, index) => {
        const alignment = hooks.transformer
          .docx()
          .entityAlignment(generator.alignment, 'setter')

        return customStyle(
          `.style-${index + 1}`,
          alignment === 'both' ? 'justify' : alignment,
          generator,
        )
      }),
    )

  const create = async (bionicReading: boolean) => {
    const chapters: ContextState[] = stores.PROJECT.chapters
    const images: EpubImageBrowser[] = []
    const paths = new Map<Entity, string>()

    let brokenImages = 0

    const { base, switcher } = stores.PDF.styles
    const cover = switcher.cover
      ? await getDocumentImage(base.background.data)
      : null

    if (cover) images.push(toImage('cover-image', cover, true))

    for (const { entities } of chapters) {
      for (const entity of entities) {
        if (!isImage(entity)) continue

        const url = await getDocumentImage(
          entity.raw,
          entity.external?.image?.size,
        )

        if (!url) {
          // a drawing that was never started has nothing to show
          if (entity.raw && !hooks.entity.utils().isFixedRaw(entity.raw))
            brokenImages++

          continue
        }

        const image = toImage(`image-${paths.size + 1}`, url)

        images.push(image)
        paths.set(entity, `images/${image.path}`)
      }
    }

    const contents = chapters.map((chapter, index) => {
      const { title, html } = epubChapter(chapter, {
        purge: hooks.substitution.purge,
        isFixedRaw: hooks.entity.utils().isFixedRaw,
        getClass: (entity) => {
          const custom = getCustomIndex(entity)

          return custom === -1 ? undefined : `style-${custom + 1}`
        },
        getImage: (entity) => paths.get(entity),
        bionicReading,
      })

      return [
        // the name of the file comes from the title: the comment, invisible in
        // the book, keeps it unique when two chapters have the same title
        `<!--chapter ${index + 1}-->${title || index + 1}`,
        // the library puts each text inside a <p>, and the blocks can't be
        // there. The empty ones that are left are hidden by the styles
        ...(html ? [`</p>\n${html}\n<p>`] : []),
      ]
    })

    await ready

    // an empty value is invalid in these fields
    const { nameRaw, creator, producer, subject } = stores.PROJECT
    const title = escapeText(nameRaw)

    const epub = new Epub(
      {
        title,
        author: escapeText(creator) || 'Better Write',
        description: escapeText(subject) || title,
        publisher: escapeText(producer) || 'betterwrite.io',
        tocTitle: hooks.i18n.t('editor.pdf.base.summary.title'),
        lang:
          ({ en: 'en', fr: 'fr', de: 'de' } as Record<string, string>)[
            hooks.i18n.locale.value
          ] ?? 'pt-BR',
        fonts: [],
        css: getCSS(),
        version: 3,
      },
      contents,
    )

    if (images.length) epub.setImages(images)

    return { bytes: epub.archive(), brokenImages }
  }

  const download = async (options?: EPUBDocOptions) => {
    if (generating || hooks.env.isEmptyProject(stores.PROJECT.name)) return

    generating = true
    isLoading.value = true

    hooks.toast.info(hooks.i18n.t('toast.generics.load'))

    try {
      // the text being typed is only in the editor until now
      await hooks.storage.normalize()

      const { bytes, brokenImages } = await create(
        options?.bionicReading ?? !!stores.ABSOLUTE.bionicReading,
      )

      saveAs(
        new Blob([bytes as BlobPart], { type: 'application/epub+zip' }),
        hooks.project.utils().exportFullName('epub'),
      )

      hooks.toast.success(hooks.i18n.t('toast.project.epub.generate'))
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

  On.externals().PluginEpubGenerate(emitter, [
    (options?: EPUBDocOptions) => download(options),
    () => {},
  ])
}
