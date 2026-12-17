import {
  BlobReader,
  BlobWriter,
  Entry,
  FileEntry,
  TextReader,
  TextWriter,
  ZipReader,
  ZipWriter,
} from '@zip.js/zip.js'
import { ProjectObject } from 'better-write-types'
import { destr } from 'destr'

const MIMETYPE = 'application/bw+zip'

export const writeMimetype = (): TextReader => new TextReader(MIMETYPE)

/** like EPUB/ODF, the mimetype goes first and uncompressed */
const createZip = async (
  files: (zip: ZipWriter<Blob>) => Promise<void>,
): Promise<Blob> => {
  const writer = new BlobWriter()
  const zip = new ZipWriter(writer)

  await zip.add('mimetype', writeMimetype(), { level: 0 })
  await files(zip)
  await zip.close()

  return writer.getData()
}

export const writeBW = (data: string): Promise<Blob> =>
  createZip(async (zip) => {
    await zip.add('data.json', new TextReader(data))
  })

// --- WebCrypto helpers ---

const PBKDF2_ITERATIONS = 200_000
const SALT_LEN = 16
const IV_LEN = 12
/** AES-GCM appends a 16-byte authentication tag */
const TAG_LEN = 16

const deriveKey = async (
  password: string,
  salt: Uint8Array,
): Promise<CryptoKey> => {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  )

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export const encryptBW = async (
  data: string,
  password: string,
): Promise<Blob> => {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LEN))
  const iv = crypto.getRandomValues(new Uint8Array(IV_LEN))
  const key = await deriveKey(password, salt)

  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      new TextEncoder().encode(data),
    ),
  )

  // layout: [16 salt][12 iv][...ciphertext]
  const payload = new Uint8Array(SALT_LEN + IV_LEN + ciphertext.byteLength)
  payload.set(salt, 0)
  payload.set(iv, SALT_LEN)
  payload.set(ciphertext, SALT_LEN + IV_LEN)

  return createZip(async (zip) => {
    await zip.add(
      'meta.json',
      new TextReader(JSON.stringify({ encrypted: true, version: 1 })),
    )
    await zip.add('encrypted.bin', new BlobReader(new Blob([payload])))
  })
}

/** opens the zip, runs `fn` with its entries and always closes the reader */
const withEntries = async <T>(
  blob: Blob,
  fn: (entries: Entry[]) => Promise<T>,
): Promise<T> => {
  const reader = new ZipReader(new BlobReader(blob))

  try {
    const entries = await reader.getEntries().catch(() => {
      throw new Error('invalid-bw')
    })

    return await fn(entries)
  } finally {
    await reader.close().catch(() => {})
  }
}

const findFile = (entries: Entry[], name: string): FileEntry | undefined =>
  entries.find(
    (entry): entry is FileEntry => entry.filename === name && !entry.directory,
  )

const isEncrypted = (entries: Entry[]) =>
  entries.some(({ filename }) => filename === 'meta.json')

const parseProject = (text: string): ProjectObject => {
  const content = destr<unknown>(text)

  if (!content || typeof content !== 'object' || Array.isArray(content))
    throw new Error('invalid-bw')

  return content as ProjectObject
}

const decryptEntries = async (
  entries: Entry[],
  password: string,
): Promise<ProjectObject> => {
  const entry = findFile(entries, 'encrypted.bin')

  if (!entry) throw new Error('invalid-bw')

  const payload = new Uint8Array(
    await (await entry.getData(new BlobWriter())).arrayBuffer(),
  )

  if (payload.byteLength < SALT_LEN + IV_LEN + TAG_LEN)
    throw new Error('invalid-bw')

  const salt = payload.slice(0, SALT_LEN)
  const iv = payload.slice(SALT_LEN, SALT_LEN + IV_LEN)
  const ciphertext = payload.slice(SALT_LEN + IV_LEN)

  const key = await deriveKey(password, salt)

  let plaintext: ArrayBuffer

  try {
    plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext,
    )
  } catch {
    throw new Error('wrong-password')
  }

  return parseProject(new TextDecoder().decode(plaintext))
}

export const decryptBW = (
  blob: Blob,
  password: string,
): Promise<ProjectObject> =>
  withEntries(blob, (entries) => decryptEntries(entries, password))

export const readBW = (
  blob: Blob,
  getPassword?: () => Promise<string | null>,
): Promise<ProjectObject> =>
  withEntries(blob, async (entries) => {
    if (isEncrypted(entries)) {
      if (!getPassword)
        throw new Error('File is encrypted but no password provider was given')

      const password = await getPassword()

      if (password === null) throw new Error('cancelled')

      return decryptEntries(entries, password)
    }

    const entry = findFile(entries, 'data.json')

    if (!entry) throw new Error('invalid-bw')

    return parseProject(await entry.getData(new TextWriter()))
  })
