import { supabase } from './supabase'

export interface ApiToken {
  id: string
  name: string
  token_prefix: string
  created_at: string
  last_used_at: string | null
}

export const LAST_ENTRY_URL = `${import.meta.env.VITE_SUPABASE_URL as string}/functions/v1/last-entry`

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `mtk_${b64}`
}

export async function listTokens(): Promise<ApiToken[]> {
  const { data, error } = await supabase
    .from('api_tokens')
    .select('id, name, token_prefix, created_at, last_used_at')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as ApiToken[]
}

/** Erzeugt einen Token, speichert nur seinen Hash und gibt den Klartext einmalig zurück. */
export async function createToken(name: string): Promise<string> {
  const token = randomToken()
  const { error } = await supabase.from('api_tokens').insert({
    name,
    token_hash: await sha256Hex(token),
    token_prefix: token.slice(0, 8),
  })
  if (error) throw error
  return token
}

export async function revokeToken(id: string): Promise<void> {
  const { error } = await supabase.from('api_tokens').delete().eq('id', id)
  if (error) throw error
}
