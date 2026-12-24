import type { Access } from 'payload'

/** Read access for collections with drafts: visitors only see published documents. */
export const publishedOrSignedIn: Access = ({ req: { user } }) =>
  user ? true : { _status: { equals: 'published' } }
