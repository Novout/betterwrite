import {
  ContextState,
  Entity,
  EPUBDocOptions,
  PluginTypes,
} from 'better-write-types'
import { On } from 'better-write-plugin-core'
import { mapText } from 'better-write-contenteditable-ast'
import { escapeContent, escapeText } from './xml'
// @ts-ignore
import { Epub, ready } from 'epub-gen3/browser'

const bionicWord = (word: string): string => {
  const len = Math.ceil(word.length * 0.45)
  return `<b>${word.slice(0, len)}</b>${word.slice(len)}`
}

const bionicHtml = (text: string): string => {
  // only the text: tags and their attributes stay as they are
  return mapText(text, (part) => part.replace(/\S+/g, bionicWord))
}

// the bold of the app (substitutions) is an <i> with a class, which would be
// shown as italic in the book
const fixBold = (text: string): string =>
  text.replace(/<i class="font-bold[^"]*">(.*?)<\/i>/g, '<b>$1</b>')

export const PluginEpubSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  const isValidType = (val: Entity) => {
    return (
      !hooks.entity.utils().isFixedRaw(val.raw) &&
      val.type !== 'image' &&
      val.type !== 'drau'
    )
  }

  const contents = (options: EPUBDocOptions): string[][] => {
    const raw: string[][] = []

    stores.PROJECT.chapters.forEach(({ entities: list }: ContextState) => {
      let data = []

      for (const entity of list) {
        if (isValidType(entity)) {
          const purged = escapeContent(
            fixBold(hooks.substitution.purge(entity.raw)),
          )

          // the first text is the chapter title, also used in the table of
          // contents, where tags are not allowed
          if (!data.length) data.push(purged.replace(/<[^>]*>/g, ''))
          else data.push(options.bionicReading ? bionicHtml(purged) : purged)
        }
      }

      raw.push(data)
    })

    return raw
  }

  const generate = async (options: EPUBDocOptions) => {
    await ready

    const epub = new Epub(
      {
        title: escapeText(stores.PROJECT.nameRaw),
        author: escapeText(stores.PROJECT.creator),
        description: escapeText(stores.PROJECT.subject),
        publisher: escapeText(stores.PROJECT.producer),
        tocTitle: escapeText(stores.PROJECT.nameRaw),
        lang: 'en',
        fonts: [],
        version: 3,
      },
      contents(options),
    )

    download(epub, stores.PROJECT.nameRaw)
  }

  const download = (epub: Epub, title: string) => {
    const bytes = epub.archive()
    const blob = new Blob([bytes as any], { type: 'application/epub+zip' })
    const url = URL.createObjectURL(blob)
    const a = Object.assign(document.createElement('a'), {
      href: url,
      download: `${title}.epub`,
    })
    a.click()

    hooks.toast.success(hooks.i18n.t('toast.project.epub.generate'))
    emitter.emit('plugin-document-exported')
  }

  On.externals().PluginEpubGenerate(emitter, [
    async (options: EPUBDocOptions) => {
      try {
        // the text being typed is only in the editor until now
        await hooks.storage.normalize()

        await generate(options ?? { bionicReading: false })
      } catch {
        hooks.toast.error(hooks.i18n.t('toast.generics.error'))
      }
    },
    () => {},
  ])
}
