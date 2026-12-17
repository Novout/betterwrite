<template>
  <div
    role="img"
    :title="label"
    :aria-label="label"
    class="relative flex flex-shrink-0 items-center justify-center w-11 h-11 wb-text"
    :class="props.item.unlockedAt ? '' : 'opacity-40'"
  >
    <component
      :is="frames[props.item.tier]"
      aria-hidden="true"
      class="absolute inset-0 w-full h-full text-theme-text-1 fill-theme-background-1"
      :class="props.item.unlockedAt ? '' : '[stroke-dasharray:4_3]'"
    />
    <component :is="icons[props.item.key]" class="relative w-6 h-6" />
    <span
      class="absolute -bottom-1.5 rounded-full px-1.5 font-poppins font-bold text-2xs leading-4 bg-theme-text-1 text-theme-background-1"
    >
      {{ TIER_LABELS[props.item.tier] }}
    </span>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { Component } from 'vue'
  import { useI18n } from 'vue-i18n'
  import {
    type AchievementKey,
    type AchievementTier,
    TIER_LABELS,
  } from '@/use/achievements'
  import IconAnnotation from '@/components/icons/IconAnnotation.vue'
  import IconChapter from '@/components/icons/IconChapter.vue'
  import IconExport from '@/components/icons/IconExport.vue'
  import IconFolderOpen from '@/components/icons/IconFolderOpen.vue'
  import IconImage from '@/components/icons/IconImage.vue'
  import IconParagraph from '@/components/icons/IconParagraph.vue'
  import IconTimeline from '@/components/icons/IconTimeline.vue'
  import IconWriteStylus from '@/components/icons/IconWriteStylus.vue'
  import IconBadgeTierOne from '@/components/icons/IconBadgeTierOne.vue'
  import IconBadgeTierTwo from '@/components/icons/IconBadgeTierTwo.vue'
  import IconBadgeTierThree from '@/components/icons/IconBadgeTierThree.vue'
  import IconBadgeTierFour from '@/components/icons/IconBadgeTierFour.vue'
  import IconBadgeTierFive from '@/components/icons/IconBadgeTierFive.vue'

  const props = defineProps<{
    item: AchievementTier & { unlockedAt: number }
  }>()

  const { t, n } = useI18n()

  const icons: Record<AchievementKey, Component> = {
    projects: IconFolderOpen,
    words: IconWriteStylus,
    paragraphs: IconParagraph,
    chapters: IconChapter,
    images: IconImage,
    annotations: IconAnnotation,
    days: IconTimeline,
    exports: IconExport,
  }

  /** a frame for each tier (I to V), more elaborate as the tier goes up */
  const frames: Component[] = [
    IconBadgeTierOne,
    IconBadgeTierTwo,
    IconBadgeTierThree,
    IconBadgeTierFour,
    IconBadgeTierFive,
  ]

  const label = computed(() => {
    const { key, tier, goal, unlockedAt } = props.item
    const path = `editor.achievements.items.${key}`
    const name = `${t(`${path}.name`)} ${TIER_LABELS[tier]}`
    const text = `${name}: ${t(`${path}.description`, { goal: n(goal) }, goal)}`

    return unlockedAt ? text : `${text} (${t('editor.achievements.locked')})`
  })
</script>
