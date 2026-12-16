// client-storage also touches IndexedDB (happy-dom has none)
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  MAX_WORDS_PER_GAIN,
  SAVE_COOLDOWN,
  XP,
  __resetGamification,
  growth,
  levelFromXp,
  milkdownText,
  projectAmount,
  useGamification,
} from '../gamification'

const KEY = '__BW_LOCAL__:gamification' // VITE_LOCAL_STORAGE stubbed in setup.ts
const amount = (
  words = 0,
  chapters = 1,
  annotations = 0,
  paragraphs = 0,
  images = 0,
) => ({
  words,
  chapters,
  annotations,
  paragraphs,
  images,
})

beforeEach(() => {
  localStorage.clear()
  __resetGamification()
})

describe('levels', () => {
  it('starts at level 1 and each level needs 100 XP more', () => {
    expect(levelFromXp(0)).toMatchObject({ level: 1, current: 0, needed: 100 })
    expect(levelFromXp(99).level).toBe(1)
    expect(levelFromXp(100)).toMatchObject({
      level: 2,
      current: 0,
      needed: 200,
    })
    expect(levelFromXp(200)).toMatchObject({ level: 2, percent: 50 })
  })

  it('is exact at every boundary', () => {
    for (let level = 2; level < 500; level++) {
      const start = 50 * level * (level - 1)

      expect(levelFromXp(start).level).toBe(level)
      expect(levelFromXp(start - 1).level).toBe(level - 1)
    }
  })
})

describe('growth', () => {
  it('rewards words, chapters and annotations', () => {
    expect(growth(amount(10), amount(15)).xp).toBe(5 * XP.word)
    expect(growth(amount(), amount(0, 2)).xp).toBe(XP.chapter)
    expect(growth(amount(), amount(0, 1, 1)).xp).toBe(XP.annotation)
  })

  it('does not reward deleting and writing again', () => {
    const deleted = growth(amount(100, 2), amount(20, 1))
    expect(deleted.xp).toBe(0)
    expect(growth(deleted.peak, amount(100, 2)).xp).toBe(0)
    expect(growth(deleted.peak, amount(101, 2)).xp).toBe(1)
  })

  it('tells what was created, for the achievements', () => {
    const { gained, peak } = growth(
      amount(5, 1, 0, 3, 1),
      amount(9, 1, 0, 2, 3),
    )

    expect(gained).toEqual(amount(4, 0, 0, 0, 2))
    expect(peak).toEqual(amount(9, 1, 0, 3, 3))
  })

  it('limits pasted text', () => {
    expect(growth(amount(), amount(90000)).xp).toBe(MAX_WORDS_PER_GAIN)
  })
})

describe('projectAmount', () => {
  it('counts chapters and annotations', () => {
    const doc = {
      type: 'doc',
      content: [
        { type: 'heading', content: [{ type: 'text', text: 'Título' }] },
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'pala' },
            { type: 'text', text: 'vra nova' },
          ],
        },
      ],
    }
    const entity = { type: 'paragraph', raw: 'um <b>dois</b>' }
    const project = {
      chapters: [
        {
          entities: [
            entity,
            { type: 'paragraph', raw: '&nbsp;' },
            { type: 'image', raw: 'data:image/png;base64,AA' },
            { type: 'drau', raw: '__EMPTY_LINE__' },
          ],
        },
      ],
      schemas: [
        { folders: [{ files: [{ milkdownData: doc }, { milkdownData: {} }] }] },
      ],
    } as any

    expect(milkdownText(doc)).toBe('Título\npalavra nova\n\n')
    expect(projectAmount(project)).toEqual(amount(5, 1, 2, 1, 1))

    // cached per entity, but never stale
    entity.raw = 'um dois três'
    expect(projectAmount(project).words).toBe(6)
  })
})

describe('useGamification', () => {
  it('keeps the progress after a reload', async () => {
    await useGamification().add(150)
    __resetGamification()

    const { state, load, progress } = useGamification()
    await load()

    expect(state.xp).toBe(150)
    expect(progress.value.level).toBe(2)
    expect(state.levelUp).toBe(0) // no notification for an old level
  })

  it('adds to the stored progress even before it was loaded', async () => {
    localStorage.setItem(KEY, JSON.stringify({ xp: 90, savedAt: 0 }))

    const { state, add } = useGamification()
    await Promise.all([add(5), add(5)])

    expect(state.xp).toBe(100)
    expect(state.levelUp).toBe(2)
  })

  it('ignores invalid stored data', async () => {
    localStorage.setItem(KEY, JSON.stringify({ xp: 'a' }))

    const { state, load } = useGamification()
    await load()

    expect(state.xp).toBe(0)
  })

  it('rewards saving once per cooldown', async () => {
    const { state, onSave } = useGamification()
    const now = Date.now()

    await onSave(now)
    await onSave(now + 1000)
    expect(state.xp).toBe(XP.save)

    await onSave(now + SAVE_COOLDOWN)
    expect(state.xp).toBe(2 * XP.save)
  })
})
