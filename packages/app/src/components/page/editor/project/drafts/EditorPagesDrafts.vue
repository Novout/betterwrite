<template>
  <FullModal @close="onClose">
    <EditorAbsoluteHeader
      :title="t('editor.bar.chapter.drafts')"
      @close="onClose"
    />
    <div
      class="flex flex-col md:flex-row h-auto md:h-editor w-full mt-10 bg-theme-editor-creative-drafts-container-background shadow-xl"
    >
      <div
        class="flex flex-col wb-scroll overflow-y-auto bg-theme-editor-creative-drafts-container-list-background hover:bg-theme-editor-creative-drafts-container-list-background-hover active:bg-theme-editor-creative-drafts-container-list-background-active w-full md:w-72"
      >
        <h2
          class="flex items-center justify-center p-5 font-poppins h-20 font-semibold text-lg"
        >
          {{ t('editor.drafts.chapters') }}
        </h2>
        <button
          v-for="page in PROJECT.chapters"
          :key="page.id"
          type="button"
          class="flex flex-col items-center justify-center gap-1 py-6 px-3 w-full shadow cursor-pointer hover:bg-black-opacity text-lg font-bold"
          :class="{ 'bg-black-opacity': page.id === CONTEXT.id }"
          @click="onChapter(page)"
        >
          <span class="truncate max-w-full">{{ chapterName(page) }}</span>
          <span
            v-if="draftsOf(page) > 0"
            class="text-xs font-normal opacity-70"
          >
            {{ draftsOf(page) }} · {{ t('editor.bar.chapter.drafts') }}
          </span>
        </button>
      </div>
      <div
        class="flex border-b md:border-b-0 md:border-solid border-r-0 md:border-r border-theme-editor-creative-drafts-container-borders flex-col flex-1 w-auto p-5 wb-scroll overflow-y-auto"
      >
        <h2 class="font-xl font-bold">{{ t('editor.drafts.active') }}</h2>
        <EditorPagesDraftsItem
          :page="CONTEXT.$state"
          :main="true"
          :selected="!selected"
          @select="selected = null"
        />
        <div class="flex items-center w-full mt-5">
          <p class="font-xl font-bold mr-1">{{ t('editor.drafts.others') }}</p>
          <HeroIcon
            class="wb-icon"
            :title="t('editor.drafts.add')"
            :aria-label="t('editor.drafts.add')"
            @click="creative.draft().new()"
          >
            <IconAdd2 class="w-6 h-6" />
          </HeroIcon>
        </div>
        <EditorPagesDraftsItem
          v-for="(p, index) in PROJECT.getActuallyDrafts"
          :key="`${p.createdAt}-${index}`"
          :page="p"
          :main="false"
          :selected="selected === p"
          @select="selected = p"
        />
        <p
          v-if="PROJECT.getActuallyDrafts.length === 0"
          class="mt-3 text-sm opacity-70"
        >
          {{ t('editor.drafts.empty') }}
        </p>
      </div>
      <div
        v-motion
        :initial="{ opacity: 0, y: -30 }"
        :enter="{ opacity: 1, y: 0 }"
        :delay="300"
        class="flex flex-col justify-start gap-2 flex-1 w-auto text-lg p-2 overflow-y-auto wb-scroll"
      >
        <div class="flex flex-col items-center gap-1 my-10 md:my-4">
          <p v-if="selected" class="text-xs uppercase opacity-70">
            {{ t('editor.drafts.preview') }}
          </p>
          <h2 class="font-xl truncate max-w-full text-center font-bold text-xl">
            {{ preview.title }}
          </h2>
          <button
            v-if="selected"
            type="button"
            class="text-sm underline opacity-80 hover:opacity-100"
            @click="selected = null"
          >
            {{ t('editor.drafts.backToChapter') }}
          </button>
        </div>
        <EditorEntityDraftsInput
          v-for="(element, index) in preview.entities"
          :key="index"
          :entity="element"
        />
      </div>
    </div>
  </FullModal>
</template>

<script setup lang="ts">
  import { useProjectStore } from '@/store/project'
  import { activeName, chapterName, useCreativeType } from '@/use/type/creative'
  import { useI18n } from 'vue-i18n'
  import { useContextStore } from '@/store/context'
  import { useAbsoluteStore } from '@/store/absolute'
  import { useStorage } from '@/use/storage/storage'
  import { ContextState } from 'better-write-types'
  import { computed, ref, watch } from 'vue'

  const PROJECT = useProjectStore()
  const CONTEXT = useContextStore()
  const ABSOLUTE = useAbsoluteStore()

  const { t } = useI18n()
  const creative = useCreativeType()
  const storage = useStorage()

  /** draft shown on the right (null = the chapter itself) */
  const selected = ref<ContextState | null>(null)

  const preview = computed(() => {
    const page = selected.value ?? CONTEXT.$state

    return {
      title: selected.value ? page.title : activeName(page),
      entities: page.entities,
    }
  })

  // the selected draft was applied / deleted, or another chapter was opened
  watch(
    () => [CONTEXT.id, PROJECT.creative.drafts.length],
    () => {
      if (selected.value && !PROJECT.getActuallyDrafts.includes(selected.value))
        selected.value = null
    },
  )

  const draftsOf = (page: ContextState) =>
    PROJECT.creative.drafts.filter((d) => d.id === page.id).length

  const onChapter = async (page: ContextState) => {
    if (page.id === CONTEXT.id) return

    // flush the text being typed into the chapter that is being left
    await storage.normalize()

    CONTEXT.load(page)
  }

  const onClose = async () => {
    ABSOLUTE.pages.drafts = false
  }
</script>
