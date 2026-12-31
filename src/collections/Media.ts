import { randomUUID } from 'node:crypto'
import { HERO_AVIF_EFFORT, HERO_AVIF_QUALITY, HERO_WIDTHS, heroSizeName } from '../lib/image'
import type { CollectionConfig } from 'payload'
import { revalidateTags } from './hooks/revalidateTags'

// Post heroes, opponent logos and inductee photos all come from this collection
const revalidate = revalidateTags('posts', 'games', 'hall-of-fame')

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  hooks: {
    afterChange: [revalidate],
    afterDelete: [revalidate],
  },
  upload: {
    // Files are streamed through /api/media/file. Without this header the CDN never stores them and
    // every view runs a function. Not `immutable`: moving a focal point rewrites the resized files
    // under the same names, so those edits take up to about a day to show.
    modifyResponseHeaders: ({ headers }) => {
      headers.set(
        'Cache-Control',
        'public, max-age=3600, s-maxage=86400, stale-while-revalidate=2592000',
      )
      return headers
    },
    focalPoint: true,
    crop: false,
    imageSizes: [
      {
        name: 'micro',
        width: 180,
        height: 180,
        position: 'centre',
        formatOptions: { format: 'webp', options: { quality: 70 } },
      },
      {
        name: 'thumbnail',
        width: 430,
        formatOptions: { format: 'webp', options: { quality: 75 } },
      },
      {
        name: 'card',
        width: 875,
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      ...HERO_WIDTHS.map((width, index) => ({
        name: heroSizeName(width),
        width,
        // Only the smallest variant needs to exist when the original is narrower.
        ...(index === 0 ? { withoutEnlargement: true } : {}),
        generateImageName: () => `news-hero-${width}-${randomUUID()}.avif`,
        formatOptions: {
          format: 'avif' as const,
          options: { quality: HERO_AVIF_QUALITY, effort: HERO_AVIF_EFFORT },
        },
      })),
    ],
  },
}
