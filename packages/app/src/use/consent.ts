/**
 * Acceptance of the Terms of Use / Privacy Policy and the ads choice.
 *
 * Per device (not per project): stored through client-storage. Bump
 * CONSENT_VERSION when the terms change so everyone is asked again.
 */
import { computed, reactive } from 'vue'
import { get, set } from 'better-write-client-storage'
import type { ClientStorageOptions } from 'better-write-types'

export const CONSENT_VERSION = 1

/**
 * - personalized: Google may use cookies / ad identifiers to personalize
 * - non-personalized: contextual ads only (default, privacy first)
 */
export type AdsConsent = 'personalized' | 'non-personalized'

export interface ConsentRecord {
  version: number
  termsAcceptedAt: string
  ads: AdsConsent
  decidedAt: string
}

const options: ClientStorageOptions = { schema: 'local-storage' }

const key = () =>
  `${import.meta.env.VITE_LOCAL_STORAGE || '__BETTER_WRITE__'}:consent`

// shared by every component (one decision for the whole app)
const state = reactive({
  loaded: false,
  record: null as ConsentRecord | null,
  /** reopened from Preferences to review / change the choice */
  reviewing: false,
})

let loading: Promise<void> | null = null

export const useConsent = () => {
  const load = () => {
    loading ??= (async () => {
      try {
        const record = await get<ConsentRecord>(key(), options)
        state.record = record && typeof record === 'object' ? record : null
      } catch {
        state.record = null
      } finally {
        state.loaded = true
      }
    })()

    return loading
  }

  const current = computed(() =>
    state.record?.version === CONSENT_VERSION ? state.record : null,
  )

  /** first use or terms changed: the modal must be answered */
  const required = computed(() => state.loaded && !current.value)

  const open = computed(() => required.value || state.reviewing)

  /** undefined until decided: no ad is requested before that */
  const ads = computed<AdsConsent | undefined>(() => current.value?.ads)

  const accept = async (choice: AdsConsent) => {
    const now = new Date().toISOString()

    const record: ConsentRecord = {
      version: CONSENT_VERSION,
      termsAcceptedAt: current.value?.termsAcceptedAt ?? now,
      ads: choice,
      decidedAt: now,
    }

    state.record = record
    state.reviewing = false

    // the choice still applies to this visit when it can't be stored
    await set(key(), record, options).catch(() => {})
  }

  /** Preferences → "Privacy and ads" */
  const review = () => {
    state.reviewing = true
  }

  /** close the review without changes (only once terms were accepted) */
  const close = () => {
    if (current.value) state.reviewing = false
  }

  return { state, load, required, open, ads, current, accept, review, close }
}

/** tests only */
export const __resetConsent = () => {
  state.loaded = false
  state.record = null
  state.reviewing = false
  loading = null
}
