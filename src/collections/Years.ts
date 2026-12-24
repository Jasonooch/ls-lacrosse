import type { CollectionConfig } from 'payload'
import { rollForward } from './endpoints/rollForward'
import { revalidateTags } from './hooks/revalidateTags'

const revalidate = revalidateTags('games', 'rosters', 'posts')

export const Years: CollectionConfig = {
  slug: 'years',
  access: {
    read: () => true, // Allow anyone to read years
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => !!user,
  },
  labels: { singular: 'Season', plural: 'Seasons' },
  admin: {
    useAsTitle: 'year',
    defaultColumns: ['year', 'result', 'rosterStatus', 'scheduleStatus'],
  },
  endpoints: [rollForward],
  hooks: {
    afterChange: [revalidate],
    afterDelete: [revalidate],
  },
  fields: [
    {
      name: 'year',
      label: 'Year',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'result',
      type: 'select',
      options: [
        { label: 'State champions', value: 'champions' },
        { label: 'State finalists', value: 'finalists' },
        { label: 'State semifinals', value: 'semifinals' },
        { label: 'State quarterfinals', value: 'quarterfinals' },
        { label: 'Made playoffs', value: 'playoffs' },
        { label: 'Missed playoffs', value: 'missed' },
      ],
      admin: { description: 'End-of-season result. Optional: leave empty if unknown.' },
    },
    {
      name: 'resultNotes',
      type: 'text',
      admin: { description: 'Free text, e.g. "Lost in the semifinal to Xaverian"' },
    },
    {
      type: 'row',
      fields: [
        { name: 'wins', type: 'number', min: 0, admin: { width: '33%' } },
        { name: 'losses', type: 'number', min: 0, admin: { width: '33%' } },
        { name: 'ties', type: 'number', min: 0, admin: { width: '33%' } },
      ],
    },
    {
      name: 'scheduleStatus',
      type: 'select',
      defaultValue: 'unknown',
      options: [
        { label: 'Complete', value: 'complete' },
        { label: 'Partial', value: 'partial' },
        { label: 'Unknown', value: 'unknown' },
      ],
      admin: {
        description: 'How complete the Games entries are. Shows the stored record when not "complete".',
      },
    },
    {
      name: 'rosterStatus',
      type: 'select',
      defaultValue: 'unknown',
      options: [
        { label: 'Complete', value: 'complete' },
        { label: 'Partial', value: 'partial' },
        { label: 'Unknown', value: 'unknown' },
      ],
      admin: { description: 'How complete the roster is. "Partial" shows known players only.' },
    },
    {
      name: 'games',
      type: 'join',
      collection: 'games',
      on: 'season',
      defaultLimit: 40,
      defaultSort: 'date',
      admin: { description: 'The schedule for this season. Add or edit games in the Games collection.' },
    },
    {
      name: 'rollForward',
      type: 'ui',
      admin: { components: { Field: '/components/admin/RollForward#RollForward' } },
    },
    {
      name: 'roster',
      type: 'join',
      collection: 'roster-entries',
      on: 'season',
      defaultLimit: 100,
      defaultSort: 'jerseyNumber',
      admin: { description: 'Everyone recorded for this season. Add players here or use the copy button above.' },
    },
  ],
}
