import { PluginTypes } from 'better-write-types'

export const PluginHandlerSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  // once per app: the editor mounts on every visit, and a listener registered
  // there would pile up
  hooks.emitter.on(
    'characters-handler',
    ({ index, inner }: { index: number; inner: string }) => {
      hooks.characters.handler(index, inner)
    },
  )
}
