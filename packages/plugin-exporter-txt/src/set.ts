import { saveAs } from 'file-saver'
import { PluginTypes } from 'better-write-types'
import { On } from 'better-write-plugin-core'
import { txtContent } from './content'

export const PluginTxtSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  const { isLoading } = hooks.vueuse.integration.progress

  On.externals().PluginTxtGenerate(emitter, [
    async () => {
      isLoading.value = true

      try {
        // the text being typed is only in the editor until now
        await hooks.storage.normalize()

        const text = txtContent(stores.PROJECT.chapters, {
          purge: hooks.substitution.purge,
          isFixedRaw: hooks.entity.utils().isFixedRaw,
        })

        saveAs(
          new Blob([text], { type: 'text/plain;charset=utf-8' }),
          hooks.project.utils().exportFullName('txt'),
        )

        hooks.toast.success(hooks.i18n.t('toast.project.txt.generate'))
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
