import 'fake-indexeddb/auto'
import { describe, it, expect, vi } from 'vitest'
import type { ClientStorageOptions } from 'better-write-types'

// IndexedDB that fails every write (blocked, disk full, private mode...)
vi.mock('idb-keyval', async (original) => ({
  ...(await original<typeof import('idb-keyval')>()),
  set: () => Promise.reject(new Error('write failed')),
}))

const { set, get } = await import('../index')

describe('set without IndexedDB', () => {
  it('keeps the localStorage copy when IndexedDB refuses the value', async () => {
    const local: ClientStorageOptions = {
      schema: 'local-storage',
      compress: true,
    }
    const indexed: ClientStorageOptions = {
      schema: 'indexeddb',
      compress: true,
    }

    await set('k', { v: 'saved' }, local)

    await expect(set('k', { v: 'new' }, indexed)).rejects.toThrow()

    expect(await get('k', local)).toEqual({ v: 'saved' })
  })
})
