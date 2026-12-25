export const revalidate = 300;

import { notFound } from 'next/navigation';
import { getSeasons } from '@/lib/api/games/games';
import ScheduleView from '../ScheduleView';

type Props = {
  params: Promise<{ year: string }>;
};

// Built on first visit, then served from the CDN
export function generateStaticParams(): { year: string }[] {
  return [];
}

export async function generateMetadata({ params }: Props) {
  const { year } = await params;
  return { title: `${year} Varsity Schedule` };
}

export default async function SeasonSchedulePage({ params }: Props) {
  const [{ year }, seasons] = await Promise.all([params, getSeasons()]);
  const selectedSeason = seasons.find((s) => s.year === year);
  if (!selectedSeason) notFound();

  return <ScheduleView seasons={seasons} selectedSeason={selectedSeason} />;
}
