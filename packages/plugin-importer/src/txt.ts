import { On } from 'better-write-plugin-core'
import { PluginTypes, ImporterParams } from 'better-write-types'
import { createImportedProject, txtToEntities } from './chapters'
import { readText } from './file'
import { runImport } from './open'

export const TXTSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  On.externals().PluginImporterTXT(emitter, [
    ({ data, fileName }: ImporterParams) =>
      runImport(
        hooks,
        async () => txtToEntities(await readText(data)),
        (entities) =>
          createImportedProject(entities, fileName, emitter, stores, hooks),
      ),
    () => {},
  ])
}
