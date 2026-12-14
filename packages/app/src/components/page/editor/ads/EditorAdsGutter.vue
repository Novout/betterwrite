<template>
  <aside
    v-if="size && visible"
    class="bw-ads-gutter absolute z-0 flex flex-col items-center pointer-events-none"
    :style="{
      top: `${AD_MARGIN}px`,
      left: `${offset}px`,
      width: `${size.width}px`,
    }"
    :aria-label="t('editor.ads.label')"
  >
    <span class="text-2xs uppercase tracking-wide opacity-50 wb-text mb-1">
      {{ t('editor.ads.label') }}
    </span>
    <!-- a new <ins> per size / ads choice: AdSense units can't be resized
         or re-targeted after filling -->
    <ins
      :key="`${size.width}x${size.height}-${consent.ads.value}`"
      ref="unit"
      class="adsbygoogle pointer-events-auto"
      :style="{
        display: 'inline-block',
        width: `${size.width}px`,
        height: `${size.height}px`,
      }"
      :data-ad-client="ads.client"
      :data-ad-slot="ads.slot(side)"
      :data-adtest="ads.test ? 'on' : undefined"
    />
  </aside>
</template>

<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
  } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useDebounceFn } from '@vueuse/core'
  import { useAbsoluteStore } from '@/store/absolute'
  import { useProjectStore } from '@/store/project'
  import { useEnv } from '@/use/env'
  import { AD_MARGIN, AdSide, AdSize, useAds } from '@/use/ads'
  import { useConsent } from '@/use/consent'

  const props = defineProps<{
    side: AdSide
  }>()

  const ABSOLUTE = useAbsoluteStore()
  const PROJECT = useProjectStore()

  const ads = useAds()
  const consent = useConsent()
  const env = useEnv()
  const { t } = useI18n()

  const size = ref<AdSize>()
  const offset = ref(0)
  const unit = ref<HTMLElement>()

  // never place an ad under the app's own floating UI (policy: ads must not
  // be obscured) — the voice typing panel floats on the right side
  const visible = computed(
    () =>
      ads.enabled(props.side) &&
      // nothing is loaded or requested before the user decides
      !!consent.ads.value &&
      !env.isEmptyProject(PROJECT.name) &&
      !(props.side === 'right' && ABSOLUTE.tools.speechRecognition),
  )

  let main: HTMLElement | null = null
  let observer: ResizeObserver | null = null

  /** free background between the editor and the edge of <main> */
  const measure = () => {
    const editor = document.getElementById('editor-base')
    if (!main || !editor) return (size.value = undefined)

    const m = main.getBoundingClientRect()
    const e = editor.getBoundingClientRect()

    const free = props.side === 'left' ? e.left - m.left : m.right - e.right
    const fitted = ads.fit(free, Math.min(m.height, window.innerHeight))

    // keep the same unit while it still fits (no needless re-requests)
    if (fitted?.width !== size.value?.width) size.value = fitted

    if (size.value) {
      const center = (free - size.value.width) / 2
      offset.value = props.side === 'left' ? center : m.width - free + center
    }
  }

  // resizing fires many times: only settle on the final layout
  const remeasure = useDebounceFn(measure, 250)

  // fill the unit once it is in the DOM (and again for a new size)
  watch(
    [size, visible, consent.ads],
    async ([current, show]) => {
      if (!current || !show) return

      if (!(await ads.load())) return

      await nextTick()
      if (
        unit.value &&
        !unit.value.dataset.adsbygoogleStatus &&
        consent.ads.value
      )
        ads.request(consent.ads.value)
    },
    { flush: 'post' },
  )

  onMounted(() => {
    main = document.getElementById('editor-main')

    observer = new ResizeObserver(remeasure)
    if (main) observer.observe(main)

    const editor = document.getElementById('editor-base')
    if (editor) observer.observe(editor)

    window.addEventListener('resize', remeasure)
    measure()
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    window.removeEventListener('resize', remeasure)
  })
</script>

<style>
  /* AdSense marks units it couldn't fill: hide the empty box and its label
     (no ad = only the plain background, as before) */
  .bw-ads-gutter:has(ins.adsbygoogle[data-ad-status='unfilled']) {
    display: none;
  }
</style>
