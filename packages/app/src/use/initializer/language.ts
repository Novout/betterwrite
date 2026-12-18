import { useNavigatorLanguage } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { useUtils } from '../utils'

export const useLanguageInitializer = () => {
  const utils = useUtils()
  const nav = useNavigatorLanguage()

  const init = () => {
    const { locale } = useI18n()

    // by the language only: fr-CA and fr-BE also open in French
    const iso =
      { pt: 'pt-BR', en: 'en-US', fr: 'fr-FR', de: 'de-DE' }[
        (nav.language.value ?? '').split('-')[0].toLowerCase()
      ] ?? 'pt-BR'

    const lang = localStorage.getItem('lang') || utils.language().isoToCode(iso)

    if (!lang) return

    locale.value = lang
    ;(document.querySelector('html') as HTMLElement).lang = utils
      .language()
      .codeToIso(lang)
  }

  return { init }
}
