import { describe, expect, it } from 'vitest'
import { htmlContent } from '../content'
import { inline } from '../inline'

const options = {
  purge: (raw: string) => raw.replaceAll('[[c]]', '©').replaceAll('b', 'B'),
  isFixedRaw: (raw: string) => raw === '__EMPTY__',
  lang: 'pt-BR',
}

const generate = (entities: any[], project = {}) => {
  const html = htmlContent(
    { nameRaw: 'Name', chapters: [{ entities }], ...project } as any,
    options,
  )

  return { html, doc: new DOMParser().parseFromString(html, 'text/html') }
}

describe('html exporter', () => {
  it('writes a complete document with escaped metadata', () => {
    const { html, doc } = generate([], {
      nameRaw: 'A </title><script>x</script>',
      creator: 'Me "I"',
    })

    expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(doc.documentElement.lang).toBe('pt-BR')
    expect(doc.querySelector('script')).toBeNull()
    expect(html).toContain('<meta name="author" content="Me &quot;I&quot;">')
  })

  it('keeps every block at the same level after a break', () => {
    const { html } = generate([
      { type: 'line-break', raw: '' },
      { type: 'paragraph', raw: 'one' },
      { type: 'page-break', raw: '' },
      { type: 'paragraph', raw: '__EMPTY__' },
      { type: 'paragraph', raw: 'two' },
    ])

    expect(html).toContain(
      [
        '<section>',
        '<div class="line-break"></div>',
        '<p>one</p>',
        '<hr class="page-break">',
        '<div class="line-break"></div>',
        '<p>two</p>',
        '</section>',
      ].join('\n'),
    )
  })

  it('does not change the project', () => {
    const entity = {
      type: 'checkbox',
      raw: '[[c]]',
      external: { checkbox: { select: true } },
    }
    const { html } = generate([entity])

    expect(html).toContain('disabled checked><span>©</span>')
    expect(entity.raw).toBe('[[c]]')
  })

  it('groups items in lists and skips empty images', () => {
    const { html } = generate([
      { type: 'list', raw: '1' },
      { type: 'list', raw: '2' },
      { type: 'image', raw: '__EMPTY__' },
      { type: 'drau', raw: '__EMPTY__' },
    ])

    expect(html).toContain('<ul>\n<li>1</li>\n<li>2</li>\n</ul>\n</section>')
    expect(html).not.toContain('<img')
  })

  it('keeps the size and alignment of images', () => {
    const { html } = generate([
      {
        type: 'image',
        raw: 'data:image/png;base64,AA',
        external: {
          image: {
            name: 'cat.png',
            size: { width: 50, height: 20 },
            alignment: 'right',
          },
        },
      },
    ])

    expect(html).toContain(
      '<figure class="right"><img src="data:image/png;base64,AA" alt="cat.png" width="50"></figure>',
    )
  })

  it('cleans the text but keeps formatting and links', () => {
    expect(
      inline(
        'a < b & c &amp; <span class="x"><i class="font-bold text-sm">d</i></span> <i>e</i>',
      ),
    ).toBe('a &lt; b &amp; c &amp; <strong>d</strong> <em>e</em>')
    expect(inline('<a href="https://x.io" onclick="y()">z</a>')).toBe(
      '<a href="https://x.io">z</a>',
    )
    expect(inline('<a href="javascript:y()">z</a><b>open')).toBe(
      'z<strong>open</strong>',
    )
  })
})
