<template>
  <div class="flex items-center w-full gap-5 wb-text my-6">
    <InputText
      v-model="state.key"
      class="p-2 shadow-lg bg-theme-background-2 rounded-xl tracking-wider placeholder-theme-text-1 w-full"
      :placeholder="t('editor.preferences.shortcuts.inserts.key')"
      @keydown="onInputKey"
    />
    <InputText
      v-model="state.value"
      class="p-2 shadow-lg bg-theme-background-2 rounded-xl tracking-wider placeholder-theme-text-1 w-full"
      :placeholder="t('editor.preferences.shortcuts.inserts.value')"
      @keyup.enter="add"
    />
    <IconAdd
      class="w-18 h-18 wb-icon"
      :title="t('editor.preferences.shortcuts.inserts.add')"
      @click.prevent.stop="add"
    />
  </div>
</template>

<script setup lang="ts">
  import { reactive } from 'vue'
  import { useProjectStore } from '@/store/project'
  import { useI18n } from 'vue-i18n'
  import { useToast } from 'vue-toastification'
  import { captureKey, isKeyUsed, normalizeKey } from '@/use/tools/inserts'

  const PROJECT = useProjectStore()

  const { t } = useI18n()
  const toast = useToast()

  const state = reactive({
    key: '',
    value: '',
  })

  const add = () => {
    const key = normalizeKey(state.key)

    if (!key || !state.value) return

    if (isKeyUsed(PROJECT.shortcuts.inserts, key)) {
      toast.warning(
        t('editor.preferences.shortcuts.inserts.duplicate', { key }),
      )
      return
    }

    PROJECT.shortcuts.inserts.unshift({ key, value: state.value })

    state.key = ''
    state.value = ''
  }

  const onInputKey = (e: KeyboardEvent) => {
    const capture = captureKey(e)

    if (capture.action === 'pass') return

    e.preventDefault()
    e.stopPropagation()

    if (capture.action === 'clear') state.key = ''
    if (capture.action === 'set') state.key = capture.key
  }
</script>
