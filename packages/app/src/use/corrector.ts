import { useAddonsStore } from '@/store/addons'
import { useContextStore } from '@/store/context'
import { useProjectStore } from '@/store/project'
import { useStorage } from './storage/storage'
import { useProject } from './project'
import { useFormat } from './format'
import { Entity } from 'better-write-types'
import { computed, shallowRef } from 'vue'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'
import {
  type CorrectorChange,
  type CorrectorRule,
  correctChapters,
  revertChanges,
} from './tools/corrector'

/** last correction (shared by every corrector instance), undone by `undo()` */
const last = shallowRef<{ project: string; changes: CorrectorChange[] } | null>(
  null,
)

export const useCorrector = () => {
  const CONTEXT = useContextStore()
  const PROJECT = useProjectStore()
  const ADDONS = useAddonsStore()

  const storage = useStorage()
  const project = useProject()
  const toast = useToast()
  const { t } = useI18n()

  const key = () => PROJECT.localId ?? PROJECT.nameRaw

  const selected = () =>
    ADDONS.corrector.options
      .filter(({ option }) => option)
      .map(({ rule }) => rule as CorrectorRule)

  /** a correction made in another project can not be undone here */
  const canUndo = computed(() => last.value?.project === key())

  /** reload the chapter on screen (not the first one) with the new text */
  const reload = () => {
    const current = PROJECT.chapters.find(({ id }) => id === CONTEXT.id)
    CONTEXT.load(current)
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

      const changes = correctChapters(
        PROJECT.chapters,
        rules,
        (entity) => project.utils().isValidType(entity as Entity),
        useFormat().actually('iso'),
      )

      if (!changes.length) {
        toast.info(t('toast.corrector.none'))
        return
      }

      last.value = { project: key(), changes }

      reload()

      toast.success(
        t('toast.corrector.apply', { count: changes.length }, changes.length),
      )
    } catch {
      toast.error(t('toast.generics.error'))
    }
  }

  const undo = async () => {
    if (!canUndo.value || !last.value) return

    try {
      await storage.normalize()

      const restored = revertChanges(
        PROJECT.chapters,
        last.value.changes,
        useFormat().actually('iso'),
      )

      last.value = null

      reload()

      if (!restored) {
        toast.info(t('toast.corrector.undoNone'))
        return
      }

      toast.success(t('toast.corrector.undone', { count: restored }, restored))
    } catch {
      toast.error(t('toast.generics.error'))
    }
  }

  return { apply, undo, canUndo }
}
