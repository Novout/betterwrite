import { ContextState, ImporterEntity, PluginTypes } from 'better-write-types'
import { nextTick } from 'vue-demi'

/** text typed in the editor is stored as HTML: imported text must be too */
export const escapeRaw = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * Plain text → entities: the first line is the title of the chapter, empty
 * lines become line breaks (leading / trailing ones are dropped).
 */
export const txtToEntities = (text: string): ImporterEntity[] => {
  const rows = text.replace(/^﻿/, '').split(/\r?\n/)

  while (rows.length && !rows[0].trim()) rows.shift()
  while (rows.length && !rows[rows.length - 1].trim()) rows.pop()

  return rows.map((row, index) => {
    if (index === 0) return { type: 'heading-one', raw: escapeRaw(row.trim()) }
    if (!row.trim()) return { type: 'line-break', raw: '' }

    return { type: 'paragraph', raw: escapeRaw(row) }
  })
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
      title: list[0].raw,
      entities: list.map(({ type, raw }) =>
        hooks.factory.entity().create(type, raw),
      ),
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
