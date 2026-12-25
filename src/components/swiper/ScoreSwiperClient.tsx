'use client'

import dynamic from 'next/dynamic'
import { useSyncExternalStore } from 'react'
import type { Game } from '@/lib/api/games/games'

const ScoreSwiper = dynamic(() => import('./ScoreSwiper'), { ssr: false })

// Same width as the `md:block` wrapper in the layout. CSS alone hides the ticker on phones but
// still downloads its code.
const WIDE_SCREEN = '(min-width: 48rem)'

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(WIDE_SCREEN)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export default function ScoreSwiperClient({ games }: { games: Game[] }) {
  const isWide = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE_SCREEN).matches,
    () => false,
  )

  return isWide ? <ScoreSwiper games={games} /> : null
}
