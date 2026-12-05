import { PluginTypes } from 'better-write-types'
import { createPlugin } from 'better-write-plugin-core'
import { PluginSchemasSet } from './set'

export const SchemasPlugin = (): PluginTypes.Plugin =>
  createPlugin({ name: 'schemas' }, [PluginSchemasSet])

// used by the Workspace toolbar (EditorBaseSchemas.vue)
export { insertDrawingCommand } from './plugins/drawing/drawing-plugin'
