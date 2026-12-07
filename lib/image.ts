const MAX_BYTES = 8 * 1024 * 1024 // 8 MB
const MAX_DIMENSION = 4000 // cap exported pixels for safety + small files

interface ProcessedImage {
  dataUrl: string
  name: string
  mime: string
  width: number
  height: number
  pngBase64: string // base64 payload without the data: prefix, for PDF/DOCX embedding
}

type ImageError = 'type' | 'size' | 'read'

class ImageProcessingError extends Error {
  code: ImageError
  constructor(code: ImageError, message: string) {
    super(message)
    this.name = 'ImageProcessingError'
    this.code = code
  }
}

function isImageType(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true
  // Fall back to extension check for browsers that report empty type.
  return /\.(png|jpe?g|gif|webp|bmp|avif|svg|ico|tiff?)$/i.test(file.name)
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new ImageProcessingError('read', 'Could not decode image'))
    img.src = src
  })
}

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new ImageProcessingError('read', 'Could not read file'))
    reader.readAsDataURL(file)
  })
}

/**
 * Validate + re-encode any uploaded image to a clean PNG data URL.
 * Re-encoding through canvas strips embedded scripts/metadata and normalizes
 * format for safe preview and PDF/DOCX embedding. SVG rendered via <img> does
 * not execute scripts; canvas re-encode drops any external references.
 */
export async function processImageFile(file: File): Promise<ProcessedImage> {
  if (!isImageType(file)) {
    throw new ImageProcessingError('type', 'Not an image file')
  }
  if (file.size > MAX_BYTES) {
    throw new ImageProcessingError('size', 'Image too large')
  }

  const originalDataUrl = await readAsDataUrl(file)
  const img = await loadImageElement(originalDataUrl)

  let width = img.naturalWidth || img.width
  let height = img.naturalHeight || img.height
  if (width === 0 || height === 0) {
    throw new ImageProcessingError('read', 'Empty image')
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height))
  const targetWidth = Math.max(1, Math.round(width * scale))
  const targetHeight = Math.max(1, Math.round(height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new ImageProcessingError('read', 'Canvas unavailable')
  }
  ctx.clearRect(0, 0, targetWidth, targetHeight)
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

  let dataUrl: string
  try {
    dataUrl = canvas.toDataURL('image/png')
  } catch {
    // Tainted canvas (e.g. SVG with external references). Keep original for
    // preview only; it cannot be embedded in PDF/DOCX safely.
    return {
      dataUrl: originalDataUrl,
      name: safeName(file.name),
      mime: file.type || 'image/*',
      width,
      height,
      pngBase64: '',
    }
  }

  const comma = dataUrl.indexOf(',')
  const pngBase64 = comma >= 0 ? dataUrl.slice(comma + 1) : ''

  return {
    dataUrl,
    name: safeName(file.name),
    mime: 'image/png',
    width: targetWidth,
    height: targetHeight,
    pngBase64,
  }
}

function safeName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? 'image'
  return base.replace(/[^\w.\-]+/g, '_').slice(0, 100) || 'image'
}
