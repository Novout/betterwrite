import { useAddonsStore } from '@/store/addons'
import { useContextStore } from '@/store/context'
import { useProjectStore } from '@/store/project'
import { useStorage } from './storage/storage'
import { useProject } from './project'
import { useFormat } from './format'
import { Entity } from 'better-write-types'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'
import { type CorrectorRule, correct } from './tools/corrector'

export const useCorrector = () => {
  const CONTEXT = useContextStore()
  const PROJECT = useProjectStore()
  const ADDONS = useAddonsStore()

  const storage = useStorage()
  const project = useProject()
  const toast = useToast()
  const { t } = useI18n()

  const selected = () =>
    ADDONS.corrector.options
      .filter(({ option }) => option)
      .map(({ rule }) => rule as CorrectorRule)

  /** applies the rules to every chapter and returns how many items changed */
  const run = (rules: CorrectorRule[]) => {
    let changed = 0
    const now = useFormat().actually('iso')

    project.utils().getAllEntities((entity: Entity) => {
      const raw = correct(entity.raw, rules, entity.type)

      if (raw === entity.raw) return

      entity.raw = raw
      entity.updatedAt = now
      changed++
    })

    return changed
  }

  const apply = async () => {
    const rules = selected()

    if (!rules.length) {
      toast.warning(t('toast.corrector.empty'))
      return
    }

    try {
      // the text being typed is only in the editor until now
      await storage.normalize()

      const changed = run(rules)

      if (!changed) {
        toast.info(t('toast.corrector.none'))
        return
      }

      // reload the chapter on screen (not the first one) with the new text
      const current = PROJECT.chapters.find(({ id }) => id === CONTEXT.id)
      CONTEXT.load(current)

      toast.success(t('toast.corrector.apply', { count: changed }, changed))
    } catch {
      toast.error(t('toast.generics.error'))
    }
  }

  return { apply, run }
}
