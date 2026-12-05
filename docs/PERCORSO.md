# Il percorso di orientamento

Stato: **fase di prova, gratuita**. Il percorso è sul sito principale (/percorso). Pagamento e account sono pronti nel codice e si
accendono con i servizi esterni: vedi `docs/SERVIZI.md`. Finché non ci sono, le risposte restano sul dispositivo (localStorage).

## Come è fatto: quattro questionari da 100 domande, otto modi di rispondere

Si parte da «Dove sei adesso?»: medie, superiori, università, lavoro. Le domande della quarta parte cambiano, il risultato ha la
stessa forma per tutti. Generatore: `gen_percorso_v3.py` (fuori dal repository) → `data/percorso/domande.json`.

| Parte | Domande | Modi di rispondere |
|---|---|---|
| 1. Cosa ti piace fare | 60 | 46 attività a cerchi (23 interessi × 2), 6 scelte multiple (ogni interesse compare 2 volte), 8 duelli |
| 2. Come vuoi lavorare | 7 | luoghi (scelta multipla), 4 cursori, ruolo nel gruppo (carte), cose da evitare (scelta multipla) |
| 3. Cosa conta per te | 11 | 8 scelte tra due valori (ogni valore 2 volte), classifica dei primi tre, offerta accettata e rifiutata |
| 4. Il tuo momento | 22 | materie e classifica (scuola) o competenze e classifica (adulti), esperienze, tempi, la tua idea |

I duelli sono adattivi: quando si arriva alla loro pagina si prendono i sei interessi più forti (cerchi 65%, scelte 35%, più le
esperienze) e si confrontano a coppie secondo `schemaDuelli`. Le coppie si fissano nelle risposte, così non cambiano tornando indietro.

Lo stickman (omino guida) compare al 25, 50, 75 e 100% (`tappe` nel JSON).

## Come si calcola (`lib/percorso.ts`)

Ogni carriera, in `data/percorso/abbinamenti.json`, ha: interessi (1-3, in ordine), valori, materie, competenze, luoghi (1-3),
modo di lavorare (squadra, mani, movimento, regole: -1, 0, 1) e cose che capitano spesso (`evitare`).
Generatori: `gen_abbinamenti.py` e poi `gen_ambiente.py`.

| Parte | Peso |
|---|---|
| Interessi specifici (forma del profilo, pesi 1 / 0,6 / 0,35) | 38% |
| Aree (codice a tre lettere, pesi 3/2/1) | 8% |
| Valori (coppie, classifica, offerte; relativi alla persona) | 16% |
| Modo di lavorare (luoghi 50%, cursori 50%) | 14% |
| Materie (scuola) o competenze (adulti), con la classifica | 12% |
| Percorso: anni di studio, tipo di scuola, settori, etichette, settore in cui si lavora | 12% |

Penalità: anni di studio oltre quelli indicati (fino a 0,12 a scuola, 0,20 per chi lavora); ogni cosa da evitare che nella carriera
capita spesso −0,05, fino a −0,15. Le carriere con scheda completa hanno +0,01.

Ogni carriera mostra quanto somiglia parte per parte (0-100) e un perché con le risposte vere: un duello vinto o un'attività amata,
un valore, un luogo o un modo di lavorare, una materia o competenza, il tipo di studi.

Pallini: 5 da 0,78, 4 da 0,71, 3 da 0,64, 2 da 0,57. Provvisori: da tarare con le prime risposte vere.

## Risultato e PDF

`components/percorso/risultato.tsx` mostra il profilo; `components/percorso/pdf.tsx` crea il report nel browser con
`@react-pdf/renderer` e i font in `public/fonts/`. Nota: nel PDF, ogni stile con `lineHeight` deve avere anche `fontSize`.

## Acquisto e link personale

`/acquista` → Stripe Checkout (`/api/checkout`) → `/acquista/fatto` registra l'acquisto (anche il webhook lo fa) e crea il codice.
Il link `/percorso/inizia?codice=…` vale per la fascia acquistata; alla fine il risultato si salva nel link (`/api/risultati/codice`).
Con un account, il risultato si salva con `/api/risultati` e si riapre da `/risultati/[id]`.
