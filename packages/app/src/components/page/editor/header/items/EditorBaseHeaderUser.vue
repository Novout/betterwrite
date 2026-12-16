<template>
  <Menu as="div" class="relative">
    <MenuButton
      class="flex justify-center items-center rounded-full w-8"
      :title="t('editor.gamification.level', { level: progress.level })"
      :aria-label="t('editor.gamification.level', { level: progress.level })"
    >
      <div class="rounded-full wb-icon w-8 shadow-xl">
        <IconUser class="h-8 w-8" />
      </div>
    </MenuButton>
    <MenuItems
      v-motion
      :initial="{ opacity: 0, y: -10 }"
      :enter="{
        opacity: 1,
        y: 0,
        transition: {
          delay: 0,
          duration: 300,
        },
      }"
      class="absolute rounded font-raleway p-4 flex flex-col gap-5 right-0 w-72 bg-theme-background-3 shadow-xl"
    >
      <section class="wb-text flex flex-col gap-2">
        <div class="flex items-end justify-between">
          <h2 class="font-poppins font-bold text-lg">
            {{ t('editor.gamification.level', { level: progress.level }) }}
          </h2>
          <p class="text-xs">
            {{
              t('editor.gamification.xp', {
                current: progress.current,
                needed: progress.needed,
              })
            }}
          </p>
        </div>
        <div
          role="progressbar"
          aria-valuemin="0"
          :aria-valuenow="progress.current"
          :aria-valuemax="progress.needed"
          :aria-label="t('editor.gamification.progress')"
          class="w-full h-3 rounded-full overflow-hidden bg-theme-background-1"
        >
          <div
            class="h-full rounded-full transition-all duration-500 bg-theme-text-1"
            :style="{ width: `${progress.percent}%` }"
          />
        </div>
      </section>
      <section class="wb-text flex flex-col gap-2">
        <div class="flex items-end justify-between">
          <h2 class="font-poppins font-bold">
            {{ t('editor.achievements.title') }}
          </h2>
          <p class="text-xs">
            {{
              t('editor.achievements.summary', {
                current: unlocked.length,
                total: ACHIEVEMENT_TIERS.length,
              })
            }}
          </p>
        </div>
        <div v-if="unlocked.length" class="flex gap-2 mb-2">
          <EditorAchievementBadge
            v-for="item in unlocked.slice(0, 5)"
            :key="item.id"
            :item="item"
          />
        </div>
        <MenuItem>
          <button
            type="button"
            class="w-full rounded py-1 text-sm font-bold bg-theme-background-1 hover:opacity-80"
            @click="ABSOLUTE.project.achievements = true"
          >
            {{ t('editor.achievements.all') }}
          </button>
        </MenuItem>
      </section>
      <MenuItem>
        <div
          class="wb-text w-full text-xs flex flex-col text-center items-center justify-center"
        >
          <router-link to="/terms-of-use" class="font-bold cursor-pointer">{{
            t('editor.bar.help.terms')
          }}</router-link>
          <p>&</p>
          <router-link to="/privacy" class="font-bold cursor-pointer">{{
            t('editor.bar.help.privacy')
          }}</router-link>
        </div>
      </MenuItem>
    </MenuItems>
  </Menu>
</template>

<script setup lang="ts">
  import { useAbsoluteStore } from '@/store/absolute'
  import { ACHIEVEMENT_TIERS, useAchievements } from '@/use/achievements'
  import { useGamification } from '@/use/gamification'
  import { useI18n } from 'vue-i18n'

  const { t } = useI18n()
  const ABSOLUTE = useAbsoluteStore()
  const { progress } = useGamification()
  const { unlocked } = useAchievements()
</script>
