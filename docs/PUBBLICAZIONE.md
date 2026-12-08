# Messa online: la lista di controllo

Questa è la lista da seguire il giorno in cui il sito passa dai pagamenti di prova a quelli veri e si apre ai motori di ricerca.
La guida passo per passo, con le spiegazioni, è nel documento «Chi Sarò Da Grande: guida alla messa online» (8 dicembre 2026).
Nessuna chiave va scritta nel codice o in chat: si incolla solo nei pannelli di Vercel, Stripe e Supabase.

## 1. Prima di vendere (obbligatorio)

1. Partita IVA aperta (con il commercialista: codice ATECO e regime) e dati scritti in `lib/sito.ts` (`sede`, `partitaIva`).
2. Vercel: piano **Pro** (il piano Hobby è solo per uso non commerciale).
3. Stripe in modalità live: account verificato, IBAN, descrittore dell'estratto conto chiaro (per esempio `CHISARODAGRANDE`),
   Radar attivo. Su Vercel: `STRIPE_SECRET_KEY` live (Sensitive).
4. Webhook live su `https://<sito>/api/stripe/webhook`, eventi `checkout.session.completed` e
   `checkout.session.async_payment_succeeded`; il segreto in `STRIPE_WEBHOOK_SECRET` (Sensitive).
5. `PAGAMENTO_ATTIVO=1`, poi Redeploy. Prova un acquisto vero da 9,99 € e rimborsalo da Stripe.

## 2. Email

- Gmail va bene per partire (circa 500 email al giorno). Con il dominio proprio: Resend, dominio verificato (SPF, DKIM, DMARC),
  `RESEND_API_KEY` e `EMAIL_MITTENTE`.
- Prova: questionario finito, link di accesso, conferma d'ordine, conferma della consulenza, ricevuta di recesso.

## 3. Dominio

- Vercel → Domains → acquista o collega il dominio, imposta il reindirizzamento da `vercel.app` al dominio.
- `SITO_URL=https://<dominio>`; Supabase → Authentication → URL Configuration con il nuovo indirizzo; webhook Stripe aggiornato.

## 4. Statistiche

- Vercel → progetto → Analytics → Enable; Speed Insights → Enable. Partono solo per chi accetta nel banner.
- Eventi misurati: «Questionario iniziato», «Questionario finito», «Pagamento profilo avviato», «Consulenza avviata».

## 5. Motori di ricerca

1. `SITO_PUBBLICO=1`, poi Redeploy. Controlla `/robots.txt` e `/sitemap.xml`.
2. Google Search Console → aggiungi proprietà «Dominio» → verifica con il record TXT nei DNS di Vercel → Sitemap → `sitemap.xml`.
3. Bing Webmaster Tools → importa da Search Console.
4. Controlla dopo qualche giorno: pagine indicizzate, errori, ricerche.

## 6. Sicurezza, ogni mese

- `npm audit` a zero, richieste di Dependabot approvate dopo la build.
- Chiavi: tutte Sensitive su Vercel, ruotate se finiscono in chat, in un file o in uno screenshot.
- Limite di spesa e avvisi su Vercel e Supabase; Stripe → Radar → controlla i pagamenti segnalati.
- `/api/stato` deve dire «collegato» per tutto ciò che serve.
