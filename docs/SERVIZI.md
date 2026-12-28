# Servizi esterni e variabili

Il sito è fatto di pagine statiche: non ha database, account, email, pagamenti o proposte di modifica. Nessuna chiave va scritta nel codice
e non c'è niente che scada o vada rinnovato, a parte il dominio, se se ne compra uno.

| Variabile su Vercel | A cosa serve |
|---|---|
| `SITO_PUBBLICO=1` | apre il sito a Google e Bing (robots, sitemap, meta); senza resta `noindex` |
| `SITO_URL` | indirizzo definitivo, per esempio `https://www.chisarodagrande.it`; serve solo con un dominio proprio |

Dopo ogni cambio di variabile: Redeploy. Le statistiche si accendono dal pannello Vercel e partono solo per chi le accetta nel banner.

## Da togliere dopo la messa online

- Database Supabase: contiene ancora i profili salvati con la versione precedente. La pagina Privacy dice che il sito non conserva profili,
  quindi va eliminato. Non si può annullare: serve il sì di Alessio.
- Integrazione Stripe (era in modalità prova) e variabili `STRIPE_*`, `PAGAMENTO_ATTIVO`, `PREZZO_CENTESIMI`, `CONSULENZA_*`, `SMTP_*`,
  `EMAIL_MITTENTE`, `GITHUB_TOKEN`, `PROPOSTE_REPO`.
- Password per le app di Gmail e token GitHub delle proposte, dai rispettivi account.
