import { describe, expect, it, vi } from 'vitest'
import {
  BlobReader,
  BlobWriter,
  TextReader,
  ZipReader,
  ZipWriter,
} from '@zip.js/zip.js'
import { decryptBW, encryptBW, readBW, writeBW } from '../index'

const project = {
  project: { name: 'Projeto', chapters: [] },
  editor: {},
  pdf: {},
}
const json = JSON.stringify(project)

const zipOf = async (files: Record<string, string>) => {
  const writer = new BlobWriter()
  const zip = new ZipWriter(writer)

  for (const [name, content] of Object.entries(files))
    await zip.add(name, new TextReader(content))

  await zip.close()

  return writer.getData()
}

const entryNames = async (blob: Blob) => {
  const reader = new ZipReader(new BlobReader(blob))
  const names = (await reader.getEntries()).map(({ filename }) => filename)

  await reader.close()

  return names
}

describe('extension (.bw)', () => {
  it('writes and reads a project', async () => {
    const blob = await writeBW(json)

    expect(await readBW(blob)).toEqual(project)
  })

  it('writes the mimetype as the first entry', async () => {
    const names = await entryNames(await writeBW(json))

    expect(names[0]).toBe('mimetype')
    expect(names).toContain('data.json')
  })

  it('reads files from older versions (mimetype after data.json)', async () => {
    const blob = await zipOf({
      'data.json': json,
      mimetype: 'application/bw+zip',
    })

    expect(await readBW(blob)).toEqual(project)
  })

  it('encrypts and decrypts with the password', async () => {
    const blob = await encryptBW(json, 'senha')

    expect(await entryNames(blob)).not.toContain('data.json')
    expect(await readBW(blob, async () => 'senha')).toEqual(project)
    expect(await decryptBW(blob, 'senha')).toEqual(project)
  })

  it('rejects a wrong password', async () => {
    const blob = await encryptBW(json, 'senha')

    await expect(readBW(blob, async () => 'outra')).rejects.toThrow(
      'wrong-password',
    )
  })

  it('cancels when no password is typed', async () => {
    const blob = await encryptBW(json, 'senha')

    await expect(readBW(blob, async () => null)).rejects.toThrow('cancelled')
  })

  it('asks for the password only for encrypted files', async () => {
    const getPassword = vi.fn(async () => 'senha')

    await readBW(await writeBW(json), getPassword)

    expect(getPassword).not.toHaveBeenCalled()
  })

  it('rejects a file that is not a zip', async () => {
    await expect(readBW(new Blob(['texto qualquer']))).rejects.toThrow(
      'invalid-bw',
    )
  })

  it('rejects a zip without data.json', async () => {
    await expect(readBW(await zipOf({ 'other.txt': 'x' }))).rejects.toThrow(
      'invalid-bw',
    )
  })

  it('rejects a data.json that is not a JSON object', async () => {
    await expect(
      readBW(await zipOf({ 'data.json': 'not json {' })),
    ).rejects.toThrow('invalid-bw')
    await expect(readBW(await zipOf({ 'data.json': '42' }))).rejects.toThrow(
      'invalid-bw',
    )
  })

  it('rejects an encrypted file with a truncated payload', async () => {
    const writer = new BlobWriter()
    const zip = new ZipWriter(writer)

    await zip.add('meta.json', new TextReader('{"encrypted":true,"version":1}'))
    await zip.add(
      'encrypted.bin',
      new BlobReader(new Blob([new Uint8Array(4)])),
    )
    await zip.close()

    await expect(
      readBW(await writer.getData(), async () => 'senha'),
    ).rejects.toThrow('invalid-bw')
  })

  it('rejects an encrypted file without encrypted.bin', async () => {
    const blob = await zipOf({ 'meta.json': '{"encrypted":true}' })

    await expect(readBW(blob, async () => 'senha')).rejects.toThrow(
      'invalid-bw',
    )
  })

  it('keeps accents and emojis', async () => {
    const text = JSON.stringify({ ...project, extra: 'ação — 📖' })

    expect(await readBW(await writeBW(text))).toEqual(JSON.parse(text))
    expect(
      await readBW(await encryptBW(text, 'çãõ'), async () => 'çãõ'),
    ).toEqual(JSON.parse(text))
  })
})
