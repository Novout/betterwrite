<template>
  <div
    :class="[
      !EDITOR.styles.base.backgroundData
        ? 'bg-theme-editor-full-background hover:bg-theme-editor-full-background-hover active:bg-theme-editor-full-background-active'
        : 'aspect-video',
      EDITOR.styles.base.backgroundCoverAttribute ? 'bg-cover' : '',
      EDITOR.styles.base.backgroundBlur ? 'bg-custom-blur' : '',
      EDITOR.styles.base.backgroundGrayscale ? 'bg-custom-grayscale' : '',
      EDITOR.styles.base.backgroundSaturate ? 'bg-custom-saturate' : '',
      EDITOR.styles.base.backgroundSepia ? 'bg-custom-sepia' : '',
    ]"
    :style="[
      EDITOR.styles.base.backgroundData
        ? { backgroundImage: `url(${EDITOR.styles.base.backgroundData})` }
        : {},
    ]"
    class="absolute w-full h-screen"
  />
  <section class="flex flex-col w-full z-10 bg-transparent">
    <EditorBaseHeader />
    <section class="flex flex-col md:flex-row w-full">
      <EditorAside />
      <main id="editor-main" class="relative flex justify-center w-full">
        <!-- ads only in the background gutters beside the editor -->
        <EditorAdsGutter side="left" />
        <EditorBase />
        <EditorAdsGutter side="right" />
      </main>
    </section>
  </section>
  <ProviderEditor />
</template>

<script setup lang="ts">
  import { useEditorStore } from '@/store/editor'
  import { useEditor } from '@/use/editor'
  import { usePresence } from '@/use/presence'
  import { useConsent } from '@/use/consent'
  import { useGamificationTracker } from '@/use/gamification-tracker'

  const editor = useEditor()
  const presence = usePresence()
  const gamification = useGamificationTracker()

  const EDITOR = useEditorStore()

  editor.init()
  presence.init()
  gamification.init()

  // terms of use / ads choice (modal shows until answered)
  void useConsent().load()
</script>
