import { defineConfig, type UserConfig } from 'tsdown'

/**
 * Shared tsdown setup for the workspace packages.
 *
 * Keeps the file layout tsup used to emit (`index.js` + `index.d.ts` for CJS,
 * `index.mjs` + `index.d.mts` for ESM), so every package.json `main` /
 * `module` / `types` entry keeps working with the app's `node` resolution.
 *
 * Dependencies and peerDependencies are never bundled by default; pass extra
 * ids (or patterns) that must stay external in `neverBundle`.
 */
export const config = (
  neverBundle: NonNullable<UserConfig['deps']>['neverBundle'] = [],
) =>
  defineConfig({
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    deps: { neverBundle },
    outExtensions: ({ format }) =>
      format === 'cjs'
        ? { js: '.js', dts: '.d.ts' }
        : { js: '.mjs', dts: '.d.mts' },
  })
