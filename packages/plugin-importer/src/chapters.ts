import { ContextState, ImporterEntity, PluginTypes } from 'better-write-types'
import { nextTick } from 'vue-demi'

/** text typed in the editor is stored as HTML: imported text must be too */
export const escapeRaw = (text: string) =>
  text
    // invisible characters, that would break the exported documents
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const unescapeRaw = (raw: string) =>
  raw.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

/** a longer line is text, not a title */
const TITLE_LENGTH = 100

/**
 * "Capítulo 1", "Chapter IV: The End", "Prólogo"... A sentence that only starts
 * with the same word ("Capítulo encerrado.") is not a title.
 */
export const isChapterTitle = (text: string) =>
  text.length <= TITLE_LENGTH &&
  (/^(?:pr[óo]logo|ep[íi]logo|prologue|epilogue|pref[áa]cio|preface)$/i.test(
    text,
  ) ||
    /^(?:cap[íi]tulo|chapter)\s+(?:(?:\d+|[ivxlcdm]+)[.:]?|.*[^\s.,;:!?…])$/i.test(
      text,
    ))

/** breaks next to a title, to another page or to the end of a chapter */
export const tidyBreaks = (entities: ImporterEntity[]): ImporterEntity[] => {
  const isBreak = (entity?: ImporterEntity) => entity?.type === 'line-break'
  const isPage = (entity?: ImporterEntity) => entity?.type === 'page-break'
  const isHeading = (entity?: ImporterEntity) =>
    !!entity?.type.startsWith('heading')

  const result: ImporterEntity[] = []
  const last = () => result[result.length - 1]

  const dropTail = (drop: (entity?: ImporterEntity) => boolean) => {
    while (result.length && drop(last())) result.pop()
  }

  entities.forEach((entity) => {
    if (isBreak(entity) && (!last() || isHeading(last()) || isPage(last())))
      return

    if (isPage(entity)) {
      dropTail(isBreak)

      // a chapter already starts in a new page
      if (!last() || isPage(last()) || last().type === 'heading-one') return
    }

    if (entity.type === 'heading-one')
      dropTail((item) => isBreak(item) || isPage(item))
    else if (isHeading(entity)) dropTail(isBreak)

    result.push(entity)
  })

  dropTail((item) => isBreak(item) || isPage(item))

  return result
}

/**
 * Plain text → entities: the first line is the title of the chapter, empty
 * lines become line breaks. Other chapters start in a line such as "Capítulo
 * 2", or in a short one after two empty lines (as in the exported TXT).
 */
export const txtToEntities = (text: string): ImporterEntity[] => {
  const rows = text
    .replace(/^\ufeff/, '')
    .split(/\r\n|\r|\n/)
    .map((row) => row.trim())

  const start = rows.findIndex(Boolean)

  const isTitle = (row: string, index: number) => {
    if (index === start) return row.length <= TITLE_LENGTH
    if (isChapterTitle(row)) return true

    return (
      row.length <= TITLE_LENGTH &&
      index > 1 &&
      !rows[index - 1] &&
      !rows[index - 2] &&
      rows[index + 1] === '' &&
      // not a line of dialogue, a separator or the end of a sentence
      /^[\p{L}\p{N}].*[^.,;:…]$/u.test(row)
    )
  }

  return tidyBreaks(
    rows.map((row, index): ImporterEntity => {
      if (!row) return { type: 'line-break', raw: '' }
      if (isTitle(row, index))
        return { type: 'heading-one', raw: escapeRaw(row) }

      const checkbox = row.match(/^\[([ x])\] (.+)$/i)

      if (checkbox)
        return {
          type: 'checkbox',
          raw: escapeRaw(checkbox[2]),
          external: { checkbox: { select: checkbox[1] !== ' ' } },
        }

      return { type: 'paragraph', raw: escapeRaw(row) }
    }),
  )
}

/**
 * Splits the entities in chapters: each `heading-one` starts one. Content
 * before the first heading opens a chapter named after the file.
 */
export const splitChapters = (
  entities: ImporterEntity[],
  title: string,
): ImporterEntity[][] => {
  const chapters: ImporterEntity[][] = []

  entities.forEach((entity) => {
    if (entity.type === 'heading-one' || !chapters.length) {
      chapters.push(
        entity.type === 'heading-one'
          ? [entity]
          : [{ type: 'heading-one', raw: escapeRaw(title) }, entity],
      )

      return
    }

    chapters[chapters.length - 1].push(entity)
  })

  return chapters.length
    ? chapters
    : [[{ type: 'heading-one', raw: escapeRaw(title) }]]
}

/** Opens the imported content as a new creative project. */
export const createImportedProject = async (
  entities: ImporterEntity[],
  fileName: string,
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  const now = hooks.format.actually('iso')

  const chapters: ContextState[] = splitChapters(entities, fileName).map(
    (list) => ({
      id: hooks.utils.id().uuidv4(),
      // same format of the chapters created in the app
      title: `${unescapeRaw(list[0].raw)} | ${now}`,
      entities: list.map(({ type, raw, external }) => {
        const entity = hooks.factory.entity().create(type, raw)

        return external
          ? { ...entity, external: { ...entity.external, ...external } }
          : entity
      }),
      createdAt: now,
      updatedAt: now,
    }),
  )

  stores.PROJECT.new({
    name: fileName,
    type: 'creative',
    base: 'chapter',
    totalPagesCreated: chapters.length,
    chapters,
  })

  await nextTick()

  stores.AUTH.account.project_id_activity = null

  stores.CONTEXT.load(stores.PROJECT.chapters[0])

  await nextTick()

  if (!hooks.breakpoints.isMobile().value) stores.ABSOLUTE.aside = true

  emitter.emit('plugin-theme-set')

  hooks.toast.success(hooks.i18n.t('toast.project.create'))
}
