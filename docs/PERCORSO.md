# Il percorso di orientamento

Stato: **anteprima** (`ANTEPRIMA = true` in `lib/percorso-config.ts`): niente pagamento e niente account, le risposte restano nella scheda del browser.

## Come è fatto: quattro questionari da 100 domande

Si parte da «Dove sei adesso?»: medie, superiori, università, lavoro. Le domande cambiano, il risultato ha la stessa forma per tutti.

| Parte | Per chi | Domande | Cosa misura |
|---|---|---|---|
| Interessi | tutti | 69 | 23 interessi specifici (3 attività ciascuno), raggruppati nelle sei aree |
| Valori | tutti | 12 | scelte tra due valori; 8 valori, ognuno 3 volte, con frasi sempre diverse |
| Fascia | medie | 19 | 11 materie, come impari, fin dove vuoi studiare, la tua idea |
| Fascia | superiori | 19 | tipo di scuola, 13 materie, anni di studio dopo il diploma, la tua idea |
| Fascia | università | 19 | ambito di studio, 11 competenze, cosa ti piace del percorso, il dopo, la tua idea |
| Fascia | lavoro | 19 | situazione e titolo, 11 competenze, tempo per formarti e vincoli, la tua idea |

Tutto è in `data/percorso/domande.json`. Le domande sono scritte per il progetto, non tratte da questionari esistenti.

## Come si calcola (`lib/percorso.ts`)

Per ogni carriera, in `data/percorso/abbinamenti.json`: da 1 a 3 interessi specifici in ordine di importanza, valori, materie, competenze.

| Componente | Peso a scuola | Peso per adulti |
|---|---|---|
| Interessi specifici (forma del profilo, pesi 1 / 0,6 / 0,35) | 45% | 45% |
| Aree (codice a tre lettere) | 15% | 15% |
| Valori | 15% | 15% |
| Materie | 15% | — |
| Competenze | — | 15% |
| Contesto (anni di studio voluti o possibili, ambito, in proprio, da remoto) | 10% | 10% |

**Risposte tutte uguali** (per esempio «Molto» a tutto): se tra l'interesse più alto e il più basso ci sono meno di 25 punti, dopo le attività compare «Un'ultima scelta»: si scelgono da 3 a 5 attività, e gli interessi non scelti scendono di 30 punti. Il risultato lo dice in chiaro. Nel perché si citano solo risposte su interessi che spiccano davvero.

Una carriera che chiede molti più anni di formazione di quelli indicati scende in classifica (fino a −0,12 a scuola, −0,20 per chi lavora) e mostra un avviso; non sparisce.

Il risultato mostra, in quest'ordine: le tre carriere più vicine con il perché tratto dalle risposte, la carriera a cui si pensava (se indicata) con la sua posizione, le altre strade dalla quarta alla ventesima raggruppate per interesse principale, gli interessi più forti, le sei aree, i valori, materie o competenze, i passi successivi per la fascia.

Pesi, soglie e abbinamenti sono **provvisori**: vanno tarati con le prime risposte vere (20-30 persone per fascia).

## Regole

- Mai «test psicologico», «attitudinale», «diagnosi», «verdetto»: è un percorso di consapevolezza.
- Le domande non usano nomi di mestieri, per non suggerire la risposta, e non hanno stereotipi di genere.
- `npm run valida` controlla: 3 domande per interesse, ogni valore 3 volte nelle coppie, 100 domande per fascia, abbinamenti validi per tutte le carriere.

## Da fare prima dell'apertura

Vedi il piano di lancio: account (Supabase, Frankfurt), pagamento (Stripe), acquisto riservato ai maggiorenni con link per il ragazzo, privacy e condizioni di vendita, taratura.
