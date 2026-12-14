<template>
  <div class="flex flex-row justify-center px-4 md:px-14 w-full py-2 text-lg">
    <EntityTypeShow :type="entity.type" />
    <div
      class="wb-search-render w-full px-1 md:px-5 relative text-justify text-theme-editor-entity-text hover:text-theme-editor-entity-text-hover active:text-theme-editor-entity-text-active"
      :style="{
        whiteSpace: 'pre-line',
        textIndent: '2rem',
        fontFamily: EDITOR.styles.text.fontFamily,
        fontWeight: EDITOR.styles.text.fontWeight,
        fontSize: `${EDITOR.styles.text.fontSize}px`,
      }"
      v-html="html"
    />
  </div>
</template>

<script setup lang="ts">
  import { useEditorStore } from '@/store/editor'
  import { useContextStore } from '@/store/context'
  import { useExternalsStore } from '@/store/externals'
  import { highlight, isSearchable } from '@/use/tools/search'
  import { Entity } from 'better-write-types'
  import { computed } from 'vue'

  const EDITOR = useEditorStore()
  const CONTEXT = useContextStore()
  const EXTERNALS = useExternalsStore()

  const props = defineProps<{
    entity: Entity
    index: number
  }>()

  const html = computed(() => {
    if (!isSearchable(props.entity)) return ''

    const { value, options, current } = EXTERNALS.switcher

    const selected =
      current &&
      current.chapter === CONTEXT.id &&
      current.entity === props.index
        ? current.occurrence
        : -1

    return highlight(props.entity.raw, value, options, selected)
  })
</script>
