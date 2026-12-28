# Messa online: la lista di controllo

Questa è la lista da seguire il giorno in cui il sito si apre ai motori di ricerca. Il sito è gratuito e non vende niente.
Nessuna chiave va scritta nel codice o in chat: si incolla solo nei pannelli di Vercel e Supabase.

## 1. Piano Vercel

Il piano Hobby va bene finché il progetto è personale e non commerciale: niente vendite, pubblicità o donazioni.

## 2. Email

- Gmail va bene per partire (circa 500 email al giorno). Con il dominio proprio: Resend, dominio verificato (SPF, DKIM, DMARC),
  `RESEND_API_KEY` e `EMAIL_MITTENTE`.
- Prova: questionario finito, email con il profilo, link di accesso.

## 3. Dominio

- Vercel → Domains → acquista o collega il dominio, imposta il reindirizzamento da `vercel.app` al dominio.
- `SITO_URL=https://<dominio>`; Supabase → Authentication → URL Configuration con il nuovo indirizzo.

## 4. Statistiche

- Vercel → progetto → Analytics → Enable; Speed Insights → Enable. Partono solo per chi accetta nel banner.
- Eventi misurati: «Questionario iniziato», «Questionario finito».

## 5. Motori di ricerca

1. `SITO_PUBBLICO=1`, poi Redeploy. Controlla `/robots.txt` e `/sitemap.xml`.
2. Google Search Console → aggiungi proprietà «Dominio» → verifica con il record TXT nei DNS di Vercel → Sitemap → `sitemap.xml`.
3. Bing Webmaster Tools → importa da Search Console.
4. Controlla dopo qualche giorno: pagine indicizzate, errori, ricerche.

## 6. Sicurezza, ogni mese

- `npm audit` a zero, richieste di Dependabot approvate dopo la build.
- Chiavi: tutte Sensitive su Vercel, ruotate se finiscono in chat, in un file o in uno screenshot.
- Limite di spesa e avvisi su Vercel e Supabase.
- `/api/stato` deve dire «collegato» per tutto ciò che serve.
