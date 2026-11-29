import { Link } from 'react-router-dom'
import { formatShort } from '../lib/dates'
import { moodEmoji, type Entry } from '../lib/types'

export function LookbackTile({ date, entry, label }: { date: string; entry?: Entry; label: string }) {
  return (
    <Link to={`/entry/${date}`} className={`lookback${entry ? ` mood-${entry.mood}` : ' empty'}`}>
      <span className="lookback-head">
        <strong>{label}</strong>
        <span className="lookback-date">{formatShort(date)}</span>
      </span>
      {entry ? (
        <span className="lookback-note">
          <span className="lookback-emoji">{moodEmoji(entry.mood)}</span> {entry.note || 'Ohne Notiz'}
        </span>
      ) : (
        <span className="lookback-note muted">Kein Eintrag</span>
      )}
    </Link>
  )
}
