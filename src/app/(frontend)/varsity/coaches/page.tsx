export const revalidate = 300;

import { getCoachingStaffYears } from '@/lib/api/coaching-staff/coaching-staff';
import CoachesView from './CoachesView';

// Latest year. Other years live at /varsity/coaches/[year] so every page can be cached
// (old ?year= links redirect in next.config.ts).
export async function generateMetadata() {
  const [latest] = await getCoachingStaffYears();
  return { title: latest ? `${latest} Coaching Staff` : 'Coaching Staff' };
}

export default async function CoachesPage() {
  const years = await getCoachingStaffYears();
  return <CoachesView years={years} selectedYear={years[0]} />;
}
