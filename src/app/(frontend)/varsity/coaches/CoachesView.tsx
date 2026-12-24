import PageTitle from '@/components/ui/PageTitle/PageTitle';
import Table from '@/components/tables/Table/Table';
import SeasonSelector from '@/components/ui/season-selector';
import { getCoachingStaffByYear } from '@/lib/api/coaching-staff/coaching-staff';

type Props = {
  years: string[];
  selectedYear?: string;
};

const columns = [
  { accessor: 'name', header: 'NAME' },
  { accessor: 'role', header: 'ROLE' },
];

export default async function CoachesView({ years, selectedYear }: Props) {
  const staff = selectedYear ? await getCoachingStaffByYear(selectedYear) : null;

  // SeasonSelector expects { id: number, year: string }[]
  const seasons = years.map((y, i) => ({ id: i, year: y }));

  return (
    <main>
      <section className="pb-[var(--section-padding)]">
        <div className="container">
          <div className="pt-[var(--item-gap)] flex flex-col gap-y-6">
            <PageTitle>
              {selectedYear ? `${selectedYear} Coaching Staff` : 'Coaching Staff'}
            </PageTitle>

            {seasons.length > 0 && (
              <div className="flex justify-end">
                <SeasonSelector seasons={seasons} currentYear={selectedYear ?? ''} basePath="/varsity/coaches" />
              </div>
            )}

            {staff && staff.coaches.length > 0 ? (
              <Table columns={columns} data={staff.coaches} />
            ) : (
              <p className="text-center text-gray-600">
                No coaching staff data available for this year.
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
