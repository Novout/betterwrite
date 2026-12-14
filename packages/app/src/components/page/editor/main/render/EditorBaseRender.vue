<template>
  <div class="flex-1">
    <EditorBaseRenderFinder v-if="ABSOLUTE.shortcuts.finder" />
    <EditorBaseRenderSwitcher v-else-if="ABSOLUTE.shortcuts.switcher" />
    <EditorBaseRenderDefault v-else />
  </div>
</template>

<script setup lang="ts">
  import { useAbsoluteStore } from '@/store/absolute'

  const ABSOLUTE = useAbsoluteStore()
</script>

<style>
  /* matches of Find / Replace (render shown while the panel is open) */
  .wb-search-render mark.wb-search-match {
    color: var(--theme-editor-render-finder-text);
    background-color: var(--theme-editor-render-finder-background);
    border-radius: 2px;
  }

  .wb-search-render mark.wb-search-match[data-current] {
    outline: 2px solid currentColor;
    outline-offset: 1px;
  }
</style>
