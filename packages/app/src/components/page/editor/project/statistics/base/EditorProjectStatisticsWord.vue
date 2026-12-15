<template>
  <div
    v-motion
    :initial="{ opacity: 0, y: 10 }"
    :enter="{ opacity: 1, y: 0 }"
    :delay="300"
    class="flex flex-1 flex-col w-full p-3 shadow-lg"
  >
    <div class="flex gap-5 justify-around flex-wrap w-full items-center">
      <div class="flex">
        <h2 class="font-bold font-poppins text-lg mr-5">
          {{ t('editor.addons.statistics.repeated') }}
        </h2>
        <InputSelect v-model="chapter" :arr="names" />
      </div>
      <div class="flex">
        <h2 class="font-bold font-poppins text-lg mr-5">
          {{ t('editor.addons.statistics.min') }}
        </h2>
        <InputNumber v-model="min" :min="1" />
      </div>
    </div>
    <div class="flex flex-row justify-around flex-wrap w-full mt-5">
      <div
        v-for="obj in bests"
        :key="obj[0]"
        class="flex flex-1 flex-col justify-center items-center p-1 text-2xl min-w-40"
      >
        <p class="truncate p-0.5 border-b-2 border-theme-border-1 max-w-xl">
          {{ obj[0] }}
        </p>
        <p>{{ obj[1] }}</p>
      </div>
    </div>
    <div class="flex max-h-72 wb-scroll overflow-y-auto flex-col w-full mt-5">
      <div
        v-for="obj in words"
        :key="obj[0]"
        class="flex justify-between items-center p-1 w-full"
      >
        <p class="truncate p-0.5">{{ obj[0] }}</p>
        <p>{{ obj[1] }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useProjectStore } from '@/store/project'
  import { chapterNames, wordOccurrences } from '@/use/statistics'
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'

  const PROJECT = useProjectStore()

  const { t } = useI18n()

  const BESTS = 5

  const min = ref(3)
  const selected = ref(0)

  const names = computed(() => chapterNames(PROJECT.chapters))

  const chapter = computed({
    get: () => names.value[selected.value] ?? '',
    set: (name: string) => {
      selected.value = names.value.indexOf(name)
    },
  })

  const occurrences = computed(() => {
    const page = PROJECT.chapters[selected.value]

    return page ? wordOccurrences(page, min.value) : []
  })

  const bests = computed(() => occurrences.value.slice(0, BESTS))
  const words = computed(() => occurrences.value.slice(BESTS))
</script>
