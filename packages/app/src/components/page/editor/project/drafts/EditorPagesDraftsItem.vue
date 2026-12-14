<template>
  <div
    v-motion
    :initial="{ opacity: 0, y: 100 }"
    :enter="{ opacity: 1, y: 0 }"
    class="flex justify-between items-center gap-2 bg-theme-editor-creative-drafts-container-item-background hover:bg-theme-editor-creative-drafts-container-item-background-hover active:bg-theme-editor-creative-drafts-container-item-background-active w-full p-1 shadow my-2 border-l-4"
    :class="
      selected
        ? 'border-theme-editor-creative-drafts-container-borders'
        : 'border-transparent'
    "
  >
    <input
      v-if="edit"
      ref="input"
      v-model="draft"
      type="text"
      :aria-label="t('editor.drafts.rename')"
      class="flex-1 min-w-0 px-1 bg-transparent border border-theme-editor-creative-drafts-container-borders outline-none text-theme-editor-creative-drafts-container-item-text"
      @keydown.enter.prevent="commit"
      @keydown.esc.prevent.stop="cancel"
      @blur="commit"
    />
    <div
      v-else
      :title="title"
      class="flex-1 min-w-0 cursor-pointer truncate text-theme-editor-creative-drafts-container-item-text"
      @click="emit('select')"
    >
      {{ title }}
    </div>
    <div class="flex gap-2 items-center">
      <ButtonSet
        v-if="!main"
        :title="t('editor.drafts.apply')"
        :aria-label="t('editor.drafts.apply')"
        @click="creative.draft().set(props.page)"
      >
        <IconYes class="w-5 h-5" />
      </ButtonSet>
      <ButtonSet
        v-if="!main"
        :title="t('editor.drafts.reset')"
        :aria-label="t('editor.drafts.reset')"
        @click="creative.draft().reset(props.page)"
      >
        <IconReload class="w-5 h-5" />
      </ButtonSet>
      <!-- the chapter name is its heading (edited in the editor itself) -->
      <ButtonSet
        v-if="!main"
        :title="t('editor.drafts.rename')"
        :aria-label="t('editor.drafts.rename')"
        @mousedown.prevent
        @click="edit ? commit() : start()"
      >
        <IconEdit class="w-5 h-5" />
      </ButtonSet>
      <ButtonSet
        v-if="!main"
        :title="t('editor.drafts.delete')"
        :aria-label="t('editor.drafts.delete')"
        @click="creative.draft().delete(props.page)"
      >
        <IconDelete class="w-5 h-5" />
      </ButtonSet>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ContextState } from 'better-write-types'
  import { chapterName, useCreativeType } from '@/use/type/creative'
  import { computed, ref, nextTick } from 'vue'
  import { useI18n } from 'vue-i18n'

  const props = defineProps({
    page: {
      required: true,
      type: Object as () => ContextState,
    },
    main: {
      required: true,
      type: Boolean,
    },
    selected: {
      required: false,
      type: Boolean,
      default: false,
    },
  })

  const emit = defineEmits(['select'])

  const creative = useCreativeType()
  const { t } = useI18n()

  const input = ref<HTMLInputElement | null>(null)
  const edit = ref<boolean>(false)
  /** text being typed (the stored title only changes on commit) */
  const draft = ref<string>('')

  /** the active chapter shows its heading, drafts their own (editable) title */
  const title = computed(() =>
    props.main ? chapterName(props.page) : props.page.title,
  )

  const start = async () => {
    draft.value = title.value
    edit.value = true

    await nextTick()

    input.value?.focus()
    input.value?.select()
  }

  // Enter, blur and the pencil button all end here; only the first call saves
  const commit = () => {
    if (!edit.value) return
    edit.value = false

    const value = draft.value.trim()
    if (!value || value === title.value) return

    creative.draft().updateTitle(props.page, props.main, value)
  }

  const cancel = () => {
    edit.value = false
  }
</script>
