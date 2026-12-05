/**
 * Drawings are stored as SVG markup and rendered with innerHTML. Projects can
 * be imported from other people (.bw files), so the markup is reduced to the
 * shapes drauu produces: no scripts, event handlers, foreignObject or
 * external references.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'

const ALLOWED_TAGS = new Set([
  'g',
  'path',
  'line',
  'rect',
  'ellipse',
  'circle',
  'polyline',
  'polygon',
  'defs',
  'marker',
])

const ALLOWED_ATTRS = new Set([
  'id',
  'd',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'width',
  'height',
  'points',
  'fill',
  'fill-opacity',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-opacity',
  'opacity',
  'transform',
  'viewBox',
  'refX',
  'refY',
  'markerWidth',
  'markerHeight',
  'markerUnits',
  'orient',
  'marker-start',
  'marker-end',
])

// only local references are allowed (drauu arrows use url(#marker-id))
const isSafeValue = (value: string) => {
  const v = value.replace(/\s+/g, '').toLowerCase()

  if (v.includes('javascript:') || v.includes('data:')) return false
  if (v.includes('url(') && !/^url\(#[\w-]+\)$/.test(v)) return false

  return true
}

const clean = (node: Element) => {
  ;Array.from(node.children).forEach((child) => {
    if (child.namespaceURI !== SVG_NS || !ALLOWED_TAGS.has(child.localName)) {
      child.remove()
      return
    }

    ;Array.from(child.attributes).forEach((attr) => {
      if (!ALLOWED_ATTRS.has(attr.name) || !isSafeValue(attr.value))
        child.removeAttribute(attr.name)
    })

    clean(child)
  })

  // text nodes are not part of a drawing
  ;Array.from(node.childNodes).forEach((child) => {
    if (child.nodeType !== 1) child.remove()
  })
}

/** sanitizes the inner markup of a drawing `<svg>` */
export const sanitizeDrawing = (markup: string): string => {
  if (!markup) return ''

  try {
    const doc = new DOMParser().parseFromString(
      `<svg xmlns="${SVG_NS}">${markup}</svg>`,
      'image/svg+xml',
    )
    const root = doc.documentElement

    if (!root || root.localName !== 'svg' || doc.querySelector('parsererror'))
      return ''

    clean(root)

    const serializer = new XMLSerializer()

    return Array.from(root.children)
      .map((child) => serializer.serializeToString(child))
      .join('')
      .replace(/ xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '')
  } catch {
    return ''
  }
}
