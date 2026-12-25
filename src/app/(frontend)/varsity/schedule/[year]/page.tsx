export const revalidate = 300;

import { notFound } from 'next/navigation';
import { getSeasons } from '@/lib/api/games/games';
import ScheduleView from '../ScheduleView';

type Props = {
  params: Promise<{ year: string }>;
};

// Built at deploy; seasons added later are built on first visit
export async function generateStaticParams(): Promise<{ year: string }[]> {
  const seasons = await getSeasons();
  return seasons.map(({ year }) => ({ year }));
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
