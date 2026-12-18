import { LanguageRaw, LanguageI18N } from 'better-write-types'
export * as enUS from './en-US'
export * as ptBR from './pt-BR'
export * as frFR from './fr-FR'
export * as deDE from './de-DE'

/** every language of the app: code used by vue-i18n, ISO and display name */
const LANGUAGES: {
  raw: LanguageRaw
  name: string
  code: LanguageI18N
  iso: string
  og: string
}[] = [
  {
    raw: 'Português do Brasil',
    name: 'Português',
    code: 'br',
    iso: 'pt-BR',
    og: 'pt_BR',
  },
  { raw: 'English', name: 'English', code: 'en', iso: 'en-US', og: 'en_US' },
  { raw: 'Français', name: 'Français', code: 'fr', iso: 'fr-FR', og: 'fr_FR' },
  { raw: 'Deutsch', name: 'Deutsch', code: 'de', iso: 'de-DE', og: 'de_DE' },
]

export const VueI18nLocales = LANGUAGES.map(({ name, code, iso }) => ({
  name,
  code,
  iso,
}))

export const VueI18nAllISO = LANGUAGES.map(({ iso }) => iso).sort()

/** English is the main og:locale, the others are alternates */
export const VueI18nSEO = [...LANGUAGES]
  .sort((a, b) => Number(b.code === 'en') - Number(a.code === 'en'))
  .map(({ code, og }, index) => ({
    property: index ? 'og:locale:alternate' : 'og:locale',
    content: og,
    key: code,
  }))

export const LanguagesRaw: LanguageRaw[] = LANGUAGES.map(({ raw }) => raw)

export const localeToRaw = (lang: LanguageRaw): LanguageI18N =>
  LANGUAGES.find(({ raw }) => raw === lang)?.code ?? 'en'

export const onSwitchLanguage = (lang: LanguageRaw): Promise<LanguageI18N> => {
  return new Promise((res) => {
    const set = localeToRaw(lang)

    localStorage.setItem('lang', set)

    const iso = LANGUAGES.find(({ code }) => code === set)?.iso ?? 'en-US'

    ;(document.querySelector('html') as HTMLElement).lang = iso

    res(set)
  })
}
