# Il percorso di orientamento

Stato: **anteprima** (`ANTEPRIMA = true` in `lib/percorso-config.ts`): niente pagamento e niente account, le risposte restano nella scheda del browser.

## Come è fatto

| Parte | File | Cosa misura |
|---|---|---|
| Situazione | `data/percorso/domande.json` → `situazioni` | medie, superiori, formazione, lavoro: serve per mostrare il primo passo giusto |
| Interessi | `interessi` (48, 8 per area) | quanto piacerebbe fare un'attività, da 1 a 5 |
| Valori | `valori` (8) e `coppie` (16) | scelte obbligate tra due valori; ogni valore compare 4 volte |
| Materie | `materie` (14) | ti piace (0-2), ti riesce (0-2), oppure «non l'ho ancora studiata» |

Le domande sono scritte per il progetto, non sono tratte da questionari esistenti.

## Come si calcola

Tutto in `lib/percorso.ts`, con funzioni pure (le usa il browser e, quando ci saranno gli account, anche il server).

- **Profilo delle aree**: media delle 8 risposte di ogni area, portata da 0 a 100.
- **Vicinanza alle carriere**: 60% interessi, 20% valori, 20% materie, più 0,02 alle carriere con scheda completa.
  - Interessi: si confronta la *forma* del profilo (quali aree spiccano) con il codice a tre lettere della carriera, con pesi 3, 2, 1.
  - Valori e materie: per ogni carriera, quelli in `data/percorso/abbinamenti.json`.
- **Risultato**: 12 carriere, al massimo 3 per settore. «Ti somiglia» sopra 0,62, altrimenti «Da esplorare».
- **Profilo aperto**: se tra l'area più alta e la più bassa ci sono meno di 10 punti, il titolo lo dice invece di indicare un'area.

Pesi, soglie e abbinamenti sono **provvisori**: vanno tarati con le prime risposte vere.

## Regole

- Mai «test psicologico», «attitudinale», «diagnosi», «verdetto»: è un percorso di consapevolezza.
- Le domande non usano nomi di mestieri, per non suggerire la risposta, e non hanno stereotipi di genere.
- `npm run valida` controlla domande e abbinamenti: 8 domande per area, ogni valore 4 volte nelle coppie, ogni carriera con 1-3 valori e 1-4 materie validi.

## Da fare prima dell'apertura

1. Account (Supabase, regione Frankfurt) e pagamento (Stripe), dal Marketplace di Vercel.
2. Acquisto riservato ai maggiorenni; link personale per far fare il percorso al ragazzo.
3. Informativa privacy e condizioni di vendita.
4. Taratura di pesi e soglie con le prime risposte.
