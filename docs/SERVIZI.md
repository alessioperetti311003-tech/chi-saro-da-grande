# Servizi esterni: come collegarli

Il codice per account, risultati salvati, email e pagamenti è già nel sito. Ogni parte si accende da sola quando su Vercel
ci sono le variabili giuste (vedi `lib/servizi.ts`). Nessuna chiave va scritta nel codice.

| Servizio | A cosa serve | Variabili | Costo per partire |
|---|---|---|---|
| Supabase | accesso con email, risultati salvati, acquisti, richieste di recesso | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `..._ANON_KEY`), `SUPABASE_SECRET_KEY` (o `SUPABASE_SERVICE_ROLE_KEY`) | piano Free |
| Stripe | pagamento del percorso | `STRIPE_SECRET_KEY`, facoltativa `STRIPE_WEBHOOK_SECRET` | commissioni sulle vendite |
| Resend | email con risultato, link personale, conferme | `RESEND_API_KEY`, `EMAIL_MITTENTE` | piano Free: 100 email al giorno |
| GitHub | proposte di modifica come issue nel repository privato | `GITHUB_TOKEN`, `PROPOSTE_REPO` (già impostata) | gratis |
| Interruttore | percorso a pagamento obbligatorio | `PAGAMENTO_ATTIVO=1` | — |

Finché `PAGAMENTO_ATTIVO` non vale `1`, il percorso è gratuito in prova anche con Stripe collegato.
Prezzo: `PREZZO_CENTESIMI` (predefinito 1900, cioè 19 €).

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

## 2. Supabase: account e risultati (15 minuti)

1. Vercel → progetto → **Storage** (o Marketplace) → Supabase → Create. Regione **Frankfurt (eu-central-1)**: i dati restano in UE,
   come scritto nell'informativa privacy. Piano Free. Collega il progetto `chi-saro-da-grande` a Production, Preview e Development.
   Le variabili si creano da sole.
2. Nel pannello Supabase → **SQL Editor** → incolla tutto `supabase/schema.sql` → Run.
3. Authentication → **URL Configuration**:
   - Site URL: `https://chi-saro-da-grande.vercel.app` (poi il dominio).
   - Redirect URLs: `https://chi-saro-da-grande.vercel.app/**` e `https://*-alex-abc4.vercel.app/**`.
4. Authentication → Sign In / Providers → Email: attivo, «Confirm email» attivo.
5. Authentication → Emails → **SMTP Settings**: va collegato Resend (punto 4), perché il server di posta incluso in Supabase manda
   pochissime email all'ora ed è solo per le prove.
6. Facoltativo: Authentication → Emails → Templates → «Magic Link»: oggetto «Il tuo link per entrare in Chi Sarò Da Grande».

## 3. Stripe: pagamenti (10 minuti, in prova)

1. Vercel → Marketplace → **Stripe** → Install → **Create sandbox**. Collega il progetto: arriva `STRIPE_SECRET_KEY`.
2. Redeploy. Su /acquista compare il modulo di pagamento; con la carta di prova `4242 4242 4242 4242` (data futura, CVC qualsiasi)
   il pagamento va a buon fine e arriva il link personale.
3. Facoltativo ma consigliato: Stripe → Developers → Webhooks → endpoint `https://chi-saro-da-grande.vercel.app/api/stripe/webhook`,
   evento `checkout.session.completed`. Copia il «Signing secret» in Vercel come `STRIPE_WEBHOOK_SECRET`.
4. Per incassare davvero: nel pannello dell'integrazione Stripe su Vercel, collega l'account Stripe vero (serve la partita IVA per
   compilare i dati dell'attività), poi imposta `PAGAMENTO_ATTIVO=1` e fai redeploy. Prima di farlo, aggiorna in `/termini` i dati
   del venditore.

## 4. Resend: email (10 minuti, serve il dominio)

1. Crea l'account su resend.com. Domains → Add domain → il dominio del sito (per esempio `chisarodagrande.it`).
2. Aggiungi i record DNS che Resend mostra (dal pannello del dominio su Vercel: Domains → DNS Records). Attendi la verifica.
3. API Keys → Create (permesso «Sending access»). In Vercel: `RESEND_API_KEY` (Sensitive) e
   `EMAIL_MITTENTE` = `Chi Sarò Da Grande <ciao@chisarodagrande.it>`.
4. Supabase → SMTP Settings: host `smtp.resend.com`, porta `465`, utente `resend`, password la stessa API key,
   mittente `ciao@chisarodagrande.it`, nome `Chi Sarò Da Grande`.
5. Cambia `lib/sito.ts` (`email`) con l'indirizzo del dominio, se non vuoi mostrare la tua email personale nelle pagine legali.

Senza dominio verificato Resend manda email solo al proprietario dell'account: per gli utenti veri il dominio serve.

## Cosa si accende, passo per passo

| Collegato | Cosa funziona |
|---|---|
| niente | percorso gratuito, risultato sul dispositivo, PDF |
| + Supabase | «Salva e ricevi via email» (link di accesso), pagina «I miei risultati», recesso registrato |
| + Resend | email con il risultato, il link personale e le conferme |
| + Stripe | pagina /acquista con il pagamento, link personale per il ragazzo o la ragazza |
| + `PAGAMENTO_ATTIVO=1` | il percorso si fa solo con il link personale acquistato |
