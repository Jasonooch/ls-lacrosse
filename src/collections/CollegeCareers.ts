import type { CollectionConfig } from 'payload'
import { uniquePair } from './fields/uniquePair'

const signedIn = ({ req: { user } }: { req: { user?: unknown } }) => !!user

/** A player's time at one college. A transfer is simply two rows. */
export const CollegeCareers: CollectionConfig = {
  slug: 'college-careers',
  labels: { singular: 'College career', plural: 'College careers' },
  access: { read: () => true, create: signedIn, update: signedIn, delete: signedIn },
  admin: {
    useAsTitle: 'label',
    group: 'Alumni',
    defaultColumns: ['player', 'college', 'honors'],
  },
  hooks: {
    beforeValidate: [uniquePair('college-careers', 'player', 'college', 'This player already has that college.')],
  },
  fields: [
    {
      name: 'label',
      type: 'text',
      admin: { hidden: true },
      hooks: {
        beforeChange: [
          async ({ siblingData, originalDoc, req }) => {
            const pid = siblingData.player ?? originalDoc?.player
            const cid = siblingData.college ?? originalDoc?.college
            if (!pid || !cid) return undefined
            const [p, c] = await Promise.all([
              req.payload.findByID({ collection: 'players', id: pid, depth: 0, req }),
              req.payload.findByID({ collection: 'colleges', id: cid, depth: 0, req }),
            ])
            return `${p.fullName} · ${c.name}`
          },
        ],
      },
    },
    { name: 'player', type: 'relationship', relationTo: 'players', required: true, index: true },
    { name: 'college', type: 'relationship', relationTo: 'colleges', required: true, index: true },
    {
      name: 'honors',
      label: 'Honors / service',
      type: 'text',
      admin: { description: 'e.g. "Team captain, All-Conference". Shown on the all-time collegiate page.' },
    },
  ],
}
