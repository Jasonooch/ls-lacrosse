// lib/score-swiper.ts
// Picks which slide the score ticker should start on.

/**
 * Index of the slide the ticker opens on. Games must be sorted oldest first.
 *
 * - Before the first game: slide 0, so the first game is the first card.
 * - Mid-season: the most recent finished game, followed by the upcoming ones.
 * - After the last game: the last index. Swiper clamps this so the last
 *   game is the final card in view instead of scrolling past the end.
 *
 * "Upcoming" means the game has not started yet, which is the same rule
 * ScoreboardCard uses to show "Final" versus a start time.
 */
export function getInitialSlideIndex(games: { date: string }[], now: Date = new Date()): number {
  if (games.length === 0) return 0;
  const firstUpcoming = games.findIndex((g) => new Date(g.date).getTime() >= now.getTime());
  if (firstUpcoming === -1) return games.length - 1;
  return Math.max(0, firstUpcoming - 1);
}
