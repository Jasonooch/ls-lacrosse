import { describe, it, expect } from 'vitest'
import { getInitialSlideIndex } from '@/lib/score-swiper'

const games = ['03-26', '03-28', '04-01', '04-08', '04-11'].map((d) => ({ date: `2026-${d}T16:00:00Z` }))
const at = (d: string) => new Date(`2026-${d}T12:00:00Z`)

describe('getInitialSlideIndex', () => {
  it('starts on the first game before the season', () => {
    expect(getInitialSlideIndex(games, at('02-01'))).toBe(0)
  })
  it('starts on the first game on its own day, before it begins', () => {
    expect(getInitialSlideIndex(games, at('03-26'))).toBe(0)
  })
  it('shows the last finished game then the upcoming ones mid-season', () => {
    expect(getInitialSlideIndex(games, at('04-02'))).toBe(2)
  })
  it('lands on the last game after the season', () => {
    expect(getInitialSlideIndex(games, at('06-01'))).toBe(4)
  })
  it('handles an empty list', () => {
    expect(getInitialSlideIndex([], at('04-02'))).toBe(0)
  })
})
