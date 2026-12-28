# Servizi esterni: come collegarli

Il codice per account, risultati salvati ed email è già nel sito. Ogni parte si accende da sola quando su Vercel
ci sono le variabili giuste (vedi `lib/servizi.ts`). Nessuna chiave va scritta nel codice.

| Servizio | A cosa serve | Variabili | Costo per partire |
|---|---|---|---|
| Supabase | accesso con email, profili salvati | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `..._ANON_KEY`), `SUPABASE_SECRET_KEY` (o `SUPABASE_SERVICE_ROLE_KEY`), `POSTGRES_URL_NON_POOLING` per la migrazione | piano Free |
| Email (Gmail) | link al profilo, link di accesso, conferme | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_MITTENTE` | gratis, circa 500 email al giorno |
| Email (Resend, alternativa) | come sopra, con un dominio proprio | `RESEND_API_KEY`, `EMAIL_MITTENTE` | piano Free, dominio a pagamento |
| GitHub | proposte di modifica come issue nel repository privato | `GITHUB_TOKEN`, `PROPOSTE_REPO` | gratis |
| Sito pubblico | apertura a Google e Bing: robots, sitemap, meta | `SITO_PUBBLICO=1` (senza resta `noindex`), `SITO_URL` (indirizzo definitivo, per esempio `https://www.chisarodagrande.it`) | — |
| Statistiche | visite e velocità, solo con consenso | nessuna: si accendono dal pannello Vercel (Analytics e Speed Insights) | Hobby gratis, Pro a consumo |

Dopo ogni cambio di variabile:
Redeploy. Lo stato dei collegamenti si vede su `/api/stato` (nessun segreto, solo «collegato» o no).

La tabella del database si crea e si aggiorna da sola a ogni build (`scripts/migra.mjs` applica `supabase/schema.sql`).

## 1. GitHub: proposte di modifica (5 minuti)

1. GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
2. Nome: `chi-saro-da-grande-proposte`. Scadenza: 1 anno (ricordati di rinnovarlo).
3. Resource owner: `alessioperetti311003-tech`. Repository access: **Only select repositories** → `chi-saro-da-grande-proposte`.
4. Permissions → Repository permissions → **Issues: Read and write**. Nient'altro (Metadata in sola lettura si aggiunge da solo).
5. Generate token e copialo.
6. Vercel → progetto `chi-saro-da-grande` → Settings → Environment Variables → Add: chiave `GITHUB_TOKEN`, valore il token,
   ambienti Production e Preview, spunta **Sensitive**. Salva.
7. Deployments → ultimo deploy di produzione → **Redeploy**.

Prova: su /contribuisci invia una proposta; deve comparire come issue nel repository privato.

## 2. Supabase: account e profili

1. Vercel → Storage → Supabase, regione Frankfurt (dati in UE). Le variabili si creano da sole.
2. Authentication → URL Configuration: Site URL `https://chi-saro-da-grande.vercel.app`, Redirect URLs
   `https://chi-saro-da-grande.vercel.app/**`.
3. Non serve configurare l'SMTP di Supabase: i link di accesso li genera il sito e li manda con la sua email.

## 3. Email gratis con Gmail

1. Crea l'account Google `chisarodagrande@gmail.com` e attiva la verifica in due passaggi.
2. Account Google → Sicurezza → Password per le app → crea «Chi Sarò Da Grande»: 16 lettere.
3. Vercel → Environment Variables: `SMTP_PASS` = la password per le app (Sensitive). Le altre sono già impostate:
   `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=chisarodagrande@gmail.com`,
   `EMAIL_MITTENTE=Chi Sarò Da Grande <chisarodagrande@gmail.com>`.
4. Redeploy. Su `/api/stato` «email» diventa `smtp`.

Gmail basta per partire (circa 500 email al giorno). Con un dominio proprio si può passare a Resend: `RESEND_API_KEY` al posto delle
variabili `SMTP_*`.

## Cosa si accende, passo per passo

| Collegato | Cosa funziona |
|---|---|
| niente | questionario gratuito, risultato nel browser, PDF |
| + Supabase + email | email prima di iniziare, profilo salvato con link personale, «Il mio profilo» |

## Da togliere: pagamenti e consulenza (28 dicembre 2026)

Il sito è gratuito: il codice non usa più Stripe né la consulenza. Su Vercel si possono togliere l'integrazione Stripe e le variabili
`STRIPE_*`, `PAGAMENTO_ATTIVO`, `PREZZO_CENTESIMI`, `CONSULENZA_*`. Nel database restano, inutilizzate, le tabelle `acquisti`, `recessi` e
`consulenze`: si cancellano a mano, dopo aver guardato cosa contengono.
