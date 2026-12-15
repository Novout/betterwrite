/**
 * Levels and experience (XP) for writing.
 *
 * Progress belongs to the user, not to a project: it is stored per device
 * through client-storage and never leaves the browser.
 *
 * Writing, chapters and annotations are rewarded by growth of the project
 * beyond the highest amount seen since it was opened. Loading a project gives
 * nothing, and neither does deleting something and creating it again.
 */
import { computed, onScopeDispose, reactive, toRaw, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'
import { get, set } from 'better-write-client-storage'
import type {
  ClientStorageOptions,
  Entity,
  ProjectState,
} from 'better-write-types'
import { useProjectStore } from '@/store/project'
import { countWords, countWordsInText } from './statistics'

export const XP = {
  /** each word, in chapters or annotations */
  word: 1,
  save: 10,
  annotation: 20,
  chapter: 50,
} as const

/** a pasted book should not be worth dozens of levels */
export const MAX_WORDS_PER_GAIN = 500

/** saving again before this gives no XP */
export const SAVE_COOLDOWN = 5 * 60 * 1000

/* ---------------------------------------------------------------- levels -- */

/** XP to go from `level` to the next one: 100, 200, 300… */
const levelSize = (level: number) => level * 100

/** total XP needed to reach `level` */
const levelStart = (level: number) => 50 * level * (level - 1)

export const levelFromXp = (xp: number) => {
  let level = Math.max(1, Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2))

  // guard against floating point at the exact boundaries
  while (levelStart(level + 1) <= xp) level++
  while (level > 1 && levelStart(level) > xp) level--

  const current = xp - levelStart(level)
  const needed = levelSize(level)

  return { level, current, needed, percent: (100 * current) / needed }
}

/* ------------------------------------------------------- project content -- */

export interface ProjectAmount {
  words: number
  chapters: number
  annotations: number
}

interface MilkdownNode {
  type?: string
  text?: string
  content?: MilkdownNode[]
}

/** text of a milkdown document, one line per block */
export const milkdownText = (node?: MilkdownNode): string => {
  if (!node) return ''
  if (node.text) return node.text

  const inner = (node.content ?? []).map(milkdownText).join('')

  // inline pieces ("wo" + bold "rd") are a single word, blocks are not
  return inner && `${inner}\n`
}

// only what changed is counted again: this runs on every saved block
const entityWords = new WeakMap<object, { raw: string; words: number }>()
const documentWords = new WeakMap<object, number>()

const wordsOfEntity = (entity: Entity) => {
  const key = toRaw(entity)
  const raw = entity.raw
  const cached = entityWords.get(key)
  if (cached?.raw === raw) return cached.words

  const words = countWords({ entities: [entity] })
  entityWords.set(key, { raw, words })

  return words
}

const wordsOfDocument = (data?: MilkdownNode) => {
  const key = toRaw(data)
  if (!key || typeof key !== 'object') return 0

  const cached = documentWords.get(key)
  if (cached !== undefined) return cached

  const words = countWordsInText(milkdownText(key))
  documentWords.set(key, words)

  return words
}

export const projectAmount = (
  project: Pick<ProjectState, 'chapters' | 'schemas'>,
): ProjectAmount => {
  const files = (project.schemas ?? []).flatMap((schema) =>
    schema.folders.flatMap((folder) => folder.files),
  )

  return {
    words:
      project.chapters.reduce(
        (sum, { entities }) =>
          entities.reduce(
            (total, entity) => total + wordsOfEntity(entity),
            sum,
          ),
        0,
      ) +
      files.reduce((sum, file) => sum + wordsOfDocument(file.milkdownData), 0),
    chapters: project.chapters.length,
    annotations: files.length,
  }
}

/** XP for what `now` has beyond `peak`, and the new peak */
export const growth = (peak: ProjectAmount, now: ProjectAmount) => {
  const over = (key: keyof ProjectAmount) => Math.max(0, now[key] - peak[key])

  return {
    xp:
      Math.min(over('words'), MAX_WORDS_PER_GAIN) * XP.word +
      // created one by one by the user; more at once is an import/template
      Math.min(over('chapters'), 1) * XP.chapter +
      Math.min(over('annotations'), 1) * XP.annotation,
    peak: {
      words: Math.max(peak.words, now.words),
      chapters: Math.max(peak.chapters, now.chapters),
      annotations: Math.max(peak.annotations, now.annotations),
    },
  }
}

/* -------------------------------------------------------------- progress -- */

interface GamificationRecord {
  xp: number
  savedAt: number
}

const options: ClientStorageOptions = { schema: 'local-storage' }

const key = () =>
  `${import.meta.env.VITE_LOCAL_STORAGE || '__BETTER_WRITE__'}:gamification`

// shared by the whole app
const state = reactive({
  xp: 0,
  savedAt: 0,
  /** last level reached in this session, for the notification */
  levelUp: 0,
})

let loading: Promise<void> | null = null

const positive = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0

/** progress only grows, so the highest value wins (e.g. another open tab) */
const read = async () => {
  try {
    const record = await get<GamificationRecord>(key(), options)

    state.xp = Math.max(state.xp, positive(record?.xp))
    state.savedAt = Math.max(state.savedAt, positive(record?.savedAt))
  } catch {
    // unreadable progress: keep what is in memory
  }
}

export const useGamification = () => {
  const load = () => (loading ??= read())

  const progress = computed(() => levelFromXp(state.xp))

  const add = async (xp: number) => {
    if (xp <= 0) return

    await load()

    const before = progress.value.level
    state.xp += xp
    if (progress.value.level > before) state.levelUp = progress.value.level

    await set(key(), { xp: state.xp, savedAt: state.savedAt }, options)
  }

  /** the user saved the project (autosave gives nothing) */
  const onSave = async (now = Date.now()) => {
    await load()

    if (now - state.savedAt < SAVE_COOLDOWN) return

    state.savedAt = now
    await add(XP.save)
  }

  return { state, progress, load, add, onSave }
}

/** rewards what is written while the editor is open */
export const useGamificationTracker = () => {
  const PROJECT = useProjectStore()

  const { state, load, add } = useGamification()
  const toast = useToast()
  const { t } = useI18n()

  const init = () => {
    void load()

    let peak: ProjectAmount | undefined

    watch(
      () => ({
        // projects saved by old versions only get an id on the first save
        id: PROJECT.localId ?? PROJECT.nameRaw,
        amount: projectAmount(PROJECT),
      }),
      ({ id, amount }, previous) => {
        // another project was opened: its content was already there
        if (!peak || id !== previous?.id) {
          peak = amount
          return
        }

        const result = growth(peak, amount)
        peak = result.peak
        void add(result.xp)
      },
      { immediate: true },
    )

    watch(
      () => state.levelUp,
      (level) => {
        if (level) toast.success(t('editor.gamification.levelUp', { level }))
      },
    )

    const onStorage = (e: StorageEvent) => {
      if (e.key === key()) void read()
    }

    window.addEventListener('storage', onStorage)
    onScopeDispose(() => window.removeEventListener('storage', onStorage))
  }

  return { init }
}

/** tests only */
export const __resetGamification = () => {
  state.xp = 0
  state.savedAt = 0
  state.levelUp = 0
  loading = null
}
