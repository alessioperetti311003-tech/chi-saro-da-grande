# Servizi esterni: come collegarli

Il codice per account, risultati salvati, email e pagamenti è già nel sito. Ogni parte si accende da sola quando su Vercel
ci sono le variabili giuste (vedi `lib/servizi.ts`). Nessuna chiave va scritta nel codice.

| Servizio | A cosa serve | Variabili | Costo per partire |
|---|---|---|---|
| Supabase | accesso con email, profili salvati, pagamenti, richieste di recesso | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `..._ANON_KEY`), `SUPABASE_SECRET_KEY` (o `SUPABASE_SERVICE_ROLE_KEY`), `POSTGRES_URL_NON_POOLING` per la migrazione | piano Free |
| Stripe | sblocco del profilo completo e consulenze | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (obbligatoria prima dei pagamenti veri) | commissioni sulle vendite |
| Email (Gmail) | link al profilo, link di accesso, conferme | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_MITTENTE` | gratis, circa 500 email al giorno |
| Email (Resend, alternativa) | come sopra, con un dominio proprio | `RESEND_API_KEY`, `EMAIL_MITTENTE` | piano Free, dominio a pagamento |
| GitHub | proposte di modifica come issue nel repository privato | `GITHUB_TOKEN`, `PROPOSTE_REPO` | gratis |
| Interruttore | profilo completo a pagamento | `PAGAMENTO_ATTIVO=1`, prezzo `PREZZO_CENTESIMI` (predefinito 999) | — |
| Consulenza | consulenza di orientamento dopo il profilo | facoltative: `CONSULENZA_CENTESIMI` (predefinito 2999), `CONSULENZA_VIDEO` (stanza fissa di Google Meet; senza, una stanza Jitsi nuova per ogni consulenza), `CONSULENZA_EMAIL` (dove arrivano le prenotazioni; predefinito `SMTP_USER`), `CONSULENZA_ATTIVA=0` per spegnerla | — |
| Sito pubblico | apertura a Google e Bing: robots, sitemap, meta | `SITO_PUBBLICO=1` (senza resta `noindex`), `SITO_URL` (indirizzo definitivo, per esempio `https://www.chisarodagrande.it`) | — |
| Statistiche | visite e velocità, solo con consenso | nessuna: si accendono dal pannello Vercel (Analytics e Speed Insights) | Hobby gratis, Pro a consumo |

Con `PAGAMENTO_ATTIVO=1` ma chiavi Stripe di prova il sito dice «presto disponibile» e non apre nessun pagamento, nemmeno per la
consulenza: si apre da solo con la chiave live. Per i controlli con la carta di test: `STRIPE_PROVA=1`, mai in produzione.
Finché `PAGAMENTO_ATTIVO` non vale `1`, il profilo completo è gratuito anche con Stripe collegato. Dopo ogni cambio di variabile:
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

## 3. Stripe: pagamenti

1. Vercel → Marketplace → Stripe: arriva `STRIPE_SECRET_KEY` (sandbox). La prova con la carta di test la fai tu.
2. Obbligatorio prima dei pagamenti veri: Stripe → Developers → Webhooks → `https://chi-saro-da-grande.vercel.app/api/stripe/webhook`, evento
   `checkout.session.completed`; il «Signing secret» va in Vercel come `STRIPE_WEBHOOK_SECRET`.
3. Per incassare: collega l'account Stripe vero, compila `sede` e `partitaIva` in `lib/sito.ts`, poi `PAGAMENTO_ATTIVO=1` e Redeploy.

## 4. Email gratis con Gmail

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
| + Supabase + email | email prima di iniziare, profilo salvato con link personale, «I miei risultati», recesso registrato |
| + Stripe | pagina di pagamento pronta (sandbox) |
| + `PAGAMENTO_ATTIVO=1` | il profilo completo si sblocca a pagamento alla fine del questionario |

## Consulenza di orientamento (29,99 €, 45 minuti)

- Si offre nel profilo sbloccato, con il pulsante «Prenota la consulenza»: pagina `/consulenza?profilo=…&k=…`.
- Orari disponibili: `data/consulenze.json` (giorni da 1 = lunedì a 7 = domenica, ore di Roma, durata, anticipo minimo, giorni chiusi).
- Chi prenota sceglie giorno e ora, lascia nome, cognome, email e telefono e paga su Stripe. L'orario resta tenuto 35 minuti.
- Dopo il pagamento: conferma sulla pagina `/consulenza/fatto`, email con il link alla videochiamata e l'invito per il calendario
  (`.ics`) sia a chi prenota sia a `CONSULENZA_EMAIL`, con il link al profilo.
- Videochiamata: `CONSULENZA_VIDEO` = https://meet.google.com/ekp-bqfi-ogg, la stanza fissa nata da un evento nel calendario di
  alessioperetti311003@gmail.com («Stanza Google Meet per le consulenze», 7 dicembre 2026): non cancellare quell'evento. Chi entra
  chiede di partecipare e lo ammette Alessio. Senza la variabile, il sito crea una stanza Jitsi diversa per ogni consulenza.
- Orari: dal lunedì al venerdì 15-18 (inizi alle 15, 16 e 17), il sabato 10-13 (inizi alle 10, 11 e 12), domenica e feste chiuso.
  Scelta di Alessio del 24 dicembre 2026: chi prenota di solito va a scuola. Nessun tetto di prenotazioni a settimana: al massimo 18.
- Spostamenti e annullamenti: rispondendo all'email di conferma. Fino a 48 ore prima si rimborsa per intero (dal pannello di Stripe).
- Le prenotazioni sono nella tabella `consulenze` di Supabase.
