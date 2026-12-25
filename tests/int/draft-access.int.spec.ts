import { describe, expect, it } from 'vitest'
import { Games } from '@/collections/Games'
import { Posts } from '@/collections/Posts'
import { Rosters } from '@/collections/Rosters'

const read = (collection: typeof Posts, user: unknown) =>
  collection.access!.read!({ req: { user } } as never)

describe.each([
  ['posts', Posts],
  ['games', Games],
  ['rosters', Rosters],
])('%s read access', (_name, collection) => {
  it('limits visitors to published documents', () => {
    expect(read(collection, null)).toEqual({ _status: { equals: 'published' } })
  })

  it('lets signed-in admins read drafts', () => {
    expect(read(collection, { id: 1 })).toBe(true)
  })
})
