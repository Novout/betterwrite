// client-storage also touches IndexedDB (happy-dom has none)
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import enUS from '../../../../languages/src/en-US'
import ptBR from '../../../../languages/src/pt-BR'
import frFR from '../../../../languages/src/fr-FR'
import deDE from '../../../../languages/src/de-DE'
import {
  ACHIEVEMENT_KEYS,
  ACHIEVEMENT_TIERS,
  TIER_LABELS,
  TIER_XP,
  __resetAchievements,
  achievementsKey,
  useAchievements,
} from '../achievements'
import { __resetGamification, useGamification } from '../gamification'

beforeEach(() => {
  localStorage.clear()
  __resetAchievements()
  __resetGamification()
})

describe('achievements', () => {
  it('unlocks at the goal, once, and gives XP', async () => {
    const { state, unlocked, update } = useAchievements()

    await update({ gained: { paragraphs: 99 } })
    expect(unlocked.value).toHaveLength(0)

    await update({ gained: { paragraphs: 1 } })
    await update({ gained: { paragraphs: 1 } })

    expect(unlocked.value.map(({ id }) => id)).toEqual(['paragraphs-1'])
    expect(state.last.map(({ id }) => id)).toEqual(['paragraphs-1'])
    expect(useGamification().state.xp).toBe(TIER_XP[0])
  })

  it('unlocks every tier already passed', async () => {
    const { unlocked, update } = useAchievements()

    await update({ reached: { images: 12, projects: 2 } })

    expect(unlocked.value.map(({ id }) => id)).toEqual(['images-2', 'images-1'])
    expect(useGamification().state.xp).toBe(TIER_XP[0] + TIER_XP[1])
  })

  it('does not add again what was already there, nor loses it', async () => {
    const { state, unlocked, update } = useAchievements()

    await update({ reached: { projects: 3 } })
    await update({ reached: { projects: 3 } })
    await update({ reached: { projects: 1 } })

    expect(state.totals.projects).toBe(3)
    expect(unlocked.value).toHaveLength(1)
  })

  it('counts each day with something written', async () => {
    const { state, update } = useAchievements()
    const write = (day: number, words = 1) =>
      update({ gained: { words } }, new Date(2026, 0, day, 23, 30))

    await write(1)
    await write(1)
    await write(2, 0)
    await write(5)

    expect(state.totals.days).toBe(2)
  })

  it('keeps the progress after a reload, without paying again', async () => {
    await useAchievements().update({ gained: { exports: 1 } })
    const { xp } = useGamification().state
    __resetAchievements()

    const { state, unlocked, update } = useAchievements()
    await update({ gained: { exports: 1 } })

    expect(state.totals.exports).toBe(2)
    expect(unlocked.value).toHaveLength(1)
    expect(state.last).toEqual([])
    expect(useGamification().state.xp).toBe(xp)
  })

  it('ignores invalid stored data', async () => {
    localStorage.setItem(
      achievementsKey(),
      JSON.stringify({ totals: { words: 'a' }, unlocked: { x: 1 }, day: 2 }),
    )

    const { state, unlocked, load } = useAchievements()
    await load()

    expect(state.totals.words).toBe(0)
    expect(state.day).toBe('')
    expect(unlocked.value).toEqual([])
  })

  it('shows the progress to the next tier', async () => {
    const { list, update } = useAchievements()
    const days = () => list.value.find(({ key }) => key === 'days')

    await update({ reached: { days: 3 } })
    expect(days()).toMatchObject({ total: 3, goal: 7, completed: false })

    await update({ reached: { days: 40 } })
    expect(days()).toMatchObject({ total: 40, goal: 100, completed: false })

    await update({ reached: { days: 400 } })
    expect(days()).toMatchObject({ goal: 365, completed: true, percent: 100 })
  })

  it('has five tiers, with more XP for each one', () => {
    ACHIEVEMENT_KEYS.forEach((key) => {
      const tiers = ACHIEVEMENT_TIERS.filter((tier) => tier.key === key)

      expect(tiers.map(({ id }) => id)).toEqual(
        [1, 2, 3, 4, 5].map((tier) => `${key}-${tier}`),
      )
    })

    expect(TIER_LABELS).toHaveLength(TIER_XP.length)
    TIER_XP.forEach((xp, tier) => {
      if (tier) expect(xp).toBeGreaterThan(TIER_XP[tier - 1])
    })
  })

  it('unlocks tiers IV and V', async () => {
    const { unlocked, update } = useAchievements()

    await update({ reached: { words: 250000 } })

    expect(unlocked.value.map(({ id }) => id)).toEqual([
      'words-5',
      'words-4',
      'words-3',
      'words-2',
      'words-1',
    ])
    expect(useGamification().state.xp).toBe(
      TIER_XP.reduce((sum, xp) => sum + xp, 0),
    )
  })

  it('unlocks new tiers already passed by the stored totals', async () => {
    // progress saved when there were only three tiers
    localStorage.setItem(
      achievementsKey(),
      JSON.stringify({
        totals: { chapters: 90 },
        unlocked: { 'chapters-1': 1, 'chapters-2': 1, 'chapters-3': 1 },
        day: '',
      }),
    )

    const { state, update } = useAchievements()
    await update({ reached: { chapters: 10 } })

    expect(state.last.map(({ id }) => id)).toEqual(['chapters-4'])
    expect(useGamification().state.xp).toBe(TIER_XP[3])
  })

  it('has increasing goals and a text in every language', () => {
    ACHIEVEMENT_TIERS.forEach(({ key, tier, goal }) => {
      if (tier)
        expect(goal).toBeGreaterThan(
          ACHIEVEMENT_TIERS.find((a) => a.key === key && a.tier === tier - 1)!
            .goal,
        )
    })

    for (const language of [ptBR, enUS, frFR, deDE])
      expect(Object.keys(language.editor.achievements.items)).toEqual(
        ACHIEVEMENT_KEYS,
      )
  })
})
