/**
 * Where a character shows up in the text.
 *
 * Works over visible text (see `entityText`), so names with part of the
 * letters in bold/italic and names of several words are found.
 */
import {
  ProjectStateCharacterNameCase,
  ProjectStateSchema,
  ProjectStateSchemaCharacterItem,
} from 'better-write-types'
import { buildRegex, SearchOptions } from './search'

export const NAME_CASES: ProjectStateCharacterNameCase[] = [
  'strict',
  'default',
  'all',
]

const OPTIONS: Record<ProjectStateCharacterNameCase, SearchOptions> = {
  // the exact name
  strict: { caseSensitive: true, wholeWord: true },
  // the name in upper or lower case
  default: { caseSensitive: false, wholeWord: true },
  // also inside other words
  all: { caseSensitive: false, wholeWord: false },
}

export const countName = (
  text: string,
  name: string,
  nameCase: ProjectStateCharacterNameCase,
) => {
  const regex = buildRegex(name?.trim() ?? '', OPTIONS[nameCase])

  return regex ? (text.match(regex)?.length ?? 0) : 0
}

/** the characters of every schema (the other files have an empty `extra`) */
export const listCharacters = (
  schemas: ProjectStateSchema[],
): ProjectStateSchemaCharacterItem[] =>
  schemas.flatMap(({ folders }) =>
    folders.flatMap(({ files }) =>
      files.map(({ extra }) => extra).filter((extra) => extra?.name),
    ),
  )
