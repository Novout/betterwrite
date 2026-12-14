/**
 * Google AdSense for the editor gutters (areas that only show background).
 *
 * Configured by env (nothing is loaded without them):
 *   VITE_ADSENSE_CLIENT      ca-pub-XXXXXXXXXXXXXXXX
 *   VITE_ADSENSE_SLOT_LEFT   ad unit id (vertical display ad)
 *   VITE_ADSENSE_SLOT_RIGHT  ad unit id (vertical display ad)
 */

import type { AdsConsent } from './consent'

const SCRIPT_ID = 'bw-adsense'

/** give up on adsbygoogle.js after this long (ms) */
export const LOAD_TIMEOUT = 15_000

/** vertical units that fit a gutter, largest first */
export const AD_SIZES = [
  { width: 300, height: 600 },
  { width: 160, height: 600 },
] as const

export type AdSize = (typeof AD_SIZES)[number]

/** free space kept between the ad and the editor / screen edge (px) */
export const AD_MARGIN = 16

export type AdSide = 'left' | 'right'

let loading: Promise<boolean> | null = null

export const useAds = () => {
  const env = import.meta.env

  const client: string | undefined = env.VITE_ADSENSE_CLIENT || undefined

  const slot = (side: AdSide): string | undefined =>
    (side === 'left'
      ? env.VITE_ADSENSE_SLOT_LEFT
      : env.VITE_ADSENSE_SLOT_RIGHT) || undefined

  const enabled = (side: AdSide) => !!client && !!slot(side)

  /** test ads in development: no invalid impressions while working locally */
  const test = !!env.DEV

  /**
   * Loads adsbygoogle.js once. Resolves false when it can't load
   * (offline, ad blocker): the gutters then simply stay empty.
   */
  const load = (): Promise<boolean> => {
    if (!client) return Promise.resolve(false)

    if (!loading) {
      loading = new Promise((resolve) => {
        if (document.getElementById(SCRIPT_ID)) return resolve(true)

        const script = document.createElement('script')
        script.id = SCRIPT_ID
        script.async = true
        script.crossOrigin = 'anonymous'
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`

        const fail = () => {
          clearTimeout(timer)
          script.remove()
          loading = null // try again on the next mount
          resolve(false)
        }

        // a stalled request must not leave every gutter waiting forever
        const timer = setTimeout(fail, LOAD_TIMEOUT)

        script.onload = () => {
          clearTimeout(timer)
          resolve(true)
        }
        script.onerror = fail

        document.head.appendChild(script)
      })
    }

    return loading
  }

  /**
   * Requests an ad for an `<ins class="adsbygoogle">` already in the DOM,
   * honoring the user's choice (Preferences → privacy and ads).
   */
  const request = (consent: AdsConsent) => {
    try {
      const queue = ((window as any).adsbygoogle =
        (window as any).adsbygoogle || [])

      // AdSense: 1 = non-personalized ads (no ad-profile personalization)
      queue.requestNonPersonalizedAds = consent === 'personalized' ? 0 : 1

      queue.push({})
    } catch {
      // "All ins elements already have ads" or blocked script: ignore
    }
  }

  /** largest unit that fits the free space (with margins), if any */
  const fit = (freeWidth: number, freeHeight: number): AdSize | undefined =>
    AD_SIZES.find(
      ({ width, height }) =>
        freeWidth >= width + AD_MARGIN * 2 && freeHeight >= height + AD_MARGIN,
    )

  return { client, slot, enabled, test, load, request, fit }
}
