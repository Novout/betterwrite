<template>
  <div class="flex items-center w-full gap-5 wb-text my-2">
    <p
      class="px-3 py-1 rounded-full font-bold bg-theme-background-2 text-theme-text-2 shadow-lg w-24"
    >
      Alt
    </p>
    <p class="text-2xl">+</p>
    <InputText
      :model-value="props.insert.key"
      class="p-2 shadow-lg bg-theme-background-2 rounded-xl tracking-wider placeholder-theme-text-1 w-full"
      :placeholder="t('editor.preferences.shortcuts.inserts.key')"
      @keydown="onInputKey"
    />
    <p class="text-2xl">=</p>
    <InputText
      v-model="props.insert.value"
      class="p-2 shadow-lg bg-theme-background-2 rounded-xl tracking-wider placeholder-theme-text-1 w-full"
      :placeholder="t('editor.preferences.shortcuts.inserts.value')"
    />
    <div class="flex items-center gap-0 md:gap-2">
      <IconDelete
        v-motion
        :initial="{ opacity: 0, y: 30 }"
        :enter="{ opacity: 1, y: 0 }"
        :delay="50"
        class="w-7 h-7 wb-icon"
        :title="t('editor.preferences.shortcuts.inserts.remove')"
        @click.prevent.stop="remove"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useProjectStore } from '@/store/project'
  import { ProjectStateShortcutsInserts } from 'better-write-types'
  import { useI18n } from 'vue-i18n'
  import { useToast } from 'vue-toastification'
  import { captureKey, isKeyUsed } from '@/use/tools/inserts'

  const props = defineProps<{
    insert: ProjectStateShortcutsInserts
  }>()

  const PROJECT = useProjectStore()

  const { t } = useI18n()
  const toast = useToast()

  const remove = () => {
    PROJECT.shortcuts.inserts = PROJECT.shortcuts.inserts.filter(
      (insert) => insert !== props.insert,
    )
  }

  /** the field holds a single key: a shortcut is never left without one */
  const onInputKey = (e: KeyboardEvent) => {
    const capture = captureKey(e)

    if (capture.action === 'pass') return

    e.preventDefault()
    e.stopPropagation()

    if (capture.action !== 'set') return

    if (isKeyUsed(PROJECT.shortcuts.inserts, capture.key, props.insert)) {
      toast.warning(
        t('editor.preferences.shortcuts.inserts.duplicate', {
          key: capture.key,
        }),
      )
      return
    }

    props.insert.key = capture.key
  }
</script>
