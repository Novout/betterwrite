<template>
  <FullModal :title="t('editor.bar.project.statistics')" @close="onClose">
    <div class="flex font-raleway justify-start flex-col flex-wrap gap-5">
      <div class="flex flex-wrap flex-col md:flex-row w-full">
        <EditorProjectStatisticsBase />
        <EditorProjectStatisticsImpact v-if="project.isCreativeProject()" />
      </div>
      <EditorProjectStatisticsWord />
    </div>
  </FullModal>
</template>

<script setup lang="ts">
  import { useAbsoluteStore } from '@/store/absolute'
  import { useProject } from '@/use/project'
  import { useStorage } from '@/use/storage/storage'
  import { onMounted } from 'vue'
  import { useI18n } from 'vue-i18n'

  const ABSOLUTE = useAbsoluteStore()
  const project = useProject()
  const storage = useStorage()

  const { t } = useI18n()

  // text still being typed only reaches the project when a block is saved
  onMounted(() => storage.normalize())

  const onClose = () => {
    ABSOLUTE.project.statistics = false
  }
</script>
