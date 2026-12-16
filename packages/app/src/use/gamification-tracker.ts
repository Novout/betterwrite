import { onScopeDispose, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'
import { usePlugin } from 'better-write-plugin-core'
import { useProjectStore } from '@/store/project'
import {
  type ProjectAmount,
  gamificationKey,
  growth,
  projectAmount,
  useGamification,
} from './gamification'
import { TIER_LABELS, achievementsKey, useAchievements } from './achievements'
import { localProjectsVersion, useLocalStorage } from './storage/local'

/** rewards what is done while the editor is open: XP and achievements */
export const useGamificationTracker = () => {
  const PROJECT = useProjectStore()

  const gamification = useGamification()
  const achievements = useAchievements()
  const local = useLocalStorage()
  const plugin = usePlugin()
  const toast = useToast()
  const { t } = useI18n()

  const init = () => {
    void gamification.load()
    void achievements.load()

    let peak: ProjectAmount | undefined

    watch(
      () => ({
        // projects saved by old versions only get an id on the first save
        id: PROJECT.localId ?? PROJECT.nameRaw,
        amount: projectAmount(PROJECT),
      }),
      ({ id, amount }, previous) => {
        // another project was opened: its content was already there. It gives
        // no XP by itself, but counts for the achievements (otherwise who
        // already wrote a book would start from zero)
        if (!peak || id !== previous?.id) {
          peak = amount
          void achievements.update({ reached: amount })
          return
        }

        const result = growth(peak, amount)
        peak = result.peak
        void gamification.add(result.xp)
        void achievements.update({ gained: result.gained })
      },
      { immediate: true },
    )

    // projects saved in this device, updated after every save
    watch(
      localProjectsVersion,
      async () => {
        const projects = (await local.listProjects()).length

        await achievements.update({ reached: { projects } })
      },
      { immediate: true },
    )

    watch(
      () => gamification.state.levelUp,
      (level) => {
        if (level) toast.success(t('editor.gamification.levelUp', { level }))
      },
    )

    watch(
      () => achievements.state.last,
      (last) => {
        if (!last.length) return

        const [{ key, tier }] = last

        toast.success(
          last.length === 1
            ? t('editor.achievements.unlocked', {
                name: `${t(`editor.achievements.items.${key}.name`)} ${TIER_LABELS[tier]}`,
              })
            : t('editor.achievements.unlockedMany', { amount: last.length }),
        )
      },
    )

    const onExported = () => {
      void achievements.update({ gained: { exports: 1 } })
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === gamificationKey()) void gamification.reload()
      if (e.key === achievementsKey()) void achievements.reload()
    }

    plugin.on('plugin-document-exported', onExported)
    window.addEventListener('storage', onStorage)

    onScopeDispose(() => {
      plugin.off('plugin-document-exported', onExported)
      window.removeEventListener('storage', onStorage)
    })
  }

  return { init }
}
