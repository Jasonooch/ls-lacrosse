// Large photos are resized from the original upload: Payload's 875px version is blurry on
// high-density screens, and compressing it a second time makes that worse.
export const HERO_QUALITY = 70

// Dark gray 1x1 SVG placeholder for news images (dark overlay cards)
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect fill="#111827"/></svg>'
export const NEWS_BLUR_DATA_URL = `data:image/svg+xml;base64,${btoa(svg)}`

type PhotoSize = { filename?: string | null; width?: number | null; url?: string | null }

export type NewsPhoto = {
  url?: string | null
  updatedAt?: string
  alt?: string
  focalX?: number | null
  focalY?: number | null
  blurDataURL?: string | null
  sizes?: Partial<Record<'micro' | 'thumbnail', PhotoSize>>
}

const MEDIA_ORIGIN = 'https://media.lslacrosse.com'

export function thumbnailUrlForCdn(photo: NewsPhoto | undefined, size: 'micro' | 'thumbnail') {
  const filename = photo?.sizes?.[size]?.filename
  if (!filename || !photo.updatedAt) return
  const url = new URL(encodeURIComponent(filename), MEDIA_ORIGIN)
  url.searchParams.set('v', photo.updatedAt)
  return url.href
}
