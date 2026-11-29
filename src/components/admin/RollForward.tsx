'use client'

import { useEffect, useState } from 'react'
import { Button, useDocumentInfo } from '@payloadcms/ui'

type Season = { id: number; year: string }

/** "Copy roster from last season" control, shown at the top of a season's admin page. */
export const RollForward = () => {
  const { id } = useDocumentInfo()
  const [seasons, setSeasons] = useState<Season[]>([])
  const [from, setFrom] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('/api/years?limit=100&depth=0&sort=-year')
      .then((r) => r.json())
      .then((d) => setSeasons((d.docs as Season[]).filter((s) => String(s.id) !== String(id))))
      .catch(() => {})
  }, [id])

  if (!id) return null // not saved yet

  const run = async () => {
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch(`/api/years/${id}/roll-forward`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ fromSeasonId: from }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong.')
      setMessage(
        `Added ${data.added} returning players. ${data.graduated} graduated, ${data.alreadyThere} were already on this season.`,
      )
      setTimeout(() => window.location.reload(), 1200) // reload so the roster list below picks up the new rows
    } catch (e) {
      setMessage((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="field-type" style={{ marginBottom: 24 }}>
      <label className="field-label">Copy roster from another season</label>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <select
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          style={{ padding: '8px 10px', minWidth: 160, background: 'var(--theme-input-bg)', color: 'var(--theme-text)' }}
        >
          <option value="">Choose season…</option>
          {seasons.map((s) => (
            <option key={s.id} value={s.id}>
              {s.year}
            </option>
          ))}
        </select>
        <Button buttonStyle="secondary" size="medium" disabled={!from || busy} onClick={run}>
          {busy ? 'Copying…' : 'Copy returning players'}
        </Button>
      </div>
      <p style={{ marginTop: 8, opacity: 0.7 }}>
        Seniors who graduated that year are skipped. Jersey and position carry over; captain and All-American do not.
      </p>
      {message && <p style={{ marginTop: 8 }}>{message}</p>}
    </div>
  )
}
