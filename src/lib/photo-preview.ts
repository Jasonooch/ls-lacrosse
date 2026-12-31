import sharp from 'sharp'

// Next Image blurs this small, inline copy while the full photo downloads.
export async function photoPreview(source: Buffer) {
  const preview = await sharp(source)
    .rotate()
    .resize(12, 12, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 40 })
    .toBuffer()
  return `data:image/webp;base64,${preview.toString('base64')}`
}

import { unstable_cache } from 'next/cache'
import type { NewsPhoto } from './image'

const MEDIA_ORIGIN = 'https://media.lslacrosse.com'

export function thumbnailUrlForCdn(photo: NewsPhoto | undefined, size: 'micro' | 'thumbnail') {
  const filename = photo?.sizes?.[size]?.filename
  if (!filename || !photo.updatedAt) return
  const url = new URL(encodeURIComponent(filename), MEDIA_ORIGIN)
  url.searchParams.set('v', photo.updatedAt)
  return url.href
}

const cachedPreview = unstable_cache(
  async (url: string) => {
    const response = await fetch(url, { signal: AbortSignal.timeout(3500) })
    if (!response.ok) throw new Error(`Photo preview HTTP ${response.status}`)
    return photoPreview(Buffer.from(await response.arrayBuffer()))
  },
  ['news-photo-preview'],
  { revalidate: 86400, tags: ['posts'] },
)

export async function withPhotoPreview(photo?: NewsPhoto) {
  const url = thumbnailUrlForCdn(photo, 'thumbnail') ?? thumbnailUrlForCdn(photo, 'micro')
  if (!url) return photo

  try {
    return { ...photo, blurDataURL: await cachedPreview(url) }
  } catch {
    return photo
  }
}
