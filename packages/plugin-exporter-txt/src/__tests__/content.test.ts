import { describe, expect, it } from 'vitest'
import { txtContent } from '../content'

const options = {
  purge: (raw: string) =>
    raw.replaceAll('b', 'bb').replaceAll('Ana', '<i class="font-bold">Ana</i>'),
  isFixedRaw: (raw: string) => raw === '__EMPTY__',
}

const chapter = (...entities: any[]) => ({ entities }) as any

describe('txt exporter', () => {
  it('keeps breaks, lines, marks and special characters', () => {
    const text = txtContent(
      [
        chapter(
          { type: 'heading-one', raw: 'One' },
          { type: 'paragraph', raw: 'A &amp; B &lt;3&nbsp;<b>x</b>' },
          { type: 'line-break', raw: '' },
          {
            type: 'paragraph',
            raw: 'l1<div>l2</div><div><br></div><div>l3</div>',
          },
          { type: 'paragraph', raw: '__EMPTY__' },
          { type: 'list', raw: 'item' },
          {
            type: 'checkbox',
            raw: 'yes',
            external: { checkbox: { select: true } },
          },
          {
            type: 'checkbox',
            raw: 'no',
            external: { checkbox: { select: false } },
          },
          { type: 'image', raw: 'data:image/png;base64,AA' },
        ),
        chapter({ type: 'heading-one', raw: 'Two' }),
      ],
      options,
    )

    expect(text).toBe(
      'One\n\nA & B <3 x\n\nl1\nl2\n\nl3\n\n- item\n[x] yes\n[ ] no\n\n\nTwo\n',
    )
  })

  it('applies the substitutions once, without leaving tags', () => {
    const text = txtContent(
      [1, 2, 3].map(() => chapter({ type: 'paragraph', raw: '<b>b</b> Ana' })),
      options,
    )

    expect(text).toBe('bb Ana\n\n\nbb Ana\n\n\nbb Ana\n')
  })
})
