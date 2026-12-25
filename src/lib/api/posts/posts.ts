import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import type { Year } from '@/types/cms'
import type { SerializedEditorState } from 'lexical'

export type Post = {
  id: string;
  title: string;
  slug: string;
  content?: SerializedEditorState;
  heroImage?: {
    url?: string | null;
    alt?: string;
    focalX?: number | null;
    focalY?: number | null;
    sizes?: {
      micro?: { url?: string | null };
      thumbnail?: { url?: string | null };
      card?: { url?: string | null };
    };
  };
  publishedAt?: string;
  season?: Year;
  photoAttribution?: string;
};

export async function getPosts({
  limit = 12,
  page = 1,
  excludeSlug,
  slug,
  select,
}: {
  limit?: number;
  page?: number;
  excludeSlug?: string;
  slug?: string;
  select?: Record<string, true>;
} = {}): Promise<{
  docs: Post[];
  totalDocs?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}> {
  const selectKey = select ? Object.keys(select).sort().join(',') : 'all'
  const cacheKey = ['posts', String(limit), String(page), slug ?? '', excludeSlug ?? '', selectKey]

  return unstable_cache(
    async () => {
      const payload = await getPayload({ config })

      // The Local API skips access control, so drafts have to be excluded here too
      const conditions: Record<string, unknown>[] = [{ _status: { equals: 'published' } }]
      if (slug) conditions.push({ slug: { equals: slug } })
      if (excludeSlug) conditions.push({ slug: { not_equals: excludeSlug } })

      const result = await payload.find({
        collection: 'posts',
        depth: 1,
        sort: '-publishedAt',
        limit,
        page,
        where: { and: conditions },
        ...(select && { select }),
      })

      return {
        docs: result.docs as unknown as Post[],
        totalDocs: result.totalDocs,
        totalPages: result.totalPages,
        hasNextPage: result.hasNextPage,
        hasPrevPage: result.hasPrevPage,
      }
    },
    cacheKey,
    { revalidate: 3600, tags: ['posts'] },
  )()
}
