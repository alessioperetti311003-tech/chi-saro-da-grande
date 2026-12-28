# Servizi esterni e variabili

Il sito è fatto di pagine statiche: non ha database, account, email o pagamenti. Nessuna chiave va scritta nel codice.

| Variabile su Vercel | A cosa serve |
|---|---|
| `GITHUB_TOKEN`, `PROPOSTE_REPO` | le proposte di «Contribuisci» arrivano come issue nel repository privato (`docs/PROPOSTE.md`) |
| `SITO_PUBBLICO=1` | apre il sito a Google e Bing (robots, sitemap, meta); senza resta `noindex` |
| `SITO_URL` | indirizzo definitivo, per esempio `https://www.chisarodagrande.it`; serve solo con un dominio proprio |

Dopo ogni cambio di variabile: Redeploy. Le statistiche si accendono dal pannello Vercel (Analytics e Speed Insights) e partono solo
per chi le accetta nel banner.

## Cosa togliere dopo la versione gratuita (28 dicembre 2026)

Dopo la messa online della versione gratuita il sito non usa più queste cose. Si tolgono dal pannello di Vercel, dopo aver controllato
che non servano ad altro:

- variabili: `CONSULENZA_VIDEO`, `CONSULENZA_CENTESIMI`, `PAGAMENTO_ATTIVO`, `PREZZO_CENTESIMI`, `SMTP_*`, `EMAIL_MITTENTE`;
- integrazione Stripe (era in modalità prova);
- database Supabase, che contiene ancora i profili salvati con la versione precedente: la pagina Privacy dice che il sito non conserva
  profili, quindi va eliminato insieme alla messa online. L'eliminazione non si può annullare;
- la password per le app di Gmail usata in `SMTP_PASS`, dal proprio account Google.

## GitHub: collegare le proposte (5 minuti)

1. GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
2. Nome: `chi-saro-da-grande-proposte`. Scadenza: 1 anno (ricordati di rinnovarlo).
3. Resource owner: `alessioperetti311003-tech`. Repository access: **Only select repositories** → `chi-saro-da-grande-proposte`.
4. Permissions → Repository permissions → **Issues: Read and write**. Nient'altro (Metadata in sola lettura si aggiunge da solo).
5. Generate token e copialo.
6. Vercel → progetto `chi-saro-da-grande` → Settings → Environment Variables → Add: chiave `GITHUB_TOKEN`, valore il token,
   ambienti Production e Preview, spunta **Sensitive**. Salva.
7. Deployments → ultimo deploy di produzione → **Redeploy**.

Prova: su /contribuisci invia una proposta; deve comparire come issue nel repository privato.
