import { useContextStore } from '@/store/context'
import { useExternalsStore } from '@/store/externals'
import { useProjectStore } from '@/store/project'
import { computed, nextTick, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toastification'
import { useScroll } from '../scroll'
import { useStorage } from '../storage/storage'
import { findAll, replaceIn, SearchMatch, SearchOptions } from './search'

interface UndoEntry {
  chapter: string
  entity: number
  raw: string
}

/**
 * Find (`finder`) and Find & Replace (`switcher`) over the whole project.
 * The matches list has one item per occurrence, so the counter and the
 * navigation always agree.
 */
export const useTextSearch = (kind: 'finder' | 'switcher') => {
  const CONTEXT = useContextStore()
  const PROJECT = useProjectStore()
  const EXTERNALS = useExternalsStore()

  const storage = useStorage()
  const scroll = useScroll()
  const toast = useToast()
  const { t } = useI18n()

  const external = EXTERNALS[kind]

  const state = reactive({
    entry: '',
    output: '',
    caseSensitive: false,
    wholeWord: false,
    matches: [] as SearchMatch[],
    index: -1,
    /** last replace, undone by `undo()` while the panel is open */
    undo: null as UndoEntry[] | null,
  })

  const options = computed<SearchOptions>(() => ({
    caseSensitive: state.caseSensitive,
    wholeWord: state.wholeWord,
  }))

  const total = computed(() => state.matches.length)
  const position = computed(() => (state.index >= 0 ? state.index + 1 : 0))
  const empty = computed(() => !!state.entry && total.value === 0)

  const chaptersWithMatches = computed(
    () => new Set(state.matches.map((m) => m.chapter)).size,
  )

  const publish = () => {
    external.value = state.entry
    external.options = { ...options.value }

    const match = state.matches[state.index]
    const page = match && PROJECT.chapters[match.chapter]

    external.current = page
      ? { chapter: page.id, entity: match.entity, occurrence: match.occurrence }
      : null

    if (match) external.entity = match.entity
  }

  const go = async (index: number) => {
    if (!total.value) return

    state.index = (index + total.value) % total.value
    publish()

    const match = state.matches[state.index]
    const page = PROJECT.chapters[match.chapter]

    // the render shown while searching is not the editor: keep the chapter
    // scroll that was saved for the editor
    if (CONTEXT.id !== page.id)
      CONTEXT.load(page, { restoreScroll: false, rememberScroll: false })

    await nextTick()

    // the match itself (long paragraphs), else its paragraph
    const mark = document.querySelector('mark.wb-search-match[data-current]')

    if (mark) mark.scrollIntoView({ block: 'center', inline: 'nearest' })
    else scroll.to(`#entity-${match.entity}`, 'center')
  }

  /** first match in the open chapter, else the first one of the project */
  const firstIndex = () => {
    const chapter = PROJECT.chapters.findIndex((p) => p.id === CONTEXT.id)
    const inChapter = state.matches.findIndex((m) => m.chapter >= chapter)

    return inChapter === -1 ? 0 : inChapter
  }

  /**
   * Runs the search again. `keep` stays on the same position (after a
   * replace, the next match takes the place of the replaced one).
   */
  const search = async (keep = false) => {
    await storage.normalize()

    const previous = state.index

    state.matches = findAll(PROJECT.chapters, state.entry, options.value)

    if (!total.value) {
      state.index = -1
      publish()
      return
    }

    await go(
      keep ? Math.min(Math.max(previous, 0), total.value - 1) : firstIndex(),
    )
  }

  const next = () => go(state.index + 1)
  const previous = () => go(state.index - 1)

  const toggle = (option: 'caseSensitive' | 'wholeWord') => {
    state[option] = !state[option]
    search()
  }

  const entityAt = (match: SearchMatch) =>
    PROJECT.chapters[match.chapter]?.entities[match.entity]

  const write = (chapterId: string, entity: number, raw: string) => {
    const page = PROJECT.chapters.find((p) => p.id === chapterId)
    if (!page?.entities[entity]) return

    page.entities[entity].raw = raw
    page.updatedAt = new Date().toISOString()

    // the open chapter may hold its own entity objects
    if (CONTEXT.id === chapterId && CONTEXT.entities[entity])
      CONTEXT.entities[entity].raw = raw
  }

  const replaceCurrent = async () => {
    const match = state.matches[state.index]
    if (!match) return

    const page = PROJECT.chapters[match.chapter]
    const entity = entityAt(match)
    if (!entity) return

    const result = replaceIn(
      entity.raw,
      state.entry,
      state.output,
      options.value,
      match.occurrence,
    )
    if (!result.count) return

    state.undo = [{ chapter: page.id, entity: match.entity, raw: entity.raw }]
    write(page.id, match.entity, result.raw)

    await search(true)
  }

  const replaceAll = async () => {
    if (!total.value) return

    await storage.normalize()

    const undo: UndoEntry[] = []
    let count = 0
    const chapters = chaptersWithMatches.value

    PROJECT.chapters.forEach((page) => {
      page.entities.forEach((entity, index) => {
        const result = replaceIn(
          entity.raw,
          state.entry,
          state.output,
          options.value,
        )
        if (!result.count) return

        undo.push({ chapter: page.id, entity: index, raw: entity.raw })
        write(page.id, index, result.raw)
        count += result.count
      })
    })

    if (!count) return

    state.undo = undo

    toast.success(t('editor.tools.search.replaced', { count, chapters }))

    await search()
  }

  const undo = async () => {
    if (!state.undo) return

    state.undo.forEach(({ chapter, entity, raw }) =>
      write(chapter, entity, raw),
    )
    state.undo = null

    toast.info(t('editor.tools.search.undone'))

    await search(true)
  }

  /** clears the highlight (panel opening or closing) */
  const reset = () => {
    external.value = ''
    external.current = null
  }

  /**
   * The editor scrolls to the selected match when it comes back; without a
   * match it keeps its own position.
   */
  const close = () => {
    external.close = !!external.current
    reset()
  }

  return {
    state,
    total,
    position,
    empty,
    search,
    next,
    previous,
    toggle,
    replaceCurrent,
    replaceAll,
    undo,
    reset,
    close,
  }
}
