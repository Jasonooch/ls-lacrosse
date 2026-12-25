export const revalidate = 300;

import { notFound } from 'next/navigation';
import { getCoachingStaffYears } from '@/lib/api/coaching-staff/coaching-staff';
import CoachesView from '../CoachesView';

type Props = {
  params: Promise<{ year: string }>;
};

// Built at deploy; seasons added later are built on first visit
export async function generateStaticParams(): Promise<{ year: string }[]> {
  const years = await getCoachingStaffYears();
  return years.map((year) => ({ year }));
}

export async function generateMetadata({ params }: Props) {
  const { year } = await params;
  return { title: `${year} Coaching Staff` };
}

export default async function CoachesYearPage({ params }: Props) {
  const [{ year }, years] = await Promise.all([params, getCoachingStaffYears()]);
  if (!years.includes(year)) notFound();

  return <CoachesView years={years} selectedYear={year} />;
}
