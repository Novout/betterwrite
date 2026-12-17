import * as indexeddb from 'idb-keyval'
import { destr } from 'destr'
import lz from 'lz-string'
import type { ClientStorageOptions, Maybe } from 'better-write-types'

// used for force indexeddb use in FF4 browsers and in specific TWA android build's. Even though indexeddb is not supported in some older versions, local saving will work correctly in any modern browser or environment.
const isLocalSupported = typeof Storage !== 'undefined'

/**
 * Stores a value in the schema of `options`. A copy in the other storage is
 * only removed after the new one is stored: removing it first would leave the
 * data nowhere when the write fails (e.g. localStorage quota, IndexedDB
 * errors). Rejects when the value could not be stored.
 */
export async function set<T extends unknown>(
  key: string,
  data: T,
  options: ClientStorageOptions,
): Promise<string> {
  if (!isLocalSupported) {
    options.schema = 'indexeddb'
  }

  const str = JSON.stringify(data)
  const strResolved = options.compress ? lz.compress(str) : str

  if (options.schema === 'indexeddb') {
    await indexeddb.set(key, strResolved)

    if (isLocalSupported) localStorage.removeItem(key)

    return key
  }

  // throws when the quota is exceeded, keeping the IndexedDB copy
  localStorage.setItem(key, strResolved)

  await indexeddb.del(key).catch(() => {})

  return key
}

export function get<T extends unknown>(
  key: string,
  options: ClientStorageOptions,
): Promise<Maybe<T>> {
  if (!isLocalSupported) {
    options.schema = 'indexeddb'
  }

  return new Promise((res) => {
    const item = isLocalSupported ? localStorage.getItem(key) : false

    if (item)
      res(
        item ? destr(options.compress ? lz.decompress(item) : item) : undefined,
      )

    indexeddb
      .get<T>(key)
      .then((value) => {
        res(
          value
            ? destr(options.compress ? lz.decompress(value) : value)
            : undefined,
        )
      })
      .catch(() => {
        res(undefined)
      })
  })
}

export async function exclude(key: string) {
  if (isLocalSupported) localStorage.removeItem(key)

  await indexeddb.del(key).catch(() => {})
}

/** keys stored by the app, in both storages */
export async function keys(): Promise<string[]> {
  const stored = await indexeddb.keys().catch(() => [] as IDBValidKey[])
  const local = isLocalSupported ? Object.keys(localStorage) : []

  return [...new Set([...local, ...stored.map(String)])]
}

export * from './projects'
