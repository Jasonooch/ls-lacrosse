import { revalidateTag } from 'next/cache'

/**
 * afterChange/afterDelete hook that clears the cached frontend data carrying the given tags
 * (see the `unstable_cache` calls in src/lib/api).
 */
export const revalidateTags =
  (...tags: string[]) =>
  () => {
    try {
      tags.forEach((tag) => revalidateTag(tag))
    } catch {
      // Not running inside Next (e.g. seed script or `payload run`): there is no cache to clear
    }
  }
