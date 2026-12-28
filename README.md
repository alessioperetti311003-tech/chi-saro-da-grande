# Chi Sarò Da Grande

Piattaforma di orientamento per ragazzi dai 13 ai 25 anni e per i loro genitori. **Trova il lavoro che ti somiglia**: un questionario, un profilo e 305 schede con la strada per arrivarci. È un progetto gratuito, senza registrazione: risposte e profilo restano nel browser di chi li fa.

Online: https://chi-saro-da-grande.vercel.app (fuori da Google finché `SITO_PUBBLICO` non vale 1, vedi `docs/PUBBLICAZIONE.md`).

## Stack

- [Next.js](https://nextjs.org) 15 con App Router e TypeScript
- Tailwind CSS 4, con i token del design system in `app/globals.css`
- Font Nunito servito dal sito stesso tramite `@fontsource/nunito`
- Pubblicazione su Vercel

## Avviarlo in locale

```bash
npm install
npm run dev
```

Poi apri http://localhost:3000.

## Struttura

| Percorso | Cosa contiene |
| --- | --- |
| `app/page.tsx` | La pagina iniziale |
| `app/carriere/` | Catalogo delle carriere (`/carriere`) e pagina di ogni carriera (`/carriere/<slug>`) |
| `app/questionario/`, `app/profilo/`, `lib/percorso.ts` | Questionario, profilo e calcolo, tutto nel browser (vedi `docs/PERCORSO.md`) |
| `app/contribuisci/`, `app/api/proposte/` | Proposte di modifica alle schede, revisionate prima di andare online (vedi `docs/PROPOSTE.md`) |
| `components/proponi.tsx`, `components/modulo-proposta.tsx` | Banner «Proponi una modifica», link di approfondimento e modulo |
| `data/` | Settori, indice delle carriere e schede complete in JSON (vedi `data/LEGGIMI.md`) |
| `scripts/valida-dati.mjs` | Controllo del catalogo, gira prima di ogni build (`npm run valida`) |
| `app/globals.css` | Token di colore, raggi e font; evidenziatore e sentiero tratteggiato |
| `components/ui.tsx` | Logo, pulsanti, omini, sezioni |
| `components/catalogo.tsx` | Ricerca e filtri del catalogo |
| `components/percorso-a-ritroso.tsx` | Il percorso dalla meta alla situazione di chi legge |
| `lib/aree.ts` | Le sei aree di interesse e le carriere in vetrina |
| `lib/carriere.ts` | Tipi e funzioni per leggere il catalogo |
| `public/brand/` | Marchio e omini in SVG |

## Regole del brand

Carta calda, inchiostro e un solo giallo evidenziatore; un colore per ognuna delle sei aree; omini con il sentiero tratteggiato sotto i piedi, senza volto e senza armi. Le regole complete sono nel design system del progetto.
