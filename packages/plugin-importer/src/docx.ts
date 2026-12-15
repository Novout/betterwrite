import * as zip from '@zip.js/zip.js'
import { destr } from 'destr'
import { xml2json } from 'xml-js'
import {
  EntityType,
  ImporterData,
  ImporterEntity,
  ImporterParams,
  PluginTypes,
} from 'better-write-types'
import { On } from 'better-write-plugin-core'
import { createImportedProject, escapeRaw } from './chapters'

const extractFilter = async (
  entries: zip.Entry[],
): Promise<any[] | undefined> => {
  const arr: any = []

  if (entries.length) {
    for (const target of entries) {
      if (target.filename === 'word/document.xml') {
        // @ts-ignore
        const text = await target.getData(new zip.TextWriter())

        const result = await xml2json(text, {
          compact: true,
          elementNameFn: (val) => {
            return val.replace('w:', '').replace('_', '').replace('xml:', '')
          },
          ignoreComment: true,
          ignoreDeclaration: true,
          spaces: 2,
        })

        arr.push(destr(result))
      }
    }

    return arr
  }

  return undefined
}

// <w:r> / <w:t> come as an object (one) or an array (many) from xml-js
const list = (value: any): any[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value]

const isOn = (prop: any) =>
  !!prop && !['0', 'false', 'none'].includes(prop?._attributes?.['w:val'])

/**
 * Text of a paragraph. Word splits it in runs whenever the formatting
 * changes: all of them are read, keeping bold / italic / underline.
 */
const paragraphRaw = (paragraph: any): string =>
  [
    ...list(paragraph?.r),
    ...list(paragraph?.hyperlink).flatMap((link) => list(link?.r)),
  ]
    .map((run) => {
      let text = escapeRaw(
        list(run?.t)
          .map((t) => t?._text ?? '')
          .join(''),
      )

      if (!text) return ''

      if (isOn(run?.rPr?.u)) text = `<u>${text}</u>`
      if (isOn(run?.rPr?.i)) text = `<i>${text}</i>`
      if (isOn(run?.rPr?.b)) text = `<b>${text}</b>`

      return text
    })
    .join('')

const headingType = (style?: string): EntityType | null => {
  switch (style) {
    // same levels as before: each heading-one opens a chapter
    case 'Title':
    case 'Heading1':
    case 'Heading2':
      return 'heading-one'
    case 'Heading3':
    case 'Heading4':
      return 'heading-two'
    case 'Heading5':
    case 'Heading6':
      return 'heading-three'
  }

  return null
}

const DocxToBW = async (arr: Record<string, any>[]): Promise<ImporterData> => {
  const result: ImporterEntity[] = []

  arr.forEach((data) => {
    list(data?.document?.body?.p).forEach((target: any) => {
      const raw = paragraphRaw(target)

      if (!raw.trim()) return

      const style = target?.pPr?.pStyle?._attributes?.['w:val']
      const heading = headingType(style)

      result.push({
        type: heading ?? 'paragraph',
        // headings keep the text only
        raw: heading ? raw.replace(/<\/?[biu]>/g, '') : raw,
      })
    })
  })

  return {
    entities: result,
  }
}

export const DocxToJson = async (data: string): Promise<ImporterData> => {
  const reader = await new zip.ZipReader(new zip.Data64URIReader(data))

  const entries = await reader.getEntries()

  const arr = await extractFilter(entries)

  await reader.close()

  if (!arr) {
    return {
      entities: [],
    }
  }

  const final = DocxToBW(arr)

  return final
}

export const DOCXSet = (
  emitter: PluginTypes.PluginEmitter,
  stores: PluginTypes.PluginStores,
  hooks: PluginTypes.PluginHooks,
) => {
  On.externals().PluginImporterDOCX(emitter, [
    async ({ data, fileName }: ImporterParams) => {
      const content = await DocxToJson(data)

      await createImportedProject(
        content.entities,
        fileName,
        emitter,
        stores,
        hooks,
      )
    },
    () => {},
  ])
}
