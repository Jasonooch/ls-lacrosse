import type { ReactNode } from 'react'
import PageTitle from '@/components/ui/PageTitle/PageTitle'
import { DecadeFilter } from './DecadeFilter'
import styles from './history.module.css'

export function HistoryArchive<Row extends { year: string }>({
  title,
  rows,
  emptyMessage,
  renderYear,
}: {
  title: string
  rows: Row[]
  emptyMessage: string
  renderYear: (year: string, rows: Row[]) => ReactNode
}) {
  const years = new Map<string, Row[]>()
  for (const row of rows) {
    const year = row.year.trim()
    if (!/^\d{4}$/.test(year)) continue
    const entries = years.get(year) ?? []
    entries.push(row)
    years.set(year, entries)
  }

  const decades = new Map<number, ReactNode[]>()
  for (const [year, entries] of [...years].sort(([a], [b]) => b.localeCompare(a))) {
    const decade = Math.floor(Number(year) / 10) * 10
    const content = decades.get(decade) ?? []
    content.push(renderYear(year, entries))
    decades.set(decade, content)
  }

  return (
    <section className={`container ${styles.archive}`}>
      <PageTitle>{title}</PageTitle>
      {decades.size > 0 ? (
        <DecadeFilter groups={[...decades].map(([decade, content]) => ({ decade, content }))} />
      ) : (
        <p className={styles.empty}>{emptyMessage}</p>
      )}
    </section>
  )
}
