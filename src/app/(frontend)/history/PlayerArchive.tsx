import type { HistoryPlayer } from '@/lib/api/history/history'
import { HistoryArchive } from './HistoryArchive'
import styles from './history.module.css'

export function PlayerArchive({
  title,
  rows,
  emptyMessage,
}: {
  title: string
  rows: HistoryPlayer[]
  emptyMessage: string
}) {
  return (
    <HistoryArchive
      title={title}
      rows={rows}
      emptyMessage={emptyMessage}
      renderYear={(year, players) => (
        <section key={year} aria-labelledby={`history-${year}`} className={styles.yearGroup}>
          <h2 id={`history-${year}`} className={styles.yearHeading}>
            {year}
          </h2>
          <ul className={styles.players}>
            {[...players]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((player) => (
                <li key={player.id} className={styles.player}>
                  <span className={styles.playerName}>{player.name}</span>
                  {player.college && (
                    <div>
                      <span>{player.college}</span>
                      {player.honors && <p className={styles.honors}>{player.honors}</p>}
                    </div>
                  )}
                </li>
              ))}
          </ul>
        </section>
      )}
    />
  )
}
