// Large photos are resized from the original upload: Payload's 875px version is blurry on
// high-density screens, and compressing it a second time makes that worse.
export const HERO_QUALITY = 70
export const HERO_AVIF_QUALITY = HERO_QUALITY - 20
export const HERO_AVIF_EFFORT = 3
export const HERO_WIDTHS = [640, 750, 875, 1200, 1750] as const

type HeroWidth = (typeof HERO_WIDTHS)[number]
export const heroSizeName = (width: HeroWidth): `avif${HeroWidth}` => `avif${width}`

// Dark gray 1x1 SVG placeholder for news images (dark overlay cards)
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect fill="#111827"/></svg>'
export const NEWS_BLUR_DATA_URL = `data:image/svg+xml;base64,${btoa(svg)}`

type PhotoSize = {
  filename?: string | null
  width?: number | null
  height?: number | null
  url?: string | null
}

export type NewsPhoto = {
  url?: string | null
  updatedAt?: string
  alt?: string
  width?: number | null
  height?: number | null
  mimeType?: string | null
  focalX?: number | null
  focalY?: number | null
  blurDataURL?: string | null
  sizes?: Partial<Record<'micro' | 'thumbnail' | ReturnType<typeof heroSizeName>, PhotoSize>>
}

const MEDIA_ORIGIN = 'https://media.lslacrosse.com'

export function thumbnailUrlForCdn(photo: NewsPhoto | undefined, size: 'micro' | 'thumbnail') {
  const filename = photo?.sizes?.[size]?.filename
  if (!filename || !photo.updatedAt) return
  const url = new URL(encodeURIComponent(filename), MEDIA_ORIGIN)
  url.searchParams.set('v', photo.updatedAt)
  return url.href
}

export function avifHeroSrcSet(photo?: NewsPhoto) {
  if (!photo?.updatedAt || photo.mimeType === 'image/gif') return
  const candidates = new Map<number, string>()
  for (const width of HERO_WIDTHS) {
    const size = photo.sizes?.[heroSizeName(width)]
    if (!size?.filename || !size.width || !size.height) continue
    // Payload can report a reduced height for single-frame AVIF output from an animated upload.
    if (
      photo.width &&
      photo.height &&
      Math.abs(size.height - (size.width * photo.height) / photo.width) > 1
    )
      continue
    const url = new URL(encodeURIComponent(size.filename), MEDIA_ORIGIN)
    url.searchParams.set('v', photo.updatedAt)
    candidates.set(size.width, url.href)
  }
  return [...candidates].map(([width, url]) => `${url} ${width}w`).join(', ')
}
