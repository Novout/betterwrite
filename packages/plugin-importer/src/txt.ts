import { On } from 'better-write-plugin-core'
import { PluginTypes, ImporterParams } from 'better-write-types'
import { createImportedProject, txtToEntities } from './chapters'

export const TXTSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  On.externals().PluginImporterTXT(emitter, [
    async ({ data, fileName }: ImporterParams) => {
      await createImportedProject(
        txtToEntities(data),
        fileName,
        emitter,
        stores,
        hooks,
      )
    },
    () => {},
  ])
}
