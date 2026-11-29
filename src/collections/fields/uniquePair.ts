import type { CollectionBeforeValidateHook } from 'payload'
import { ValidationError } from 'payload'

const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number | string }).id : v)

/** Rejects a document when another one already has the same pair of relationships. */
export const uniquePair =
  (collection: 'roster-entries' | 'college-careers', a: string, b: string, message: string): CollectionBeforeValidateHook =>
  async ({ data, req, originalDoc }) => {
    const av = idOf(data?.[a] ?? originalDoc?.[a])
    const bv = idOf(data?.[b] ?? originalDoc?.[b])
    if (!av || !bv) return data
    const { totalDocs } = await req.payload.count({
      collection,
      req,
      where: {
        [a]: { equals: av },
        [b]: { equals: bv },
        ...(originalDoc?.id ? { id: { not_equals: originalDoc.id } } : {}),
      },
    })
    if (totalDocs > 0) throw new ValidationError({ errors: [{ path: a, message }] })
    return data
  }
