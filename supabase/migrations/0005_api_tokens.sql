-- Nur lesende API-Tokens, z. B. für Home Assistant.
-- Gespeichert wird nur der SHA-256-Hash; den Klartext sieht man einmalig beim Erzeugen in der App.
create table public.api_tokens (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name          text not null default 'Home Assistant',
  token_hash    text not null unique, -- hex-kodierter SHA-256 des Tokens
  token_prefix  text not null,        -- erste Zeichen, damit man Tokens in der Liste unterscheiden kann
  created_at    timestamptz not null default now(),
  last_used_at  timestamptz
);

create index api_tokens_user_idx on public.api_tokens (user_id);

-- Die App darf eigene Tokens anlegen, auflisten und widerrufen (löschen), aber nicht ändern.
grant select, insert, delete on table public.api_tokens to authenticated;
-- Die Edge Function "last-entry" sucht den Token und vermerkt die letzte Nutzung.
grant select, update on table public.api_tokens to service_role;

alter table public.api_tokens enable row level security;

create policy "api_tokens_select_own" on public.api_tokens for select using (auth.uid() = user_id);
create policy "api_tokens_insert_own" on public.api_tokens for insert with check (auth.uid() = user_id);
create policy "api_tokens_delete_own" on public.api_tokens for delete using (auth.uid() = user_id);
