<template>
  <FullModal :title="t('editor.achievements.title')" @close="onClose">
    <p class="mt-1 text-sm">
      {{
        t('editor.achievements.summary', {
          current: unlocked.length,
          total: ACHIEVEMENT_TIERS.length,
        })
      }}
    </p>
    <ul class="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      <li
        v-for="item in list"
        :key="item.key"
        class="flex flex-col gap-4 rounded p-4 bg-theme-background-3 shadow-xl"
      >
        <div>
          <h2 class="font-poppins font-bold text-lg">
            {{ t(`editor.achievements.items.${item.key}.name`) }}
          </h2>
          <p class="text-sm">
            {{
              t(
                `editor.achievements.items.${item.key}.description`,
                { goal: n(item.goal) },
                item.goal,
              )
            }}
          </p>
        </div>
        <div class="flex flex-col gap-1 mt-auto">
          <div
            role="progressbar"
            aria-valuemin="0"
            :aria-valuenow="Math.min(item.total, item.goal)"
            :aria-valuemax="item.goal"
            :aria-label="t(`editor.achievements.items.${item.key}.name`)"
            class="w-full h-2 rounded-full overflow-hidden bg-theme-background-1"
          >
            <div
              class="h-full rounded-full transition-all duration-500 bg-theme-text-1"
              :style="{ width: `${item.percent}%` }"
            />
          </div>
          <p class="text-xs text-right">
            {{
              item.completed
                ? t('editor.achievements.completed')
                : t('editor.achievements.progress', {
                    current: n(item.total),
                    goal: n(item.goal),
                  })
            }}
          </p>
        </div>
        <div class="flex flex-wrap justify-around gap-x-1 gap-y-3">
          <div
            v-for="tier in item.tiers"
            :key="tier.id"
            class="flex flex-col items-center gap-2 min-w-12"
          >
            <EditorAchievementBadge :item="tier" />
            <p class="text-xs">
              {{ t('editor.achievements.reward', { xp: tier.xp }) }}
            </p>
          </div>
        </div>
      </li>
    </ul>
  </FullModal>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useAbsoluteStore } from '@/store/absolute'
  import { ACHIEVEMENT_TIERS, useAchievements } from '@/use/achievements'

  const ABSOLUTE = useAbsoluteStore()

  const { t, n } = useI18n()
  const { list, unlocked } = useAchievements()

  const onClose = () => {
    ABSOLUTE.project.achievements = false
  }
</script>
