<template>
  <div
    id="tools-speech-recognition"
    ref="spc"
    v-motion
    :initial="{ opacity: 0 }"
    :enter="{ opacity: 1 }"
    :delay="0"
    class="flex flex-col z-50 bg-rgba-blur bg-theme-background-3 absolute right-0 m-5 p-2 shadow-lg w-72 transform -translate-y-1/2 top-1/2"
  >
    <div class="flex items-center justify-center w-full">
      <div
        :class="[listening ? 'bg-theme-background-3' : 'bg-theme-text-1']"
        class="transition-colors rounded-full shadow-lg p-2 cursor-pointer flex-shrink-0"
      >
        <IconMicrophone
          class="text-theme-background-1 transition-colors w-7 h-7 md:(w-8 h-8)"
          @click.prevent.stop="
            plugin.emit('plugin-voice-start', {
              lang,
              deviceId: selectedDeviceId,
            })
          "
        />
      </div>
      <!-- min-w-0: flex items default to min-width:auto, so a long microphone
         name stretched the whole modal instead of being truncated -->
      <div
        class="flex items-end justify-between flex-col ml-5 flex-1 min-w-0 gap-1"
      >
        <div class="flex items-center justify-end w-full">
          <IconClose
            class="wb-icon w-8 h-8"
            @click.prevent.stop="plugin.emit('plugin-voice-stop')"
          />
        </div>
        <div class="flex w-full min-w-0">
          <InputSelect
            v-model="selectedMicLabel"
            class="wb-text w-full min-w-0"
            :arr="micLabels"
          />
        </div>
        <div class="flex w-full min-w-0">
          <InputSelect
            v-model="lang"
            class="wb-text w-full min-w-0"
            :arr="VueI18nAllISO"
          />
        </div>
      </div>
    </div>
    <!-- status: what is heard + errors, so a working microphone is never
         mistaken for a broken one (and failures are not silent) -->
    <div
      class="mt-2 px-1 text-xs wb-text break-words"
      role="status"
      aria-live="polite"
    >
      <p
        :class="[
          status.state === 'error' ? 'text-red-400' : 'opacity-75',
          status.state === 'listening' ? 'animate-pulse' : '',
        ]"
      >
        {{ t(status.message) }}
      </p>
      <p v-if="status.heard" class="mt-1 italic line-clamp-3">
        <span class="opacity-60 not-italic">{{
          t('editor.tools.speechRecognition.status.heard')
        }}</span>
        “{{ status.heard }}”
      </p>
      <p v-if="status.notice" class="mt-1 text-amber-400">
        {{ t(status.notice) }}
      </p>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import useEmitter from '@/use/emitter'
  import { VueI18nAllISO, VueI18nLocales } from 'better-write-languages'
  import { usePlugin } from 'better-write-plugin-core'
  import { onBeforeUnmount, onMounted, ref, computed } from 'vue'
  import { useDevicesList } from '@vueuse/core'
  import { useI18n } from 'vue-i18n'

  const plugin = usePlugin()
  const emitter = useEmitter()
  const { t, locale } = useI18n()

  // audio only: `requestPermissions` defaults to audio + video and asked for
  // camera access for no reason
  const { audioInputs } = useDevicesList({
    requestPermissions: true,
    constraints: { audio: true },
  })

  const defaultMic = computed(() =>
    t('editor.tools.speechRecognition.defaultMic'),
  )

  // InputSelect works with strings: show names, keep the deviceId apart
  const microphones = computed(() =>
    audioInputs.value
      .filter((d) => d.deviceId && d.deviceId !== 'default')
      .map((d, i) => ({
        deviceId: d.deviceId,
        label:
          d.label ||
          `${t('editor.tools.speechRecognition.unknownMic')} ${i + 1}`,
      })),
  )

  const micLabels = computed(() => [
    defaultMic.value,
    ...microphones.value.map((m) => m.label),
  ])

  const selectedMicLabel = ref<string>(defaultMic.value)

  const selectedDeviceId = computed(
    () =>
      microphones.value.find((m) => m.label === selectedMicLabel.value)
        ?.deviceId,
  )

  // dictation language follows the app language
  const appIso = VueI18nLocales.find(({ code }) => code === locale.value)?.iso
  const lang = ref<string>(
    appIso && VueI18nAllISO.includes(appIso) ? appIso : VueI18nAllISO[0],
  )

  const listening = ref<boolean>(false)

  interface VoiceStatus {
    state: 'idle' | 'starting' | 'listening' | 'error'
    message: string
    heard?: string
    notice?: string
  }

  const status = ref<VoiceStatus>({
    state: 'idle',
    message: 'editor.tools.speechRecognition.status.idle',
  })

  const onStatus = (value: VoiceStatus) => {
    status.value = value
  }

  // plugin bus → app bus (text blocks listen on the app emitter)
  const onMutate = (obj: unknown) => {
    emitter.emit('entity-speech-recognition', obj)
  }

  // live (interim) preview: was emitted on the plugin bus only, so the
  // block never showed it
  const onInterim = (obj: { id: number; base: string; interim: string }) => {
    emitter.emit('entity-speech-interim', obj)
  }

  const onListening = (isListening: boolean) => {
    listening.value = isListening
  }

  type MittLike = {
    on: (name: string, fn: (...a: any[]) => void) => void
    off?: (name: string, fn: (...a: any[]) => void) => void
  }

  onMounted(() => {
    plugin.on('plugin-voice-mutate', onMutate)
    ;(plugin as unknown as MittLike).on('entity-speech-interim', onInterim)
    plugin.on('plugin-voice-is-listening', onListening)
    plugin.on('plugin-voice-status', onStatus)
  })

  // the tool is opened/closed many times: don't pile up listeners
  onBeforeUnmount(() => {
    // closed from the menu: stop listening too (results would have nowhere
    // to go without the forwarding listener below)
    if (listening.value) plugin.emit('plugin-voice-stop')

    const bus = plugin as unknown as MittLike
    bus.off?.('plugin-voice-mutate', onMutate)
    bus.off?.('entity-speech-interim', onInterim)
    bus.off?.('plugin-voice-status', onStatus)
    bus.off?.('plugin-voice-is-listening', onListening)
  })
</script>
