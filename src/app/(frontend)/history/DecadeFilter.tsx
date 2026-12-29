'use client'

import { useId, useState, type ReactNode } from 'react'
import styles from './history.module.css'

export function DecadeFilter({ groups }: { groups: { decade: number; content: ReactNode }[] }) {
  const id = useId()
  const [decade, setDecade] = useState('all')

  return (
    <>
      <div className={styles.filter}>
        <label htmlFor={id}>Decade</label>
        <div className={styles.selectWrap}>
          <select id={id} value={decade} onChange={(event) => setDecade(event.target.value)}>
            <option value="all">All decades</option>
            {groups.map(({ decade }) => (
              <option key={decade} value={decade}>
                {decade}s
              </option>
            ))}
          </select>
        </div>
      </div>
      {groups.map((group) => (
        <div
          className={styles.decade}
          key={group.decade}
          hidden={decade !== 'all' && decade !== String(group.decade)}
        >
          {group.content}
        </div>
      ))}
    </>
  )
}
