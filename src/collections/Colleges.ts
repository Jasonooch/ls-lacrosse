import type { CollectionConfig } from 'payload'

export const Colleges: CollectionConfig = {
  slug: 'colleges',
  access: {
    read: () => true,
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => !!user,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'updatedAt'],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'e.g. "Cornell", "Washington & Lee"' },
    },
    {
      name: 'careers',
      type: 'join',
      collection: 'college-careers',
      on: 'college',
      admin: { description: 'Players who played here (read-only, from College careers)' },
    },
  ],
}
