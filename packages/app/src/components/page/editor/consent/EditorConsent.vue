<template>
  <div
    class="fixed inset-0 z-max flex items-center justify-center bg-modal p-4"
    @keydown.esc="onEscape"
  >
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="bw-consent-title"
      class="flex flex-col w-full max-w-2xl max-h-full overflow-y-auto wb-scroll bg-rgba-blur bg-theme-background-1 wb-text rounded shadow-2xl p-6 gap-6"
    >
      <header class="flex items-start justify-between gap-4">
        <h2
          id="bw-consent-title"
          class="text-2xl font-bold font-poppins leading-tight"
        >
          {{ t('editor.consent.title') }}
        </h2>
        <button
          v-if="!consent.required.value"
          type="button"
          class="wb-icon flex-shrink-0"
          :aria-label="t('editor.consent.close')"
          @click="consent.close()"
        >
          <IconClose class="w-7 h-7" />
        </button>
      </header>

      <p class="opacity-80">{{ t('editor.consent.intro') }}</p>

      <!-- 1. terms of use + privacy (required) -->
      <fieldset class="flex flex-col gap-3">
        <legend class="font-bold text-lg mb-2">
          {{ t('editor.consent.terms.title') }}
        </legend>
        <p class="text-sm opacity-80">
          {{ t('editor.consent.terms.description') }}
        </p>
        <p class="text-sm flex flex-wrap gap-x-4 gap-y-1">
          <a
            :href="termsUrl"
            target="_blank"
            rel="noopener"
            class="underline font-bold"
            >{{ t('editor.consent.terms.termsLink') }}</a
          >
          <a
            :href="privacyUrl"
            target="_blank"
            rel="noopener"
            class="underline font-bold"
            >{{ t('editor.consent.terms.privacyLink') }}</a
          >
        </p>
        <label class="flex items-start gap-3 cursor-pointer select-none">
          <input
            ref="termsInput"
            v-model="terms"
            type="checkbox"
            class="mt-1 w-4 h-4 flex-shrink-0 cursor-pointer"
            :disabled="!!consent.current.value"
          />
          <span class="text-sm">{{ t('editor.consent.terms.accept') }}</span>
        </label>
      </fieldset>

      <!-- 2. ads (a real choice; privacy-first default) -->
      <fieldset class="flex flex-col gap-3">
        <legend class="font-bold text-lg mb-2">
          {{ t('editor.consent.ads.title') }}
        </legend>
        <p class="text-sm opacity-80">
          {{ t('editor.consent.ads.description') }}
        </p>

        <label
          v-for="option in options"
          :key="option"
          class="flex items-start gap-3 p-3 rounded cursor-pointer border"
          :class="[
            choice === option
              ? 'border-theme-text-1 bg-theme-background-opacity-1'
              : 'border-transparent bg-theme-background-2',
          ]"
        >
          <input
            v-model="choice"
            type="radio"
            name="bw-consent-ads"
            :value="option"
            class="mt-1 w-4 h-4 flex-shrink-0 cursor-pointer"
          />
          <span class="flex flex-col gap-1">
            <span class="font-bold text-sm">
              {{ t(`editor.consent.ads.${option}.title`) }}
            </span>
            <span class="text-sm opacity-80">
              {{ t(`editor.consent.ads.${option}.description`) }}
            </span>
          </span>
        </label>

        <p class="text-xs opacity-60">{{ t('editor.consent.ads.change') }}</p>
      </fieldset>

      <footer
        class="flex flex-col-reverse sm:flex-row items-center justify-end gap-3"
      >
        <p v-if="!terms" class="text-sm opacity-70 sm:mr-auto">
          {{ t('editor.consent.mustAccept') }}
        </p>
        <button
          type="button"
          class="w-full sm:w-auto px-6 py-3 rounded font-bold shadow-lg bg-theme-text-1 text-theme-background-1 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="!terms || saving"
          @click="onAccept"
        >
          {{
            consent.current.value
              ? t('editor.consent.save')
              : t('editor.consent.accept')
          }}
        </button>
      </footer>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRouter } from 'vue-router'
  import { AdsConsent, useConsent } from '@/use/consent'

  const consent = useConsent()
  const router = useRouter()
  const { t } = useI18n()

  const options: AdsConsent[] = ['non-personalized', 'personalized']

  // reviewing from Preferences: start from the current decision
  const terms = ref(!!consent.current.value)
  const choice = ref<AdsConsent>(consent.ads.value ?? 'non-personalized')
  const saving = ref(false)

  const termsInput = ref<HTMLInputElement>()

  const termsUrl = router.resolve('/terms-of-use').href
  const privacyUrl = router.resolve('/privacy').href

  const onAccept = async () => {
    if (!terms.value) return

    saving.value = true
    try {
      await consent.accept(choice.value)
    } finally {
      saving.value = false
    }
  }

  // the first acceptance can't be dismissed: only the review can be closed
  const onEscape = () => {
    if (!consent.required.value) consent.close()
  }

  onMounted(() => termsInput.value?.focus())
</script>
