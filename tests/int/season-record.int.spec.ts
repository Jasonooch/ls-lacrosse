import { describe, it, expect } from 'vitest'
import { getSeasonRecord, formatWLT, type RecordGame } from '@/lib/season-record'

// 2026 varsity season as published on /varsity/schedule
const g = (date: string, home: boolean, ls: number, opp: number, playoffs = false): RecordGame => ({
  date: `2026-${date}T16:00:00Z`,
  location: home ? 'LSRHS' : 'Away HS',
  gameType: playoffs ? 'playoffs' : 'regular-season',
  lsFinal: ls,
  opponentFinal: opp,
})

const season2026: RecordGame[] = [
  g('03-26', true, 10, 9), g('03-28', false, 4, 10), g('04-01', true, 15, 8),
  g('04-08', false, 8, 2), g('04-11', false, 16, 2), g('04-16', true, 14, 5),
  g('04-22', true, 12, 10), g('04-25', false, 6, 5), g('05-01', false, 10, 5),
  g('05-03', false, 3, 6), g('05-06', true, 11, 12), g('05-11', true, 16, 6),
  g('05-13', false, 17, 6), g('05-16', false, 14, 5), g('05-19', true, 19, 7),
  g('05-23', true, 15, 7), g('05-31', true, 19, 0, true), g('06-03', true, 18, 3, true),
  g('06-06', true, 17, 8, true), g('06-09', false, 17, 5, true), g('06-12', false, 9, 10, true),
]

describe('getSeasonRecord', () => {
  it('computes the 2026 season', () => {
    const r = getSeasonRecord(season2026)
    expect(formatWLT(r.overall)).toBe('17-4')
    expect(formatWLT(r.home)).toBe('10-1')
    expect(formatWLT(r.away)).toBe('7-3')
    expect(formatWLT(r.regularSeason)).toBe('13-3')
    expect(formatWLT(r.playoffs)).toBe('4-1')
    expect(r.goalsFor).toBe(270)
    expect(r.goalsAgainst).toBe(131)
    expect(r.streak).toEqual({ result: 'L', count: 1 })
  })

  it('ignores scrimmages and unplayed games', () => {
    const r = getSeasonRecord([
      { ...g('03-10', true, 20, 1), gameType: 'scrimmage' },
      { date: '2026-03-20T16:00:00Z', location: 'LSRHS', gameType: 'regular-season' },
      g('03-26', true, 10, 9),
    ])
    expect(r.gamesPlayed).toBe(1)
    expect(formatWLT(r.overall)).toBe('1-0')
  })

  it('counts ties and shows them in the record', () => {
    const r = getSeasonRecord([g('03-26', true, 5, 5), g('03-27', true, 6, 5)])
    expect(formatWLT(r.overall)).toBe('1-0-1')
    expect(r.streak).toEqual({ result: 'W', count: 1 })
  })
})
