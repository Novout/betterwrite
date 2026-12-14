import inject from '@rollup/plugin-inject'
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin, Rollup } from 'vite'

const require = createRequire(import.meta.url)

const shim = require.resolve('node-stdlib-browser/helpers/esbuild/shim')

/**
 * Node globals (`global`, `process`, `Buffer`) required by some dependencies
 * (docx, pdfmake, epub-gen3...).
 *
 * Same map for both environments:
 *  - build: Rolldown's native `transform.inject` (faster, no plugin)
 *  - dev:   `@rollup/plugin-inject`, since Oxc (dev transform) has no inject
 */
export const stdlibInject: Record<string, [string, string]> = {
  global: [shim, 'global'],
  process: [shim, 'process'],
  Buffer: [shim, 'Buffer'],
}

export const viteStdlib = (): Plugin => {
  // @rollup/plugin-inject is typed against Rollup's PluginContext, which
  // differs from Vite 8's (Rolldown) one. It only implements a plain
  // `transform` function (using `this.parse` / `this.warn`, both available in
  // Vite), so wrap just that hook instead of spreading a Rollup plugin.
  const { transform } = inject(stdlibInject) as {
    transform: (
      this: unknown,
      code: string,
      id: string,
    ) => Rollup.TransformResult
  }

  return {
    transform(code, id) {
      return transform.call(this, code, id)
    },
    name: 'better-write:stdlib-inject',
    apply: 'serve',
    enforce: 'post',
  }
}

/**
 * WindiCSS preflight emits vendor pseudo-elements without the leading dash
 * (`::moz-focus-inner`, `::webkit-input-placeholder`). They are invalid CSS
 * (browsers ignore them) and LightningCSS (Vite 8 minifier) warns about them.
 * Fix the selectors so the reset actually applies.
 */
export const viteFixWindiPreflight = (): Plugin => {
  const invalid = /::(moz|webkit|ms)-([a-z-]+)/g

  return {
    name: 'better-write:fix-windi-preflight',
    enforce: 'pre',
    transform(code, id) {
      if (!/\.css($|\?)/.test(id) || !invalid.test(code)) return

      invalid.lastIndex = 0

      return { code: code.replace(invalid, '::-$1-$2'), map: null }
    },
  }
}

/**
 * AdSense requires `/ads.txt` at the site root authorizing the publisher.
 *
 * A hand-made `public/ads.txt` always wins (it is copied as is): the plugin
 * only warns if VITE_ADSENSE_CLIENT is a different publisher. Without that
 * file, one is generated from VITE_ADSENSE_CLIENT (ca-pub-XXXX).
 */
export const viteAdsTxt = (client?: string): Plugin => {
  let existing: string | undefined

  const pub = client?.trim().replace(/^ca-/, '')
  const valid = !!pub && /^pub-\d+$/.test(pub)

  return {
    name: 'better-write:ads-txt',
    apply: 'build',
    configResolved(config) {
      const file = config.publicDir && join(config.publicDir, 'ads.txt')
      existing =
        file && existsSync(file) ? readFileSync(file, 'utf8') : undefined

      if (existing && valid && !existing.includes(pub!))
        config.logger.warn(
          `[ads.txt] public/ads.txt does not authorize ${pub} (VITE_ADSENSE_CLIENT): ads from this publisher may not be served.`,
        )
    },
    generateBundle() {
      if (existing || !valid) return

      this.emitFile({
        type: 'asset',
        fileName: 'ads.txt',
        // f08c47fec0942fa0 = Google's certification authority id
        source: `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`,
      })
    },
  }
}
