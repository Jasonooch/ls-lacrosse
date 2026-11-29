// lib/season-record.ts
// Derives season record stats from a list of games. Scrimmages and
// unplayed games (no final score) are excluded from every figure.

export type RecordGame = {
  date: string;
  location: string;
  gameType?: string;
  lsFinal?: number | null;
  opponentFinal?: number | null;
};

export type WLT = { wins: number; losses: number; ties: number };

export type SeasonRecord = {
  gamesPlayed: number;
  overall: WLT;
  home: WLT;
  away: WLT;
  regularSeason: WLT;
  playoffs: WLT;
  goalsFor: number;
  goalsAgainst: number;
  /** e.g. { result: 'W', count: 3 } — null when no games played */
  streak: { result: 'W' | 'L' | 'T'; count: number } | null;
};

export const HOME_LOCATION = 'LSRHS';

const empty = (): WLT => ({ wins: 0, losses: 0, ties: 0 });

const isPlayed = (g: RecordGame) =>
  typeof g.lsFinal === 'number' && typeof g.opponentFinal === 'number';

export function getSeasonRecord(games: RecordGame[]): SeasonRecord {
  const played = games
    .filter((g) => g.gameType !== 'scrimmage' && isPlayed(g))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const record: SeasonRecord = {
    gamesPlayed: played.length,
    overall: empty(),
    home: empty(),
    away: empty(),
    regularSeason: empty(),
    playoffs: empty(),
    goalsFor: 0,
    goalsAgainst: 0,
    streak: null,
  };

  for (const g of played) {
    const ls = g.lsFinal as number;
    const opp = g.opponentFinal as number;
    const key: keyof WLT = ls > opp ? 'wins' : ls < opp ? 'losses' : 'ties';
    const result = key === 'wins' ? 'W' : key === 'losses' ? 'L' : 'T';

    record.overall[key]++;
    record[g.location === HOME_LOCATION ? 'home' : 'away'][key]++;
    record[g.gameType === 'playoffs' ? 'playoffs' : 'regularSeason'][key]++;
    record.goalsFor += ls;
    record.goalsAgainst += opp;

    record.streak =
      record.streak?.result === result
        ? { result, count: record.streak.count + 1 }
        : { result, count: 1 };
  }

  return record;
}

export function formatWLT({ wins, losses, ties }: WLT): string {
  return ties > 0 ? `${wins}-${losses}-${ties}` : `${wins}-${losses}`;
}
