import { useContextStore } from '@/store/context'
import { useProjectStore } from '@/store/project'
import {
  Entity,
  ID,
  ProjectStateCharacterNameCase,
  ProjectStateSchemaCharacterItem,
} from 'better-write-types'
import { usePlugin } from 'better-write-plugin-core'
import { watch } from 'vue'
import { useEntity } from './entity'
import { useTransformer } from './generator/transformer'
import { entityText } from './statistics'
import { countName, listCharacters } from './tools/characters'

export const useCharacters = () => {
  const CONTEXT = useContextStore()
  const PROJECT = useProjectStore()

  const plugin = usePlugin()
  const transformer = useTransformer()
  const { isTextBlock } = useEntity().utils()

  const count = (text: string, character: ProjectStateSchemaCharacterItem) =>
    countName(
      text,
      character.name,
      transformer
        .characters()
        .nameCase(
          character.nameCase,
          'setter',
        ) as ProjectStateCharacterNameCase,
    )

  /**
   * Highlights the paragraphs with characters: the whole chapter, or only the
   * entity in `index` (with the text on screen, not saved yet, in `inner`).
   */
  const handler = (index?: ID<number>, inner?: string) => {
    const entities =
      index === undefined ? CONTEXT.entities : [CONTEXT.entities[index]]
    const characters = listCharacters(PROJECT.schemas)

    entities.forEach((entity?: Entity) => {
      if (!entity) return

      entity.visual.custom = undefined

      if (!isTextBlock(entity.type)) return

      const text = entityText({ ...entity, raw: inner ?? entity.raw })
      if (!text) return

      characters.forEach((character) => {
        if (character.disabled || !count(text, character)) return

        plugin.emit('plugin-characters-color-background', { entity, character })
      })
    })
  }

  /** keeps the highlights up to date with the chapter and the characters */
  const onWatcher = () => {
    watch(
      // a new array on every run: any change in what is read here triggers it
      () => [
        ...CONTEXT.entities.flatMap(({ type, raw }) => [type, raw]),
        ...listCharacters(PROJECT.schemas).flatMap((character) => [
          character.name,
          character.nameCase,
          character.color,
          character.colorAlpha,
          character.important,
          character.disabled,
        ]),
      ],
      () => handler(),
      { immediate: true },
    )
  }

  /** times the character shows up in the whole project */
  const occurrences = (character: ProjectStateSchemaCharacterItem) =>
    PROJECT.chapters.reduce(
      (total, { entities }) =>
        total +
        entities.reduce(
          (sum, entity) =>
            isTextBlock(entity.type)
              ? sum + count(entityText(entity), character)
              : sum,
          0,
        ),
      0,
    )

  return { handler, onWatcher, occurrences }
}
