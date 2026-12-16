/** longest side of the converted vectors, in pixels */
const VECTOR_SIZE = 2000

const isVector = (raw: string) =>
  raw.startsWith('<svg') || raw.startsWith('data:image/svg')

/** formats accepted by every document; checked by the file itself */
const isSupported = (raw: string) =>
  /^data:image\/(?:png|jpe?g);base64,(?:iVBOR|\/9j\/)/.test(raw)

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })

/** original size of the image, in pixels */
export const getImageSize = async (src: string) => {
  const { naturalWidth, naturalHeight } = await loadImage(src)

  return { width: naturalWidth, height: naturalHeight }
}

/**
 * Image in a format accepted by PDF and DOCX (SVG, GIF, WebP... are converted to
 * PNG), or `null` if it can't be read: one broken image must not lose the whole
 * document. `size` is the box of a vector without its own proportions.
 */
export const getDocumentImage = async (
  raw: string | undefined,
  size?: { width: number; height: number },
): Promise<string | null> => {
  if (!raw) return null
  if (isSupported(raw)) return raw
  if (!/^(?:<svg|data:image\/|blob:|https?:\/\/)/.test(raw)) return null

  try {
    const image = await loadImage(
      raw.startsWith('<svg')
        ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(raw)}`
        : raw,
    )

    let width = image.naturalWidth
    let height = image.naturalHeight

    if (isVector(raw)) {
      if (size?.width && size?.height) ({ width, height } = size)

      const scale = VECTOR_SIZE / Math.max(width, height)

      width = Math.round(width * scale)
      height = Math.round(height * scale)
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d')!.drawImage(image, 0, 0, width, height)

    const url = canvas.toDataURL('image/png')

    return isSupported(url) ? url : null
  } catch {
    return null
  }
}
