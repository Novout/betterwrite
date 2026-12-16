import { describe, expect, it, vi } from 'vitest'
import { PluginEpubSet } from '../set'

const books = vi.hoisted(() => [] as string[][][])

vi.mock('epub-gen3/browser', () => ({
  ready: Promise.resolve(),
  Epub: class {
    constructor(_: object, content: string[][]) {
      books.push(content)
    }
    archive() {
      return new Uint8Array()
    }
  },
}))

const generate = async (options?: { bionicReading: boolean }) => {
  let run: any
  const entity = { type: 'paragraph', raw: 'old' }
  const title = { type: 'heading-one', raw: 'A & <b>B</b>' }
  const toast = { success: vi.fn(), error: vi.fn() }

  PluginEpubSet(
    { on: (_: string, cb: any) => (run = cb) } as any,
    {
      PROJECT: { nameRaw: 'x', chapters: [{ entities: [title, entity] }] },
    } as any,
    {
      storage: {
        normalize: async () => {
          entity.raw = 'new <i class="font-bold text-sm">typed</i>'
        },
      },
      entity: { utils: () => ({ isFixedRaw: () => false }) },
      substitution: { purge: (raw: string) => raw },
      i18n: { t: (key: string) => key },
      toast,
    } as any,
  )

  run(options)
  await vi.waitFor(() => expect(toast.success).toHaveBeenCalled())

  return books.at(-1)![0]
}

describe('epub exporter', () => {
  // same event of the shortcut: no options
  it('includes the text saved right before generating', async () => {
    expect(await generate()).toEqual(['A &amp; B', 'new <b>typed</b>'])
  })

  it('does not break tags in bionic reading', async () => {
    expect(await generate({ bionicReading: true })).toEqual([
      'A &amp; B',
      '<b>ne</b>w <b><b>typ</b>ed</b>',
    ])
  })
})
