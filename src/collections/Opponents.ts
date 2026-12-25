import type { CollectionConfig } from 'payload'
import { revalidateTags } from './hooks/revalidateTags'

const revalidate = revalidateTags('games')

export const Opponents: CollectionConfig = {
  slug: 'opponents',
  access: {
    read: () => true,
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => !!user,
  },
  admin: {
    defaultColumns: ['name', 'shortName', 'slug', 'updatedAt'],
    useAsTitle: 'name',
  },
  hooks: {
    afterChange: [revalidate],
    afterDelete: [revalidate],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        description: 'Full school/team name',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description: 'Auto-generated from name',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.name) {
              return data.name
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .trim()
            }
            return value
          },
        ],
      },
    },
    {
      name: 'shortName',
      type: 'text',
      required: true,
      admin: {
        description: 'Abbreviated name (e.g., "BC" for "Boston College")',
      },
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        description: 'School/team logo',
      },
    },
    {
      name: 'schoolAddress',
      type: 'textarea',
      required: false,
      admin: {
        description: 'Full school address',
      },
    },
  ],
}
