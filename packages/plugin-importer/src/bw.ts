import { On } from 'better-write-plugin-core'
import { PluginTypes, ImporterParams, ProjectObject } from 'better-write-types'
import { readBW } from 'better-write-extension'
import { runImport } from './open'

/** older versions saved the chapters in `pages` */
export const isProjectObject = (content: any): content is ProjectObject =>
  !!content?.project &&
  !!content.editor &&
  !!content.pdf &&
  Array.isArray(content.project.chapters ?? content.project.pages)

export const BWSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  On.externals().PluginImporterBW(emitter, [
    ({ data }: ImporterParams) =>
      runImport(
        hooks,
        async () => {
          const content = await readBW(data as Blob, async () =>
            window.prompt(hooks.i18n.t('toast.project.bw.passwordGet')),
          )

          if (!isProjectObject(content)) throw new Error('invalid-bw')

          // the file keeps the id of the project it was exported from: with
          // the same one, it would replace the version saved in this device
          content.project.localId = hooks.utils.id().uuidv4()

          return content
        },
        (content) => hooks.project.onLoadProject(content, true, true),
      ),
    () => {},
  ])
}
