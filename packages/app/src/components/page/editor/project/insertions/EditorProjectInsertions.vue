<template>
  <FullModal @close="onClose">
    <EditorAbsoluteHeader
      class="pl-5"
      :title="t('editor.preferences.shortcuts.inserts.title')"
      @close="onClose"
    />
    <h2 class="mt-10 break-words text-base sm:text-lg">
      {{ t('editor.preferences.shortcuts.inserts.description') }}
    </h2>
    <div class="flex flex-col gap-2 w-full px-2">
      <EditorProjectInsertionsAdd />
      <draggable :list="PROJECT.shortcuts.inserts" :item-key="keyOf">
        <template #item="{ element }">
          <EditorProjectInsertionsItem :insert="element" />
        </template>
      </draggable>
    </div>
  </FullModal>
</template>

<script setup lang="ts">
  import { useAbsoluteStore } from '@/store/absolute'
  import { useProjectStore } from '@/store/project'
  import { ProjectStateShortcutsInserts } from 'better-write-types'
  import { useI18n } from 'vue-i18n'
  import draggable from 'vuedraggable'

  const ABSOLUTE = useAbsoluteStore()
  const PROJECT = useProjectStore()

  const { t } = useI18n()

  // inserts have no id: each one gets a stable key while the modal is open
  // (the key letter can be edited, so it can not be used)
  const keys = new WeakMap<ProjectStateShortcutsInserts, number>()
  let next = 0

  const keyOf = (insert: ProjectStateShortcutsInserts) => {
    if (!keys.has(insert)) keys.set(insert, next++)

    return keys.get(insert)!
  }

  const onClose = () => {
    ABSOLUTE.project.insertions = false
  }
</script>
