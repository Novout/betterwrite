import { PluginTypes } from 'better-write-types'
import { On } from 'better-write-plugin-core'
import { getImporter } from 'better-write-plugin-importer'
import { isImageExtension } from 'better-write-image-converter'

export const PluginDropSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  On.externals().PluginWindowDrop(emitter, [
    async ({ dataTransfer }: DragEvent) => {
      if (dataTransfer?.items && dataTransfer.items[0]?.kind === 'file') {
        const file = dataTransfer.items[0].getAsFile()

        if (!file) return

        const importer = getImporter(file.name)

        if (importer) {
          if (
            confirm(hooks.i18n.t('toast.project.import', { name: file.name }))
          )
            emitter.emit(importer.event, {
              data: file,
              fileName: importer.fileName,
            })

          return
        }

        if (!isImageExtension(file.name))
          hooks.toast.warning(
            hooks.i18n.t('toast.project.unsupportedExtension'),
          )
      }
    },
    () => {},
  ])
}
