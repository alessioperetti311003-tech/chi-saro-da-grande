# Messa online: la lista di controllo

Il sito è gratuito e senza dati personali: per andare online non servono partita IVA, Stripe, email o piano Vercel a pagamento. Il piano
Hobby di Vercel vale per i progetti personali e non commerciali: se un giorno arrivano vendite, pubblicità o donazioni, va rivisto.

## 1. Pubblicare

1. `npm run build` passa, il sito di anteprima è stato guardato da Alessio e c'è il suo sì.
2. Unire la pull request su `main`: Vercel pubblica da solo.
3. Provare online: home, 20 domande, PDF, link personale su un altro dispositivo, una proposta da «Contribuisci».
4. Eliminare il database e le variabili che non servono più (`docs/SERVIZI.md`).

## 2. Aprire a Google

1. Con un dominio proprio: Vercel → Domains → collega il dominio, reindirizza `vercel.app`, imposta `SITO_URL=https://<dominio>`. Meglio
   prima di aprire a Google, così non si cambia indirizzo dopo.
2. `SITO_PUBBLICO=1` solo in Production, poi Redeploy. Controlla `/robots.txt` e `/sitemap.xml` (311 indirizzi).
3. Google Search Console → aggiungi il sito → Sitemap → `sitemap.xml`. Bing Webmaster Tools → importa da Search Console.

## 3. Statistiche

Vercel → progetto → Analytics → Enable; Speed Insights → Enable. Partono solo per chi accetta nel banner. Eventi: «Questionario
iniziato», «Questionario finito», «Domande finite».

## 4. Ogni mese

- `npm audit` a zero, richieste di Dependabot approvate dopo la build.
- `GITHUB_TOKEN`: scade dopo un anno, va rinnovato. Se finisce in chat, in un file o in uno screenshot, si cambia subito.
