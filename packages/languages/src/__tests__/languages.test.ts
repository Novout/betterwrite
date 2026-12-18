import { describe, expect, it } from 'vitest'
import ptBR from '../pt-BR'
import frFR from '../fr-FR'
import deDE from '../de-DE'
import {
  LanguagesRaw,
  VueI18nAllISO,
  VueI18nLocales,
  VueI18nSEO,
  localeToRaw,
  onSwitchLanguage,
} from '../index'

type Messages = { [key: string]: unknown }

const flatten = (messages: Messages, path = ''): Record<string, string> =>
  Object.entries(messages).reduce(
    (all, [key, value]) => {
      const current = path ? `${path}.${key}` : key

      return typeof value === 'object' && value
        ? { ...all, ...flatten(value as Messages, current) }
        : { ...all, [current]: String(value) }
    },
    {} as Record<string, string>,
  )

/** what vue-i18n reads from a message: placeholders, plural forms, links */
const signature = (message: string) => ({
  placeholders: (message.match(/\{\w+\}/g) ?? []).sort(),
  plurals: (message.match(/\|/g) ?? []).length,
  links: (message.match(/@/g) ?? []).length,
})

describe('languages', () => {
  // pt-BR is the fallback and the most complete language
  const base = flatten(ptBR)

  it.each([
    ['fr-FR', frFR],
    ['de-DE', deDE],
  ])('%s has the same keys and placeholders as pt-BR', (_, language) => {
    const messages = flatten(language)

    expect(Object.keys(messages).sort()).toEqual(Object.keys(base).sort())

    for (const key of Object.keys(base))
      expect(signature(messages[key]), key).toEqual(signature(base[key]))
  })

  it.each([
    ['Français', 'fr', 'fr-FR', 'fr_FR'],
    ['Deutsch', 'de', 'de-DE', 'de_DE'],
  ] as const)('lists and switches to %s', async (raw, code, iso, og) => {
    expect(LanguagesRaw).toContain(raw)
    expect(VueI18nAllISO).toContain(iso)
    expect(VueI18nLocales).toContainEqual({ name: raw, code, iso })
    expect(VueI18nSEO).toContainEqual({
      property: 'og:locale:alternate',
      content: og,
      key: code,
    })

    expect(localeToRaw(raw)).toBe(code)
    expect(await onSwitchLanguage(raw)).toBe(code)
    expect(localStorage.getItem('lang')).toBe(code)
    expect(document.documentElement.lang).toBe(iso)
  })

  it('has a single main og:locale', () => {
    expect(VueI18nSEO.filter((m) => m.property === 'og:locale')).toEqual([
      { property: 'og:locale', content: 'en_US', key: 'en' },
    ])
  })
})
