import { defineConfig, loadEnv } from 'vite'
import { resolve } from 'pathe'
import { fileURLToPath } from 'url'
import fg from 'fast-glob'
import vue from '@vitejs/plugin-vue'
import vueGlobalComponent from 'unplugin-vue-components/vite'
import { HeadlessUiResolver } from 'unplugin-vue-components/resolvers'
import { VitePWA as vitePWA } from 'vite-plugin-pwa'
import viteAutoImport from 'unplugin-auto-import/vite'
import vitePackageVersion from 'vite-plugin-package-version'
import viteSitemap from 'vite-plugin-sitemap'
import viteChecker from 'vite-plugin-checker'
import {
  stdlibInject,
  viteFixWindiPreflight,
  viteAdsTxt,
  viteStdlib,
} from './scripts/vite.mts'
import { FontaineTransform as CSSFontaine } from 'fontaine'
import windiCSS from 'vite-plugin-windicss'
import stdLibBrowser from 'node-stdlib-browser'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

const sitemapRoutes = [
  '/landing',
  '/about',
  '/terms-of-use',
  '/support',
  '/questions',
  '/privacy',
]

export default ({ mode }: any) => {
  process.env = { ...process.env, ...loadEnv(mode, process.cwd()) }

  return defineConfig({
    base: './',
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        ...stdLibBrowser,
      },
    },
    optimizeDeps: {
      include: [
        'buffer',
        'process',
        '@headlessui/vue',
        '@sentry/vue',
        '@vue/reactivity',
        '@vuelidate/core',
        '@vuelidate/validators',
        '@vueuse/core',
        '@vueuse/integrations/useDrauu',
        '@vueuse/integrations/useNProgress',
        '@vueuse/motion',
        '@unhead/vue',
        '@milkdown/utils',
        'docx',
        'file-saver',
        'mitt',
        'pinia',
        'vue',
        'vue-i18n',
        'vue-router',
        'vue-toastification',
        'vue-typical',
        'vue3-emoji-picker',
        'vuedraggable',
      ],
      exclude: ['epub-gen3', 'vue-demi'],
    },
    define: {
      __VUE_I18N_FULL_INSTALL__: true,
      __VUE_I18N_LEGACY_API__: false,
      __VUE_I18N_PROD_DEVTOOLS__: false,
      __INTLIFY_PROD_DEVTOOLS__: false,
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
    },
    plugins: [
      vue(),
      vueGlobalComponent({
        dts: true,
        resolvers: [HeadlessUiResolver()],
      }),
      viteFixWindiPreflight(),
      viteAdsTxt(process.env.VITE_ADSENSE_CLIENT),
      windiCSS(),
      CSSFontaine.vite({
        fallbacks: [
          'BlinkMacSystemFont',
          'Segoe UI',
          'Helvetica Neue',
          'Arial',
          'Noto Sans',
        ],
        // fonts are referenced by their public URL (/fonts/x.ttf)
        resolvePath: (id) => new URL('./public' + id, import.meta.url),
      }),
      viteSitemap({
        hostname: process.env.VITE_BASE_URL,
        outDir: 'dist/render',
        dynamicRoutes: sitemapRoutes,
        robots: [{ userAgent: '*', allow: '/' }],
      }),
      vitePackageVersion(),
      viteStdlib(),
      // @ts-ignore
      viteChecker({ typescript: process.env.DEV, vueTsc: process.env.DEV }),
      viteAutoImport({
        dts: './imports.d.ts',
        include: [/\.[tj]sx?$/, /\.vue$/, /\.vue\?vue/],
        imports: ['vue', 'vue-router'],
      }),
      vitePWA({
        base: '/',
        registerType: 'prompt',
        includeAssets: fg.sync('**/*.{png,svg,json,mp3,ico,txt,xml,ttf}', {
          cwd: resolve(__dirname, 'public'),
        }),
        manifest: {
          name: 'Better Write',
          short_name: 'Better Write',
          description: 'A editor for creative writers.',
          theme_color: '#1F2937',
          categories: ['editor', 'text', 'creative write', 'word processor'],
          icons: [
            {
              src: 'icon_x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any maskable',
            },
            {
              src: 'icon_x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 3145728000,
          sourcemap: false,
          globPatterns: ['**/*.{css,js,html,ico,txt,woff2,ttf,png,svg,json}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
      }),
    ],
    build: {
      outDir: resolve(__dirname, 'dist/render'),
      emptyOutDir: true,
      chunkSizeWarningLimit: 4000, // pdfmake
      minify: 'oxc',
      rolldownOptions: {
        transform: {
          inject: stdlibInject,
        },
        checks: {
          // informational only: WindiCSS + PWA closeBundle dominate the timings
          bundlerTimings: false,
        },
        output: {
          manualChunks(id) {
            const splitted = 'node_modules/.pnpm/'

            if (id.includes(splitted)) {
              return id.toString().split(splitted)[1].split('/')[0].toString()
            }
          },
        },
      },
    },
    server: {
      fs: {
        strict: false,
      },
      hmr: {
        overlay: false,
      },
    },
  })
}
