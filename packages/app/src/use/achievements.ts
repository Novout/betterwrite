/**
 * Achievements: emblems for milestones, that also give XP.
 *
 * Like the level, they belong to the user and not to a project: the totals are
 * stored per device and only grow, so an emblem is never lost.
 */
import { computed, reactive } from 'vue'
import { get, set } from 'better-write-client-storage'
import type { ClientStorageOptions } from 'better-write-types'
import { useGamification } from './gamification'

/** what each tier (I to V) asks for */
export const ACHIEVEMENTS = {
  projects: [3, 5, 10, 25, 50],
  /** a novel has around 80 to 100 thousand words */
  words: [1000, 10000, 50000, 100000, 250000],
  paragraphs: [100, 500, 2000, 5000, 10000],
  chapters: [5, 15, 40, 80, 150],
  images: [2, 10, 50, 100, 250],
  annotations: [3, 10, 30, 75, 150],
  /** different days with something written: up to a year */
  days: [3, 7, 30, 100, 365],
  /** documents generated */
  exports: [1, 10, 50, 100, 250],
} as const

export type AchievementKey = keyof typeof ACHIEVEMENTS
export type AchievementTotals = Record<AchievementKey, number>

/** XP of each tier */
export const TIER_XP = [50, 150, 400, 1000, 2500] as const

export const TIER_LABELS = ['I', 'II', 'III', 'IV', 'V'] as const

export const ACHIEVEMENT_KEYS = Object.keys(ACHIEVEMENTS) as AchievementKey[]

export interface AchievementTier {
  id: string
  key: AchievementKey
  /** 0 (I) to 4 (V) */
  tier: number
  goal: number
  xp: number
}

export const ACHIEVEMENT_TIERS: AchievementTier[] = ACHIEVEMENT_KEYS.flatMap(
  (key) =>
    ACHIEVEMENTS[key].map((goal, tier) => ({
      id: `${key}-${tier + 1}`,
      key,
      tier,
      goal,
      xp: TIER_XP[tier],
    })),
)

interface AchievementsRecord {
  totals: Partial<AchievementTotals>
  /** id of the tier → when it was unlocked */
  unlocked: Record<string, number>
  /** last day with something written */
  day: string
}

const options: ClientStorageOptions = { schema: 'local-storage' }

export const achievementsKey = () =>
  `${import.meta.env.VITE_LOCAL_STORAGE || '__BETTER_WRITE__'}:achievements`

const emptyTotals = () =>
  Object.fromEntries(
    ACHIEVEMENT_KEYS.map((key) => [key, 0]),
  ) as AchievementTotals

// shared by the whole app
const state = reactive({
  totals: emptyTotals(),
  unlocked: {} as Record<string, number>,
  day: '',
  /** tiers of the last unlock in this session, for the notification */
  last: [] as AchievementTier[],
})

let loading: Promise<void> | null = null

const positive = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0

/** totals only grow, so the highest value wins (e.g. another open tab) */
const read = async () => {
  try {
    const record = await get<AchievementsRecord>(achievementsKey(), options)

    ACHIEVEMENT_KEYS.forEach((key) => {
      state.totals[key] = Math.max(
        state.totals[key],
        positive(record?.totals?.[key]),
      )
    })

    ACHIEVEMENT_TIERS.forEach(({ id }) => {
      const at = positive(record?.unlocked?.[id])

      if (at) state.unlocked[id] ??= at
    })

    if (typeof record?.day === 'string' && record.day > state.day)
      state.day = record.day
  } catch {
    // unreadable progress: keep what is in memory
  }
}

/** day of the user, not UTC: YYYY-MM-DD */
const toDay = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-')

export interface AchievementsUpdate {
  /** amounts to add to the totals */
  gained?: Partial<AchievementTotals>
  /** amounts that exist now: the total is at least this */
  reached?: Partial<AchievementTotals>
}

export const useAchievements = () => {
  const gamification = useGamification()

  const load = () => (loading ??= read())

  const update = async (
    { gained = {}, reached = {} }: AchievementsUpdate,
    now = new Date(),
  ) => {
    await load()

    let changed = false

    ACHIEVEMENT_KEYS.forEach((key) => {
      const total = Math.max(
        state.totals[key] + positive(gained[key]),
        positive(reached[key]),
      )

      if (total === state.totals[key]) return

      state.totals[key] = total
      changed = true
    })

    if (positive(gained.words) && toDay(now) > state.day) {
      state.day = toDay(now)
      state.totals.days++
      changed = true
    }

    // also checked without changes: totals may already pass tiers created
    // after they were reached
    const unlocked = ACHIEVEMENT_TIERS.filter(
      ({ id, key, goal }) => !state.unlocked[id] && state.totals[key] >= goal,
    )

    if (!changed && !unlocked.length) return

    unlocked.forEach(({ id }) => {
      state.unlocked[id] = now.getTime()
    })

    // before the XP: an emblem must never be paid twice (best effort: the
    // progress stays in memory if the browser refuses to store it)
    await set(
      achievementsKey(),
      { totals: state.totals, unlocked: state.unlocked, day: state.day },
      options,
    ).catch(() => {})

    if (!unlocked.length) return

    state.last = unlocked
    await gamification.add(unlocked.reduce((sum, { xp }) => sum + xp, 0))
  }

  const list = computed(() =>
    ACHIEVEMENT_KEYS.map((key) => {
      const tiers = ACHIEVEMENT_TIERS.filter((tier) => tier.key === key).map(
        (tier) => ({ ...tier, unlockedAt: state.unlocked[tier.id] ?? 0 }),
      )
      const next = tiers.find(({ unlockedAt }) => !unlockedAt)
      const { goal } = next ?? tiers[tiers.length - 1]
      const total = state.totals[key]

      return {
        key,
        total,
        tiers,
        goal,
        completed: !next,
        percent: Math.min(100, (100 * total) / goal),
      }
    }),
  )

  /** unlocked tiers, the newest first */
  const unlocked = computed(() =>
    list.value
      .flatMap(({ tiers }) => tiers)
      .filter(({ unlockedAt }) => unlockedAt)
      .sort((a, b) => b.unlockedAt - a.unlockedAt || b.tier - a.tier),
  )

  return { state, list, unlocked, load, reload: read, update }
}

/** tests only */
export const __resetAchievements = () => {
  state.totals = emptyTotals()
  state.unlocked = {}
  state.day = ''
  state.last = []
  loading = null
}
