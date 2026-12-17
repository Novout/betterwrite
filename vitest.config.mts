import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'url'
import { existsSync, readdirSync, readFileSync } from 'fs'

const pkg = (path: string) =>
  fileURLToPath(new URL(`./packages/${path}`, import.meta.url))

/**
 * Every workspace package (`better-write-*`) resolved to its source: the
 * `dist` folders only exist after a build, and the CI runs the tests without
 * one. Listing them by hand left new packages out.
 */
const workspaceSources = () =>
  Object.fromEntries(
    readdirSync(pkg('')).flatMap((dir) => {
      const manifest = pkg(`${dir}/package.json`)
      const entry = pkg(`${dir}/src/index.ts`)

      if (!existsSync(manifest) || !existsSync(entry)) return []

      return [[JSON.parse(readFileSync(manifest, 'utf8')).name, entry]]
    }),
  )

export default defineConfig({
  test: {
    environment: 'happy-dom',
    globals: true,
    include: ['**/src/**/*.test.ts'],
    setupFiles: ['packages/app/src/use/__tests__/setup.ts'],
  },
  resolve: {
    alias: {
      '@': pkg('app/src'),
      ...workspaceSources(),
    },
  },
})
