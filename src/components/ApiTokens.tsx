import { useEffect, useState } from 'react'
import { createToken, LAST_ENTRY_URL, listTokens, revokeToken, type ApiToken } from '../lib/apiTokens'

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('de-CH', { dateStyle: 'short', timeStyle: 'short' })

export function ApiTokens() {
  const [tokens, setTokens] = useState<ApiToken[] | null>(null)
  const [newToken, setNewToken] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reload = () => listTokens().then(setTokens).catch((e) => setError(String(e?.message ?? e)))
  useEffect(() => { reload() }, [])

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try { await fn(); await reload() }
    catch (e) { setError(e instanceof Error ? e.message : String(e)) }
    finally { setBusy(false) }
  }

  const create = () => run(async () => {
    setCopied(false)
    setNewToken(await createToken('Home Assistant'))
  })

  const revoke = (t: ApiToken) => {
    if (!window.confirm(`Token ${t.token_prefix}… widerrufen? Home Assistant kann dann nicht mehr abfragen.`)) return
    run(() => revokeToken(t.id))
  }

  const copy = async () => {
    if (!newToken) return
    await navigator.clipboard.writeText(newToken)
    setCopied(true)
  }

  return (
    <div className="api-tokens">
      <div className="reminder">
        <div>
          <strong>Home Assistant</strong>
          <p className="muted small">Ein Token, mit dem Home Assistant nur abfragen kann, wann der letzte Eintrag erfasst wurde.</p>
        </div>
        <button className="primary" onClick={create} disabled={busy}>Token erzeugen</button>
      </div>

      {newToken && (
        <div className="token-new">
          <p className="small"><strong>Jetzt kopieren</strong>, der Token wird nur einmal angezeigt:</p>
          <code className="token-value">{newToken}</code>
          <div className="token-actions">
            <button onClick={copy}>{copied ? 'Kopiert ✓' : 'Kopieren'}</button>
            <button onClick={() => setNewToken(null)}>Fertig</button>
          </div>
          <p className="muted small">Adresse: <code>{LAST_ENTRY_URL}</code></p>
        </div>
      )}

      {error && <p className="error small">{error}</p>}

      {tokens && tokens.length > 0 && (
        <ul className="token-list">
          {tokens.map((t) => (
            <li key={t.id}>
              <div>
                <code>{t.token_prefix}…</code>
                <p className="muted small">
                  Erzeugt {fmt(t.created_at)} · {t.last_used_at ? `zuletzt genutzt ${fmt(t.last_used_at)}` : 'noch nie genutzt'}
                </p>
              </div>
              <button onClick={() => revoke(t)} disabled={busy}>Widerrufen</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
