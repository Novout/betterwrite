import { On } from 'better-write-plugin-core'
import {
  Entity,
  PluginTypes,
  ProjectStateSchemaCharacterItem,
} from 'better-write-types'
import { HEXToRGBA } from 'better-write-color-converter'

export const PluginBackgroundColorSet = (
  emitter: PluginTypes.PluginEmitter,
) => {
  On.externals().PluginCharactersColorBackground(emitter, [
    ({
      entity,
      character,
    }: {
      entity: Entity
      character: ProjectStateSchemaCharacterItem
    }) => {
      // the first character found keeps the paragraph, unless a next one is
      // marked to override it
      if (entity.visual.custom && !character.important) return

      entity.visual.custom = HEXToRGBA(character.color, character.colorAlpha)
    },
    () => {},
  ])
}
