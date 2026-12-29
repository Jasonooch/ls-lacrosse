import config from '@payload-config'
import { getEasternYear } from '@/lib/date-time'
import { getPayload } from 'payload'
import { formatWLT, getSeasonRecord, type RecordGame } from '@/lib/season-record'
import type { Player, Year } from '@/payload-types'
import draftPlayers from './astro-players.json'
import draftSeasons from './astro-seasons.json'

export type HistoryPlayer = {
  id: number
  name: string
  year: string
  college?: string
  honors?: string | null
}

function playerName(player: Player) {
  return player.fullName || `${player.firstName} ${player.lastName}`
}

// Match the draft entries against Payload without collapsing distinct Payload players.
function historyPlayerKey({ year, name, college }: HistoryPlayer, includeCollege: boolean) {
  const fields = includeCollege ? [year, name, college ?? ''] : [year, name]
  return JSON.stringify(fields.map((field) => field.trim().replace(/\s+/g, ' ').toLowerCase()))
}

export async function getCollegiatePlayers(): Promise<HistoryPlayer[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'college-careers',
    depth: 2,
    pagination: false,
    overrideAccess: false,
  })

  const current = docs.flatMap(({ id, player, college, honors }) => {
    if (typeof player !== 'object' || typeof college !== 'object') return []
    if (typeof player.graduationYear !== 'object') return []
    return [
      {
        id,
        year: player.graduationYear.year,
        name: playerName(player),
        college: college.name,
        honors,
      },
    ]
  })
  const currentKeys = new Set(current.map((player) => historyPlayerKey(player, true)))
  return [
    ...current,
    ...draftPlayers.collegiate.filter((player) => !currentKeys.has(historyPlayerKey(player, true))),
  ]
}

export async function getAllAmericans(): Promise<HistoryPlayer[]> {
  const payload = await getPayload({ config })
  const [entries, legacy, collegiate] = await Promise.all([
    payload.find({
      collection: 'roster-entries',
      where: { allAmerican: { equals: true } },
      depth: 1,
      pagination: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'players',
      where: { allAmerican: { equals: true } },
      depth: 1,
      pagination: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'college-careers',
      depth: 1,
      pagination: false,
      overrideAccess: false,
    }),
  ])

  const colleges = new Map<number, Set<string>>()
  for (const { player, college } of collegiate.docs) {
    if (typeof college !== 'object') continue
    const playerId = typeof player === 'object' ? player.id : player
    const names = colleges.get(playerId) ?? new Set<string>()
    names.add(college.name)
    colleges.set(playerId, names)
  }

  const honorees = new Map<string, HistoryPlayer>()
  function add(player: Player, season: Year) {
    honorees.set(`${season.year}:${player.id}`, {
      id: player.id,
      name: playerName(player),
      year: season.year,
      college: [...(colleges.get(player.id) ?? [])].sort().join(', '),
    })
  }

  for (const { player, season } of entries.docs) {
    if (typeof player === 'object' && typeof season === 'object') add(player, season)
  }
  for (const player of legacy.docs) {
    for (const season of player.allAmericanYears ?? []) {
      if (typeof season === 'object') add(player, season)
    }
  }

  const draftByAward = new Map(
    draftPlayers['all-americans'].map((player) => [historyPlayerKey(player, false), player]),
  )
  const current = [...honorees.values()].map((player) => {
    const key = historyPlayerKey(player, false)
    const draft = draftByAward.get(key)
    return { ...player, college: player.college || draft?.college }
  })
  const currentKeys = new Set(current.map((player) => historyPlayerKey(player, false)))
  return [
    ...current,
    ...[...draftByAward].flatMap(([key, player]) => (currentKeys.has(key) ? [] : [player])),
  ]
}

const outcomes: Record<NonNullable<Year['result']>, string> = {
  champions: 'State champions',
  finalists: 'State finalists',
  semifinals: 'State semifinals',
  quarterfinals: 'State quarterfinals',
  playoffs: 'Made playoffs',
  missed: 'Missed playoffs',
}

