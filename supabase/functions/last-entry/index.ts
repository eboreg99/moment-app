// Supabase Edge Function: liefert für Home Assistant nur, wann zuletzt ein Eintrag erfasst wurde.
// Keine Texte, keine Stimmung, keine IDs.
//
// Aufruf: GET https://<projekt>.supabase.co/functions/v1/last-entry
//         Header: Authorization: Bearer <API-Token aus der App>
// Antwort: {"last_entry_at": "2026-11-28T20:14:00.123+00:00", "last_entry_date": "2026-11-28"}
//          (beide null, wenn es noch keinen Eintrag gibt)
import { createClient } from 'npm:@supabase/supabase-js@2'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method !== 'GET') return json({ error: 'method not allowed' }, 405)

  const match = /^Bearer\s+(mtk_[A-Za-z0-9_-]{20,})$/.exec(req.headers.get('authorization') ?? '')
  if (!match) return json({ error: 'unauthorized' }, 401)

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  const { data: token, error: tokenError } = await supabase
    .from('api_tokens')
    .select('id, user_id')
    .eq('token_hash', await sha256Hex(match[1]))
    .maybeSingle()
  if (tokenError) return json({ error: 'internal error' }, 500)
  if (!token) return json({ error: 'unauthorized' }, 401)

  // Zuletzt angelegter Eintrag (Zeitpunkt) und jüngster erfasster Tag (Datum)
  const [byCreated, byDate] = await Promise.all([
    supabase.from('entries').select('created_at').eq('user_id', token.user_id)
      .order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('entries').select('entry_date').eq('user_id', token.user_id)
      .order('entry_date', { ascending: false }).limit(1).maybeSingle(),
  ])
  if (byCreated.error || byDate.error) return json({ error: 'internal error' }, 500)

  await supabase.from('api_tokens').update({ last_used_at: new Date().toISOString() }).eq('id', token.id)

  return json({
    last_entry_at: byCreated.data?.created_at ?? null,
    last_entry_date: byDate.data?.entry_date ?? null,
  })
})
