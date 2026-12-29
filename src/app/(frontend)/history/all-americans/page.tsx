import { getAllAmericans } from '@/lib/api/history/history'
import { PlayerArchive } from '../PlayerArchive'

export const dynamic = 'force-dynamic'

export default async function AllAmericans() {
  return (
    <PlayerArchive
      title="All-Americans"
      rows={await getAllAmericans()}
      emptyMessage="No All-American honors have been recorded yet."
    />
  )
}
