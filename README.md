# Tagebuch

Tägliche Stimmung (🤩😊☹️😩) und eine kurze Notiz, als PWA für Android und den Browser am PC.

**Technik:** React + TypeScript (Vite), PWA (vite-plugin-pwa), Supabase (Google-Login, Postgres mit Row Level Security).

## Lokal starten

```bash
npm install
cp .env.example .env   # Werte aus Supabase > Project Settings > API eintragen
npm run dev
```

## Supabase einrichten

1. Projekt anlegen (Region eu-central-1).
2. Im SQL-Editor die Dateien in `supabase/migrations/` der Reihe nach ausführen.
3. Google-Login: In der Google Cloud Console einen OAuth-Client (Typ „Webanwendung“) anlegen,
   als Redirect-URI `https://<projekt-id>.supabase.co/auth/v1/callback` eintragen.
   Client-ID und Secret unter Supabase > Authentication > Providers > Google einfügen.
4. Unter Authentication > URL Configuration die App-URL (lokal `http://localhost:5173`, produktiv `https://eboreg99.github.io/moment-app/`) eintragen.

## Erinnerungen einrichten

1. Im SQL-Editor `supabase/migrations/0003_push_subscriptions.sql` und `0004_service_role_grants.sql` ausführen.
2. Edge Functions > Deploy a new function > Via Editor: Name **genau** `send-reminders` (der Editor schlägt sonst einen Zufallsnamen vor), vorhandenen Beispielcode komplett ersetzen durch den Inhalt von
   `supabase/functions/send-reminders/index.ts` einfügen und deployen.
   In den Einstellungen der Funktion **Verify JWT** ausschalten (die Funktion prüft stattdessen `CRON_SECRET`).
3. Edge Functions > Secrets: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (`mailto:…`), `CRON_SECRET` anlegen.
   Der öffentliche VAPID-Key steht zusätzlich als `VITE_VAPID_PUBLIC_KEY` in `.env.production`.
4. `supabase/cron_send_reminders.sql` mit eingesetztem `CRON_SECRET` ausführen (stündlicher Aufruf per pg_cron).
5. In der App unten auf „Erinnerungen > Einschalten“ tippen.
6. Test: `supabase/test_push.sql` ausführen, es sollte sofort eine Probe-Benachrichtigung ankommen.

Fehlersuche: `select status_code, content from net._http_response order by created desc limit 5;`

## Home Assistant

Home Assistant kann abfragen, **wann** zuletzt ein Eintrag erfasst wurde, sonst nichts (keine Texte, keine Stimmung).

1. Im SQL-Editor `supabase/migrations/0005_api_tokens.sql` ausführen.
2. Edge Functions > Deploy a new function > Via Editor: Name **genau** `last-entry`, Inhalt von
   `supabase/functions/last-entry/index.ts` einfügen und deployen.
   In den Einstellungen der Funktion **Verify JWT** ausschalten (die Funktion prüft stattdessen den API-Token).
3. In der App unten bei „Home Assistant“ auf „Token erzeugen“ tippen und den Token kopieren (er wird nur einmal angezeigt).
4. In Home Assistant in `secrets.yaml` eintragen: `moment_api_token: "Bearer mtk_…"`.
5. Den Inhalt von `homeassistant/moment.yaml` in `configuration.yaml` übernehmen und Home Assistant neu starten.

Test von der Kommandozeile:

```bash
curl -H "Authorization: Bearer mtk_…" https://zfgwgabzuyfqwxkkssha.supabase.co/functions/v1/last-entry
# {"last_entry_at":"2026-11-28T20:14:00.123+00:00","last_entry_date":"2026-11-28"}
```

`last_entry_at` ist der Zeitpunkt, an dem der neueste Eintrag angelegt wurde, `last_entry_date` der jüngste Tag, für den es einen Eintrag gibt.
Ein Token lässt sich in der App jederzeit widerrufen; danach antwortet die Funktion mit 401.

## Deployment

Jeder Push auf `main` baut die App und veröffentlicht sie auf GitHub Pages: https://eboreg99.github.io/moment-app/
Die öffentlichen Supabase-Werte stehen in `.env.production`.

## Plan

1. Grundgerüst: PWA, Supabase, Google-Login, Datenmodell
2. Einträge und Home-Screen (heute, Rückblicke, History)
3. Erinnerungen (19:00 Uhr, ab 7:00 Uhr wenn Vortag leer)
4. Statistiken
5. Home-Assistant-Anbindung (nur Zeitpunkt des letzten Eintrags)
