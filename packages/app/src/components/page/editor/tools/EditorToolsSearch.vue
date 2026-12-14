<template>
  <div
    ref="panel"
    v-provider-close
    v-provider-arrows
    :esc="onClose"
    :up="search.previous"
    :down="search.next"
    role="dialog"
    :aria-label="title"
    class="fixed bg-rgba-blur z-50 w-72 p-2 rounded shadow-2xl"
    :class="
      replace
        ? 'text-theme-editor-extras-switcher-text bg-theme-editor-extras-switcher-background'
        : 'text-theme-editor-extras-finder-text bg-theme-editor-extras-finder-background'
    "
    :style="style"
  >
    <div class="flex flex-col w-full gap-1">
      <div class="flex items-center justify-between w-full cursor-move">
        <span class="font-poppins text-sm truncate">{{ title }}</span>
        <button
          type="button"
          class="wb-icon"
          :title="t('editor.tools.search.close')"
          :aria-label="t('editor.tools.search.close')"
          @click.prevent="onClose"
        >
          <IconClose class="h-5 w-5" />
        </button>
      </div>

      <div class="flex items-center gap-1">
        <input
          ref="entry"
          v-model="search.state.entry"
          class="flex-1 min-w-0 bg-transparent border px-1"
          :class="
            replace
              ? 'border-theme-editor-extras-switcher-border placeholder-theme-editor-extras-switcher-text'
              : 'border-theme-editor-extras-finder-border placeholder-theme-editor-extras-finder-text'
          "
          :placeholder="t('editor.tools.search.find')"
          :aria-label="t('editor.tools.search.find')"
          @input="search.search()"
          @keydown.enter.exact.prevent="search.next"
          @keydown.shift.enter.prevent="search.previous"
        />
        <button
          type="button"
          class="px-1 text-sm font-bold rounded border"
          :class="toggleClass(search.state.caseSensitive)"
          :title="t('editor.tools.search.caseSensitive')"
          :aria-label="t('editor.tools.search.caseSensitive')"
          :aria-pressed="search.state.caseSensitive"
          @click="search.toggle('caseSensitive')"
        >
          Aa
        </button>
        <button
          type="button"
          class="px-1 text-sm font-bold rounded border underline"
          :class="toggleClass(search.state.wholeWord)"
          :title="t('editor.tools.search.wholeWord')"
          :aria-label="t('editor.tools.search.wholeWord')"
          :aria-pressed="search.state.wholeWord"
          @click="search.toggle('wholeWord')"
        >
          ab
        </button>
      </div>

      <input
        v-if="replace"
        v-model="search.state.output"
        class="bg-transparent border border-theme-editor-extras-switcher-border px-1 placeholder-theme-editor-extras-switcher-text"
        :placeholder="t('editor.tools.search.replace')"
        :aria-label="t('editor.tools.search.replace')"
        @keydown.enter.exact.prevent="search.replaceCurrent"
        @keydown.ctrl.enter.prevent="search.replaceAll"
        @keydown.meta.enter.prevent="search.replaceAll"
      />

      <div class="flex items-center justify-between gap-2">
        <span class="font-poppins text-sm" aria-live="polite">
          <template v-if="search.empty.value">
            {{ t('editor.tools.search.none') }}
          </template>
          <template v-else-if="search.total.value">
            {{
              t('editor.tools.search.position', {
                position: search.position.value,
                total: search.total.value,
              })
            }}
          </template>
        </span>
        <div class="flex items-center">
          <button
            type="button"
            class="wb-icon"
            :disabled="!search.total.value"
            :title="t('editor.tools.search.previous')"
            :aria-label="t('editor.tools.search.previous')"
            @click="search.previous"
          >
            <IconUp class="h-5 w-5" />
          </button>
          <button
            type="button"
            class="wb-icon"
            :disabled="!search.total.value"
            :title="t('editor.tools.search.next')"
            :aria-label="t('editor.tools.search.next')"
            @click="search.next"
          >
            <IconDown class="h-5 w-5" />
          </button>
        </div>
      </div>

      <div v-if="replace" class="flex flex-wrap items-center gap-1 text-sm">
        <button
          type="button"
          class="px-2 py-0.5 rounded border border-theme-editor-extras-switcher-border disabled:opacity-40"
          :disabled="!search.total.value"
          :title="t('editor.tools.search.replaceOneHint')"
          @click="search.replaceCurrent"
        >
          {{ t('editor.tools.search.replaceOne') }}
        </button>
        <button
          type="button"
          class="px-2 py-0.5 rounded border border-theme-editor-extras-switcher-border disabled:opacity-40"
          :disabled="!search.total.value"
          :title="t('editor.tools.search.replaceAllHint')"
          @click="search.replaceAll"
        >
          {{ t('editor.tools.search.replaceAll') }}
        </button>
        <button
          v-if="search.state.undo"
          type="button"
          class="px-2 py-0.5 rounded border border-theme-editor-extras-switcher-border ml-auto"
          @click="search.undo"
        >
          {{ t('editor.tools.search.undo') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useDraggable } from '@vueuse/core'
  import { useAbsoluteStore } from '@/store/absolute'
  import { useExternalsStore } from '@/store/externals'
  import { useTextSearch } from '@/use/tools/text-search'

  const props = defineProps<{
    /** Find & Replace (switcher) instead of Find (finder) */
    replace?: boolean
  }>()

  const ABSOLUTE = useAbsoluteStore()
  const EXTERNALS = useExternalsStore()
  const { t } = useI18n()

  const search = useTextSearch(props.replace ? 'switcher' : 'finder')

  const title = computed(() =>
    t(
      props.replace
        ? 'editor.bar.assistants.swapper'
        : 'editor.bar.assistants.finder',
    ),
  )

  const panel = ref<HTMLElement | null>(null)
  const entry = ref<HTMLInputElement | null>(null)

  const { style } = useDraggable(panel, {
    initialValue: {
      x: window.innerWidth / 2 - 144,
      y: window.innerHeight / 2,
    },
    // typing / clicking inside the fields and buttons must not drag
    onStart: (_, event) => {
      const target = event.target as HTMLElement
      if (target.closest('input, button')) return false
    },
  })

  const toggleClass = (active: boolean) =>
    active ? 'opacity-100 border-current' : 'opacity-50 border-transparent'

  const onClose = () => {
    search.close()

    if (props.replace) ABSOLUTE.shortcuts.switcher = false
    else ABSOLUTE.shortcuts.finder = false
  }

  const external = EXTERNALS[props.replace ? 'switcher' : 'finder']

  /** text from Ctrl+F / Ctrl+H (selection), also while the panel is open */
  const applySeed = async () => {
    const seed = external.seed
    external.seed = ''

    if (seed) {
      search.state.entry = seed
      await search.search()
    }

    entry.value?.focus()
    entry.value?.select()
  }

  watch(
    () => external.seed,
    (seed) => {
      if (seed) applySeed()
    },
  )

  onMounted(() => {
    // the render shown while searching starts without highlights
    search.reset()

    applySeed()
  })
</script>
