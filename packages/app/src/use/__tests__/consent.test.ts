// client-storage also touches IndexedDB (happy-dom has none)
import 'fake-indexeddb/auto'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { get, set } from 'better-write-client-storage'
import {
  CONSENT_VERSION,
  ConsentRecord,
  __resetConsent,
  useConsent,
} from '../consent'
import { useAds } from '../ads'

const KEY = '__BW_LOCAL__:consent' // VITE_LOCAL_STORAGE stubbed in setup.ts
const opts = { schema: 'local-storage' as const }

beforeEach(() => {
  localStorage.clear()
  __resetConsent()
})

describe('useConsent', () => {
  it('first use: the modal is required and no ad choice exists yet', async () => {
    const consent = useConsent()

    // nothing decided before loading (no flash of the modal either)
    expect(consent.required.value).toBe(false)

    await consent.load()

    expect(consent.required.value).toBe(true)
    expect(consent.open.value).toBe(true)
    expect(consent.ads.value).toBeUndefined()
  })

  it('accepting stores the decision and closes the modal', async () => {
    const consent = useConsent()
    await consent.load()

    await consent.accept('non-personalized')

    expect(consent.required.value).toBe(false)
    expect(consent.open.value).toBe(false)
    expect(consent.ads.value).toBe('non-personalized')

    const stored = await get<ConsentRecord>(KEY, opts)
    expect(stored).toMatchObject({
      version: CONSENT_VERSION,
      ads: 'non-personalized',
    })
    expect(Date.parse(stored!.termsAcceptedAt)).not.toBeNaN()
  })

  it('remembers the decision on the next start', async () => {
    await useConsent().load()
    await useConsent().accept('personalized')

    __resetConsent()
    const next = useConsent()
    await next.load()

    expect(next.required.value).toBe(false)
    expect(next.ads.value).toBe('personalized')
  })

  it('asks again when the terms change (new version)', async () => {
    await set(
      KEY,
      {
        version: CONSENT_VERSION - 1,
        termsAcceptedAt: '2025-01-01T00:00:00.000Z',
        ads: 'personalized',
        decidedAt: '2025-01-01T00:00:00.000Z',
      },
      opts,
    )

    const consent = useConsent()
    await consent.load()

    expect(consent.required.value).toBe(true)
    // the old choice is not used for new requests
    expect(consent.ads.value).toBeUndefined()
  })

  it('review: changing the ad choice keeps the original terms acceptance date', async () => {
    const consent = useConsent()
    await consent.load()
    await consent.accept('personalized')
    const accepted = consent.current.value!.termsAcceptedAt

    consent.review()
    expect(consent.open.value).toBe(true)

    await new Promise((r) => setTimeout(r, 5))
    await consent.accept('non-personalized')

    expect(consent.open.value).toBe(false)
    expect(consent.ads.value).toBe('non-personalized')
    expect(consent.current.value!.termsAcceptedAt).toBe(accepted)
    expect(consent.current.value!.decidedAt > accepted).toBe(true)
  })

  it('the first acceptance cannot be dismissed; a review can', async () => {
    const consent = useConsent()
    await consent.load()

    consent.close()
    expect(consent.open.value).toBe(true)

    await consent.accept('non-personalized')
    consent.review()
    consent.close()
    expect(consent.open.value).toBe(false)
  })

  it('ignores a corrupted stored value', async () => {
    localStorage.setItem(KEY, 'not json')

    const consent = useConsent()
    await consent.load()

    expect(consent.required.value).toBe(true)
  })
})

describe('ad requests honor the choice', () => {
  afterEach(() => {
    delete (window as any).adsbygoogle
  })

  it('non-personalized → requestNonPersonalizedAds = 1', () => {
    const queue: any = []
    ;(window as any).adsbygoogle = queue

    useAds().request('non-personalized')

    expect(queue.requestNonPersonalizedAds).toBe(1)
    expect(queue).toHaveLength(1)
  })

  it('personalized → requestNonPersonalizedAds = 0', () => {
    const queue: any = []
    ;(window as any).adsbygoogle = queue

    useAds().request('personalized')

    expect(queue.requestNonPersonalizedAds).toBe(0)
  })
})
