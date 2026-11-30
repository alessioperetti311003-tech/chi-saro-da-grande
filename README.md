# Chi Sarò Da Grande

Piattaforma di orientamento per ragazzi dai 13 ai 25 anni e per i loro genitori. Lo slogan è **«Parti dalla fine.»**: scegli il lavoro che vuoi fare e scopri cosa fare adesso, alla tua età, per arrivarci.

Online: https://chi-saro-da-grande.vercel.app (fuori da Google finché il sito è in costruzione).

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
| `app/globals.css` | Token di colore, raggi e font; evidenziatore e sentiero tratteggiato |
| `components/ui.tsx` | Logo, pulsanti, omini, sezioni |
| `lib/aree.ts` | Le sei aree di interesse e le carriere in vetrina |
| `public/brand/` | Marchio e omini in SVG |

## Regole del brand

Carta calda, inchiostro e un solo giallo evidenziatore; un colore per ognuna delle sei aree; omini con il sentiero tratteggiato sotto i piedi, senza volto e senza armi. Le regole complete sono nel design system del progetto.
