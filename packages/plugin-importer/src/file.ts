import { ImporterFormat } from 'better-write-types'

const FORMATS: Record<string, ImporterFormat> = {
  bw: 'bw',
  docx: 'docx',
  // the old binary format can't be read, but some of these files are a .docx
  // with another name. The importer explains what to do with the others
  doc: 'docx',
  txt: 'txt',
}

const EXTENSION = /\.(bw|docx?|txt)$/i

/** importer of a file, by its extension; `null` when there isn't one */
export const getImporter = (name: string) => {
  const extension = name.match(EXTENSION)?.[1].toLowerCase()

  if (!extension) return null

  return {
    event: `plugin-importer-${FORMATS[extension]}` as const,
    fileName: name.replace(EXTENSION, ''),
  }
}

const decode = (buffer: ArrayBuffer, encoding: string, fatal = false) =>
  new TextDecoder(encoding, { fatal }).decode(buffer)

/**
 * Text of a file. Besides UTF-8, reads what older versions of Notepad save:
 * UTF-16 and ANSI (Windows-1252), otherwise the accents would be lost.
 */
export const readText = async (data: string | Blob): Promise<string> => {
  if (typeof data === 'string') return data

  const buffer = await data.arrayBuffer()
  const [first, second] = new Uint8Array(buffer, 0, Math.min(2, data.size))

  if (first === 0xff && second === 0xfe) return decode(buffer, 'utf-16le')
  if (first === 0xfe && second === 0xff) return decode(buffer, 'utf-16be')

  try {
    return decode(buffer, 'utf-8', true)
  } catch {
    return decode(buffer, 'windows-1252')
  }
}
