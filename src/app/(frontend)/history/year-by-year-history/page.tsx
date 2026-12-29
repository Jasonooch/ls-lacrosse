import { getSeasonHistory } from '@/lib/api/history/history'
import { HistoryArchive } from '../HistoryArchive'
import styles from '../history.module.css'

export const dynamic = 'force-dynamic'

export default async function YearByYearHistory() {
  return (
    <HistoryArchive
      title="Year-by-Year History"
      rows={await getSeasonHistory()}
      emptyMessage="No seasons have been recorded yet."
      renderYear={(year, [season]) => (
        <details key={year} className={styles.season}>
          <summary className={styles.seasonSummary}>
            <span className={styles.seasonYear}>{year}</span>
            <span className={season.record ? styles.record : styles.recordUnavailable}>
              {season.record ?? 'Record unavailable'}
            </span>
            <span className={season.champions ? styles.champions : styles.outcome}>
              {season.outcome}
            </span>
            <span className={styles.indicator} aria-hidden="true" />
          </summary>
          {season.details.length > 0 ? (
            <dl className={styles.seasonDetails}>
              {season.details.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className={styles.seasonDetails}>No additional season details have been recorded.</p>
          )}
        </details>
      )}
    />
  )
}
