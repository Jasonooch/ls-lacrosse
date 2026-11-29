import type { CollectionConfig } from 'payload'
import { POSITION_OPTIONS } from './fields/positions'
import { uniquePair } from './fields/uniquePair'

const signedIn = ({ req: { user } }: { req: { user?: unknown } }) => !!user

/** One row per player per season: the single source of truth for who was on which team. */
export const RosterEntries: CollectionConfig = {
  slug: 'roster-entries',
  labels: { singular: 'Roster entry', plural: 'Roster entries' },
  access: { read: () => true, create: signedIn, update: signedIn, delete: signedIn },
  admin: {
    useAsTitle: 'label',
    group: 'Teams & Staff',
    defaultColumns: ['player', 'season', 'jerseyNumber', 'captain', 'allAmerican'],
    description: 'A player on a season. Record only what you know: a season can have just its captains.',
  },
  hooks: {
    beforeValidate: [uniquePair('roster-entries', 'season', 'player', 'This player is already on that season.')],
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
            const sid = siblingData.season ?? originalDoc?.season
            if (!pid || !sid) return undefined
            const [p, s] = await Promise.all([
              req.payload.findByID({ collection: 'players', id: pid, depth: 0, req }),
              req.payload.findByID({ collection: 'years', id: sid, depth: 0, req }),
            ])
            return `${s.year} · ${p.fullName}`
          },
        ],
      },
    },
    { name: 'season', type: 'relationship', relationTo: 'years', required: true, index: true },
    { name: 'player', type: 'relationship', relationTo: 'players', required: true, index: true },
    {
      type: 'row',
      fields: [
        { name: 'jerseyNumber', type: 'number', min: 0, max: 999, admin: { width: '50%' } },
        { name: 'position', type: 'select', options: POSITION_OPTIONS, admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'captain', type: 'checkbox', defaultValue: false, index: true, admin: { width: '50%' } },
        {
          name: 'allAmerican',
          label: 'All-American',
          type: 'checkbox',
          defaultValue: false,
          index: true,
          admin: { width: '50%' },
        },
      ],
    },
  ],
}
