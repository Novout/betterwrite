import { describe, it, expect, vi, afterEach } from 'vitest'
import { AD_MARGIN, LOAD_TIMEOUT, useAds } from '../ads'

const SCRIPT = 'script#bw-adsense'

let afterLoad: (() => void) | undefined

afterEach(() => {
  afterLoad?.()
  afterLoad = undefined
  vi.unstubAllEnvs()
  document.querySelector(SCRIPT)?.remove()
})

describe('useAds().fit — only where there is free background', () => {
  const { fit } = useAds()

  it('picks the largest vertical unit that fits with margins', () => {
    expect(fit(300 + AD_MARGIN * 2, 800)).toEqual({ width: 300, height: 600 })
    expect(fit(299 + AD_MARGIN * 2, 800)).toEqual({ width: 160, height: 600 })
  })

  it('no ad when the gutter is too narrow (mobile, full width editor)', () => {
    expect(fit(160 + AD_MARGIN * 2 - 1, 800)).toBeUndefined()
    expect(fit(0, 800)).toBeUndefined()
    expect(fit(-20, 800)).toBeUndefined()
  })

  it('no ad when the screen is too short for a 600px unit', () => {
    expect(fit(400, 600)).toBeUndefined()
    expect(fit(400, 600 + AD_MARGIN)).toEqual({ width: 300, height: 600 })
  })
})

describe('useAds() configuration', () => {
  it('is disabled and loads nothing without a publisher id', async () => {
    vi.stubEnv('VITE_ADSENSE_CLIENT', '')
    vi.stubEnv('VITE_ADSENSE_SLOT_LEFT', '111')

    const ads = useAds()

    expect(ads.enabled('left')).toBe(false)
    expect(await ads.load()).toBe(false)
    expect(document.querySelector(SCRIPT)).toBeNull()
  })

  it('each side needs its own ad unit', () => {
    vi.stubEnv('VITE_ADSENSE_CLIENT', 'ca-pub-123')
    vi.stubEnv('VITE_ADSENSE_SLOT_LEFT', '111')
    vi.stubEnv('VITE_ADSENSE_SLOT_RIGHT', '')

    const ads = useAds()

    expect(ads.enabled('left')).toBe(true)
    expect(ads.enabled('right')).toBe(false)
    expect(ads.slot('left')).toBe('111')
  })

  it('injects adsbygoogle.js once, async and anonymous', async () => {
    vi.stubEnv('VITE_ADSENSE_CLIENT', 'ca-pub-123')

    // happy-dom refuses external scripts (fires onerror, and the loader then
    // removes the tag): capture it at insertion time instead
    const appended: HTMLScriptElement[] = []
    const spy = vi.spyOn(document.head, 'appendChild')
    spy.mockImplementation((node: any) => {
      appended.push(node)
      return node
    })

    const ads = useAds()
    void ads.load()
    void ads.load()
    spy.mockRestore()

    expect(appended).toHaveLength(1)

    const script = appended[0]
    // settle the pending load (shared across calls) for the next tests
    afterLoad = () => script.onerror?.(new Event('error') as any)
    expect(script.async).toBe(true)
    expect(script.crossOrigin).toBe('anonymous')
    expect(script.src).toBe(
      'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-123',
    )
  })

  it('a stalled script request gives up after the timeout (and can retry)', async () => {
    vi.stubEnv('VITE_ADSENSE_CLIENT', 'ca-pub-789')
    vi.useFakeTimers()

    // script inserted but neither load nor error ever fires
    const spy = vi
      .spyOn(document.head, 'appendChild')
      .mockImplementation((node: any) => node)

    try {
      const pending = useAds().load()
      vi.advanceTimersByTime(LOAD_TIMEOUT)
      expect(await pending).toBe(false)

      // not stuck: a new attempt inserts the script again
      void useAds().load()
      expect(spy).toHaveBeenCalledTimes(2)
      vi.advanceTimersByTime(LOAD_TIMEOUT)
    } finally {
      spy.mockRestore()
      vi.useRealTimers()
    }
  })

  it('blocked script (ad blocker / offline): resolves false and retries later', async () => {
    vi.stubEnv('VITE_ADSENSE_CLIENT', 'ca-pub-456')

    // happy-dom fails external scripts just like an ad blocker does
    expect(await useAds().load()).toBe(false)
    expect(document.querySelector(SCRIPT)).toBeNull()
  })
})
