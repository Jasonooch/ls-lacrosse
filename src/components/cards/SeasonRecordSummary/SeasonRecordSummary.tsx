// components/cards/SeasonRecordSummary/SeasonRecordSummary.tsx
import styles from './SeasonRecordSummary.module.css';
import { Card } from '@/components/ui/card';
import { formatWLT, getSeasonRecord, type RecordGame } from '@/lib/season-record';

interface SeasonRecordSummaryProps {
  games: RecordGame[];
}

const SeasonRecordSummary = ({ games }: SeasonRecordSummaryProps) => {
  const record = getSeasonRecord(games);

  // Nothing to summarize until at least one game has a final score
  if (record.gamesPlayed === 0) return null;

  const hasPlayoffs = record.playoffs.wins + record.playoffs.losses + record.playoffs.ties > 0;

  const stats: { label: string; value: string; accent?: boolean }[] = [
    { label: 'Home', value: formatWLT(record.home) },
    { label: 'Away', value: formatWLT(record.away) },
    ...(hasPlayoffs
      ? [
          { label: 'Reg. Season', value: formatWLT(record.regularSeason) },
          { label: 'Playoffs', value: formatWLT(record.playoffs), accent: true },
        ]
      : []),
    {
      label: 'Goals',
      value: `${record.goalsFor}-${record.goalsAgainst}`,
    },
    ...(record.streak
      ? [{ label: 'Streak', value: `${record.streak.result}${record.streak.count}` }]
      : []),
  ];

  return (
    <Card className={styles.main} aria-label="Season record">
      <div className={styles.overall}>
        <span className={styles.overallLabel}>Overall</span>
        <span className={styles.overallValue}>{formatWLT(record.overall)}</span>
      </div>
      <dl className={styles.stats}>
        {stats.map((s) => (
          <div key={s.label} className={styles.stat}>
            <dt className={`${styles.statLabel} ${s.accent ? styles.accent : ''}`}>{s.label}</dt>
            <dd className={styles.statValue}>
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
};

export default SeasonRecordSummary;