export async function getSeasonHistory() {
  const payload = await getPayload({ config })
  // Level names are staff-only in Payload. Resolve the ID internally, then
  // apply public access rules to the coaching and game records.
  const { docs: levels } = await payload.find({
    collection: 'levels',
    select: { name: true },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const varsityIds = levels
    .filter(({ name }) => name.trim().toLowerCase() === 'varsity')
    .map(({ id }) => id)

  const [seasons, captains, staff, games] = await Promise.all([
    payload.find({
      collection: 'years',
      select: {
        year: true,
        result: true,
        resultNotes: true,
        wins: true,
        losses: true,
        ties: true,
        scheduleStatus: true,
      },
      depth: 0,
      pagination: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'roster-entries',
      where: { captain: { equals: true } },
      select: { season: true, player: true },
      depth: 1,
      pagination: false,
      overrideAccess: false,
    }),
    varsityIds.length === 0
      ? { docs: [] as never[] }
      : payload.find({
          collection: 'coaching-staff',
          where: { level: { in: varsityIds } },
          depth: 1,
          pagination: false,
          overrideAccess: false,
        }),
    varsityIds.length === 0
      ? { docs: [] as never[] }
      : payload.find({
          collection: 'games',
          where: {
            level: { in: varsityIds },
            gameType: { in: ['regular-season', 'playoffs'] },
            lsFinal: { exists: true },
            opponentFinal: { exists: true },
            _status: { equals: 'published' },
          },
          select: {
            season: true,
            date: true,
            location: true,
            gameType: true,
            lsFinal: true,
            opponentFinal: true,
          },
          depth: 0,
          pagination: false,
          overrideAccess: false,
        }),
  ])

  const captainsBySeason = new Map<number, string[]>()
  for (const { season, player } of captains.docs) {
    if (typeof player !== 'object') continue
    const id = typeof season === 'object' ? season.id : season
    const names = captainsBySeason.get(id) ?? []
    names.push(playerName(player))
    captainsBySeason.set(id, names)
  }

  const staffByYear = new Map<string, { head: Set<string>; assistant: Set<string> }>()
  for (const { year, coaches } of staff.docs) {
    const roles = staffByYear.get(year) ?? { head: new Set<string>(), assistant: new Set<string>() }
    for (const { coach, role } of coaches ?? []) {
      if (typeof coach === 'object' && role) {
        roles[role].add(coach.fullName || `${coach.firstName} ${coach.lastName}`)
      }
    }
    staffByYear.set(year, roles)
  }

  const gamesBySeason = new Map<number, RecordGame[]>()
  for (const { season, location, ...game } of games.docs) {
    const id = typeof season === 'object' ? season.id : season
    const seasonGames = gamesBySeason.get(id) ?? []
    seasonGames.push({ ...game, location: location ?? '' })
    gamesBySeason.set(id, seasonGames)
  }

  const currentYear = Number(getEasternYear(new Date()))
  // The Astro archive fills gaps until those seasons are entered in Payload.
  const archive = new Map<
    string,
    {
      year: string
      record: string | null
      outcome: string | null
      champions: boolean
      details: { label: string; value: string }[]
    }
  >(draftSeasons.map((season) => [season.year, season]))

  for (const season of seasons.docs) {
    const year = season.year.trim()
    const draft = archive.get(year)
    const games = gamesBySeason.get(season.id) ?? []
    const scores = getSeasonRecord(games)
    const coaches = staffByYear.get(year)
    const storedRecord =
      season.wins != null && season.losses != null
        ? formatWLT({ wins: season.wins, losses: season.losses, ties: season.ties ?? 0 })
        : null
    const scoredRecord = scores.gamesPlayed ? formatWLT(scores.overall) : null
    const record =
      season.scheduleStatus === 'complete'
        ? (scoredRecord ?? storedRecord)
        : (storedRecord ?? scoredRecord)

    const details = new Map(draft?.details.map(({ label, value }) => [label, value]))
    for (const { label, value } of [
      { label: 'Head coach', value: [...(coaches?.head ?? [])].join(', ') },
      { label: 'Captains', value: (captainsBySeason.get(season.id) ?? []).sort().join(', ') },
      { label: 'Assistant coaches', value: [...(coaches?.assistant ?? [])].join(', ') },
      { label: 'Season notes', value: season.resultNotes },
    ]) {
      if (value) details.set(label, value)
    }

    archive.set(year, {
      year,
      record: record ?? draft?.record ?? null,
      outcome: season.result ? outcomes[season.result] : (draft?.outcome ?? null),
      champions: season.result ? season.result === 'champions' : (draft?.champions ?? false),
      details: [...details].map(([label, value]) => ({ label, value })),
    })
  }

  return [...archive.values()].filter(({ year }) => Number(year) <= currentYear)
}
