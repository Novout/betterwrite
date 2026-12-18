import { saveAs } from 'file-saver'
import { PluginTypes } from 'better-write-types'
import { On } from 'better-write-plugin-core'
import { htmlContent } from './content'

export const PluginHtmlSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  const { isLoading } = hooks.vueuse.integration.progress

  On.externals().PluginHtmlGenerate(emitter, [
    async () => {
      isLoading.value = true

      try {
        // the text being typed is only in the editor until now
        await hooks.storage.normalize()

        const html = htmlContent(stores.PROJECT, {
          purge: hooks.substitution.purge,
          isFixedRaw: hooks.entity.utils().isFixedRaw,
          lang:
            ({ en: 'en', fr: 'fr', de: 'de' } as Record<string, string>)[
              hooks.i18n.locale.value
            ] ?? 'pt-BR',
        })

        saveAs(
          new Blob([html], { type: 'text/html;charset=utf-8' }),
          hooks.project.utils().exportFullName('html'),
        )

        hooks.toast.success(hooks.i18n.t('toast.project.html.generate'))
        emitter.emit('plugin-document-exported')
      } catch {
        hooks.toast.error(hooks.i18n.t('toast.generics.error'))
      } finally {
        isLoading.value = false
      }
    },
    () => {},
  ])
}
