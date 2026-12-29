import { getCollegiatePlayers } from '@/lib/api/history/history'
import { PlayerArchive } from '../PlayerArchive'

export const dynamic = 'force-dynamic'

export default async function AllTimeCollegiatePlayers() {
  return (
    <PlayerArchive
      title="All-Time Collegiate Players"
      rows={await getCollegiatePlayers()}
      emptyMessage="No collegiate players have been recorded yet."
    />
  )
}
