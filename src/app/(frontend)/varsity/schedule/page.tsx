export const revalidate = 300;

import { getSeasons } from '@/lib/api/games/games';
import ScheduleView from './ScheduleView';

// Latest season. Reading searchParams here would force a render on every request, so other
// seasons live at /varsity/schedule/[year] (old ?year= links redirect in next.config.ts).
export async function generateMetadata() {
  const [latest] = await getSeasons();
  return { title: `${latest?.year || '2025'} Varsity Schedule` };
}

export default async function VarsitySchedulePage() {
  const seasons = await getSeasons();
  return <ScheduleView seasons={seasons} selectedSeason={seasons[0]} />;
}
