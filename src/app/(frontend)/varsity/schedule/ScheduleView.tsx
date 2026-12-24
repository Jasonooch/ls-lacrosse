import PageTitle from '@/components/ui/PageTitle/PageTitle';
import ScheduleGameCard from '@/components/cards/ScheduleGameCard/ScheduleGameCard';
import SeasonRecordSummary from '@/components/cards/SeasonRecordSummary/SeasonRecordSummary';
import SeasonSelector from '@/components/ui/season-selector';
import { getSeasonGames, type SeasonOption } from '@/lib/api/games/games';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import Link from 'next/link';

type Props = {
  seasons: SeasonOption[];
  selectedSeason?: SeasonOption;
};

export default async function ScheduleView({ seasons, selectedSeason }: Props) {
  const selectedYear = selectedSeason?.year || '2025';
  const games = await getSeasonGames({ seasonId: selectedSeason?.id?.toString() });

  const pageTitle = `${selectedYear} Varsity Schedule`;

  return (
      <section className="pb-[var(--section-padding)]">
        <div className="container">
          <div className="pt-[var(--item-gap)] flex flex-col gap-y-6">
            <PageTitle>{pageTitle}</PageTitle>
            {/* Header with Title and Dropdown */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
              <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                <Link href={`/api/schedule/calendar?seasonId=${selectedSeason?.id}`}>
                  <Button size="lg" className='font-bold'>
                    <Calendar /> Add to Calendar
                  </Button>
                </Link>
              </div>
              {seasons.length > 0 && (
                <SeasonSelector 
                  seasons={seasons} 
                  currentYear={selectedYear}
                  basePath="/varsity/schedule"
                />
              )}
            </div>

            {/* Season Record Summary (hidden until a game has a final score) */}
            <SeasonRecordSummary games={games} />

            {/* Games List */}
            <div className='flex flex-col gap-y-[1rem]'>
              {games.length > 0 ? (
                games.map((game) => (
                  <ScheduleGameCard
                    key={game.id}
                    opponentName={game.opponent.name}
                    opponentLogo={game.opponent.logo?.url}
                    location={game.location}
                    gameDate={game.date}
                    lsFinal={game.lsFinal}
                    opponentFinal={game.opponentFinal}
                    slug={game.slug}
                    gameType={game.gameType}
                  />
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No games scheduled yet
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
  );
}
