'use client'

import { useId, useState, type ReactNode } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import styles from './history.module.css'

export function DecadeFilter({ groups }: { groups: { decade: number; content: ReactNode }[] }) {
  const id = useId()
  const [decade, setDecade] = useState('all')

  return (
    <>
      <div className={styles.filter}>
        <label htmlFor={id}>Decade</label>
        <Select value={decade} onValueChange={setDecade}>
          <SelectTrigger id={id} className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            position="popper"
            align="start"
            side="bottom"
            className="z-[var(--z-modal)]"
          >
            <SelectItem value="all">All decades</SelectItem>
            {groups.map(({ decade }) => (
              <SelectItem key={decade} value={String(decade)}>
                {decade}s
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
