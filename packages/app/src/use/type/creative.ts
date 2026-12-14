import { useProjectStore } from '@/store/project'
import { ContextState, Entity } from 'better-write-types'
import { VueI18nLocales } from 'better-write-languages'
import { useStorage } from '../storage/storage'
import { useContextStore } from '@/store/context'
import { useFactory } from '../factory'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'

/**
 * Independent deep copy. Drafts used to keep the very same `entities` array
 * (and paragraph objects) as the live chapter, so every later edit of the
 * chapter changed the draft too: a draft preserved nothing.
 */
export const snapshot = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const stripHtml = (raw = '') =>
  raw
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim()

/** chapter name as shown in the editor (its heading), not the internal id-ish title */
export const chapterName = (page: Pick<ContextState, 'entities' | 'title'>) =>
  stripHtml(page.entities?.[0]?.raw) ||
  // internal titles look like "Capítulo 1 | 2026-12-14T19:56:16.854Z"
  page.title.replace(/\s*\|\s*\d{4}-\d{2}-\d{2}T[\d:.]+Z?/g, '').trim()

/** name shown for the active item: its version name, else the chapter heading */
export const activeName = (
  page: Pick<ContextState, 'entities' | 'title' | 'version'>,
) => page.version?.trim() || chapterName(page)

const sameContent = (a: Entity[], b: Entity[]) =>
  JSON.stringify(a.map((e) => [e.type, e.raw])) ===
  JSON.stringify(b.map((e) => [e.type, e.raw]))

export const useCreativeType = () => {
  const PROJECT = useProjectStore()
  const CONTEXT = useContextStore()

  const storage = useStorage()
  const factory = useFactory()
  const toast = useToast()
  const { t, locale } = useI18n()

  const now = () => new Date().toISOString()

  const date = (iso: string) => {
    const lang =
      VueI18nLocales.find(({ code }) => code === locale.value)?.iso ??
      locale.value

    try {
      return new Intl.DateTimeFormat(lang, {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(new Date(iso))
    } catch {
      return iso
    }
  }

  /** a name for a copy of the active item ("<name> — <date>") */
  const copyName = (iso: string) =>
    `${activeName(CONTEXT.$state)} — ${date(iso)}`

  const draft = () => {
    const get = (page: ContextState) => {
      return PROJECT.creative.drafts.find((p) => page === p) as ContextState
    }

    /** current chapter as a new draft (independent copy) */
    const add = async () => {
      // text being typed lives only in the DOM until it is flushed
      await storage.normalize()

      const entities = snapshot(CONTEXT.$state.entities)

      const latest = PROJECT.creative.drafts.find((d) => d.id === CONTEXT.id)
      if (latest && sameContent(latest.entities, entities)) {
        toast.info(t('editor.drafts.unchanged'))
        return
      }

      const created = now()

      PROJECT.creative.drafts.unshift({
        id: CONTEXT.$state.id,
        title: copyName(created),
        entities,
        createdAt: created,
        updatedAt: created,
      })

      toast.success(t('toast.generics.successAdded'))
    }

    const remove = (page: ContextState, ask = true) => {
      if (
        ask &&
        !confirm(t('editor.drafts.confirmDelete', { name: page.title }))
      )
        return false

      PROJECT.creative.drafts = PROJECT.creative.drafts.filter(
        (p) => p !== page,
      )

      if (ask) toast.success(t('toast.generics.successRemoved'))

      return true
    }

    /** erases the draft content (keeps only a heading): destructive */
    const reset = (page: ContextState) => {
      if (!confirm(t('editor.drafts.confirmReset', { name: page.title })))
        return

      const pos = PROJECT.creative.drafts.indexOf(page)
      if (pos === -1) return

      PROJECT.creative.drafts.splice(pos, 1, {
        ...page,
        entities: [
          factory
            .entity()
            .create(
              'heading-one',
              stripHtml(page.entities[0]?.raw) || 'Untitled',
            ),
        ],
        updatedAt: now(),
      })

      toast.success(t('toast.generics.successRestarted'))
    }

    /**
     * Swaps the chapter content with the draft. The current content is kept
     * as a draft, so nothing is lost and the swap can be undone.
     */
    const set = async (page: ContextState) => {
      await storage.normalize()

      const chapter = PROJECT.chapters.find((p) => p.id === page.id)
      if (!chapter) return

      const swapped = now()

      // current content becomes a draft (independent copy) and keeps the
      // name it had as the active item
      const previous: ContextState = {
        id: chapter.id,
        title: CONTEXT.$state.version?.trim() || copyName(swapped),
        entities: snapshot(CONTEXT.$state.entities),
        createdAt: swapped,
        updatedAt: swapped,
      }

      remove(page, false)
      PROJECT.creative.drafts.unshift(previous)

      // the chapter keeps its own id/title/dates: the content changes and the
      // active item takes the name of the applied draft
      const applied: ContextState = {
        ...chapter,
        version: page.title,
        entities: snapshot(page.entities),
        updatedAt: swapped,
      }

      PROJECT.chapters = PROJECT.chapters.map((p) =>
        p.id === chapter.id ? applied : p,
      )

      CONTEXT.load(applied)

      toast.success(t('toast.generics.successSet'))
    }

    const updateTitle = (page: ContextState, main: boolean, title: string) => {
      const value = title.replace(/\s+/g, ' ').trim()
      if (!value) return

      if (main) {
        // version name of the chapter (its heading/internal title stay as is)
        if (activeName(CONTEXT.$state) === value) return

        const chapter = PROJECT.chapters.find((p) => p.id === CONTEXT.id)
        if (chapter) chapter.version = value
        CONTEXT.$state.version = value

        toast.success(t('toast.generics.successUpdated'))

        return
      }

      const target = get(page)

      const index = PROJECT.creative.drafts.indexOf(target)
      if (index === -1 || PROJECT.creative.drafts[index].title === value) return

      PROJECT.creative.drafts[index].title = value
      PROJECT.creative.drafts[index].updatedAt = now()

      toast.success(t('toast.generics.successUpdated'))
    }

    return { new: add, delete: remove, set, reset, updateTitle }
  }

  return { draft }
}
