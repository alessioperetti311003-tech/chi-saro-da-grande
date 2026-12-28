# Servizi esterni e variabili

Ogni parte si accende da sola quando su Vercel ci sono le variabili giuste (`lib/servizi.ts`). Nessuna chiave va scritta nel codice.

| Servizio | A cosa serve | Variabili |
|---|---|---|
| Supabase (Free, Francoforte) | accesso con email, profili salvati | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `..._ANON_KEY`), `SUPABASE_SECRET_KEY` (o `SUPABASE_SERVICE_ROLE_KEY`), `POSTGRES_URL_NON_POOLING` |
| Email (Gmail) | link al profilo e link di accesso, circa 500 al giorno | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_MITTENTE` |
| Email (Resend, alternativa con dominio proprio) | come sopra | `RESEND_API_KEY`, `EMAIL_MITTENTE` |
| Sito pubblico | apertura a Google e Bing | `SITO_PUBBLICO=1` (senza resta `noindex`), `SITO_URL` solo con un dominio proprio |

Dopo ogni cambio di variabile: Redeploy. Lo stato si vede su `/api/stato`, senza segreti. Le tabelle si aggiornano da sole a ogni build
(`scripts/migra.mjs` applica `supabase/schema.sql`). Le statistiche si accendono dal pannello Vercel.

## Cosa va avanti da solo

- Tre volte al giorno Vercel chiama `/api/pulizia` (`vercel.json`): cancella i profili non aperti da 24 mesi, gli account non usati da 24 mesi,
  quelli mai confermati da 30 giorni e le impronte contro gli abusi. Chiamarla più volte non fa danni.
- Ogni utente cancella da solo profili e account da «Il mio profilo».

## Cosa può fermarsi, e cosa succede

- Supabase Free mette in pausa i progetti con poca attività in sette giorni. Le visite e la pulizia quotidiana sono attività, ma Supabase dice
  che non è una garanzia; solo il piano a pagamento la esclude. Prima della pausa arriva un'email; si riattiva dal pannello con un clic. Nel
  frattempo catalogo, questionario, profilo a schermo e PDF funzionano; non si aprono i profili salvati.
- La password per le app di Gmail si annulla se si cambia la password dell'account Google. I profili si salvano lo stesso, ma le email non
  partono finché non se ne mette una nuova in `SMTP_PASS`.

## Da togliere: pagamenti, consulenza, proposte

Il codice non usa più Stripe, la consulenza né le proposte su GitHub. Su Vercel si possono togliere l'integrazione Stripe e le variabili
`STRIPE_*`, `PAGAMENTO_ATTIVO`, `PREZZO_CENTESIMI`, `CONSULENZA_*`, `GITHUB_TOKEN`, `PROPOSTE_REPO`. Nel database restano, inutilizzate, le
tabelle `acquisti`, `recessi` e `consulenze`: si cancellano solo con il sì di Alessio.
