# Il questionario di orientamento

Sul sito si chiama **questionario** (/questionario). Il questionario è gratuito; con `PAGAMENTO_ATTIVO=1` il profilo completo si
sblocca a pagamento alla fine (vedi «Flusso» e `docs/SERVIZI.md`).

## Come è fatto: quattro fasce da 75 domande, quattro parti uguali

Si parte da «Dove sei adesso?»: medie, superiori, università, lavoro. Le parti coincidono con i quarti: l'omino guida compare al 25,
50, 75 e 100%. Generatore: `gen_percorso_v4.py` (fuori dal repository) → `data/percorso/domande.json`, versione `2026-12-06-v4`.

| Parte | Domande | Com'è fatta |
|---|---|---|
| 1. Cosa ti piace fare | 19 | 7 scelte multiple e 12 cerchi: ogni interesse ha esattamente 3 risposte |
| 2. Come vuoi lavorare | 19 | luoghi, 5 cursori (squadra, mani, movimento, regole, responsabilità), ruolo, cose da evitare, 8 coppie di valori, classifica, offerte |
| 3. Dove sei oggi | 19 | cambia per fascia: materie o competenze, classifica, esperienze, tempi, fino a 3 lavori che hai in mente |
| 4. Questo o quello | 18 | 6 duelli tra i 4 interessi più forti, poi 12 sfide tra lavori in 3 turni (5, 5, 2) |

Le sfide tra lavori sono adattive. Candidati (`candidatiSfide`): i lavori indicati da chi risponde, poi quote 3/3/2/2 di lavori il cui
interesse principale è uno dei 4 più forti, fino a 10. Turno 1: il primo contro il sesto, e così via; turno 2: abbinamento svizzero
senza rivincite; turno 3: i primi 4. Le coppie si fissano nelle risposte, così non cambiano tornando indietro.

## Come si calcola (`lib/percorso.ts`)

Ogni carriera, in `data/percorso/abbinamenti.json`, ha interessi (1-3, in ordine), valori, materie, competenze, luoghi (1-3), modo di
lavorare (squadra, mani, movimento, regole, responsabilità: -1, 0, 1) e cose che capitano spesso (`evitare`).
Generatori: `gen_abbinamenti.py` e poi `gen_ambiente.py`.

| Parte | Peso |
|---|---|
| Interessi (media delle 3 risposte, più esperienze e duelli) | 38% |
| Aree | 6% |
| Valori | 15% |
| Ambiente (luoghi 40%, modo di lavorare 60%) | 13% |
| Materie o competenze | 14% |
| Percorso: anni di studio, tipo di scuola, settori | 14% |

Penalità: anni di formazione oltre quelli indicati; ogni cosa da evitare −0,05, fino a −0,15. Sfide tra lavori: +0,05 per ogni
vittoria, −0,03 per ogni sconfitta («Nessuno dei due» conta come sconfitta per entrambi). Pallini: 5 da 0,85, 4 da 0,77, 3 da 0,69,
2 da 0,61. Provvisori: da tarare con le risposte vere. La spiegazione pubblica, in breve, è in /trasparenza#calcolo.

## Flusso

1. Con gli account attivi, prima di iniziare si chiede l'email con la conferma «almeno 14 anni, oppure un genitore è d'accordo» e,
   se il pagamento è attivo, il prezzo.
2. Le risposte restano nel browser (`csdg-questionario-v4`) fino alla fine.
3. Alla fine `/api/risultati` salva risposte e sintesi con una `chiave` segreta e manda l'email con il link
   `/profilo/[id]?k=chiave`.
4. Se `PAGAMENTO_ATTIVO=1` il profilo è bloccato e non si vede nessun risultato (nemmeno il primo lavoro o gli interessi): la pagina
   mostra cosa contiene e il pagamento. Lo sblocca un maggiorenne con Stripe (`/api/checkout`); il ritorno da Stripe e il webhook
   chiamano `sbloccaDaSessione`.
5. Senza account il risultato si calcola nel browser e si scarica in PDF.

## Report parte per parte

`lib/report.ts` scrive, dalle risposte, un paragrafo per ognuna delle quattro parti (interessi, modo di lavorare e valori, situazione
di oggi, duelli). Compare nel profilo sbloccato e nel PDF: serve a rileggere il questionario e a discuterne nella consulenza.

## Risultato e PDF

`components/percorso/risultato.tsx` mostra il profilo; `components/percorso/pdf.tsx` crea il report nel browser con
`@react-pdf/renderer` e i font in `public/fonts/`. Nota: nel PDF, ogni stile con `lineHeight` deve avere anche `fontSize`.

## Aggiornamento del 7 dicembre 2026: arte, storia e libri

Prima i lavori umanistici (storia dell'arte, musei, biblioteche, archivi, editoria) uscivano poco: nessun interesse parlava di arte
come patrimonio, di storia o di libri, e nessun luogo di lavoro era un museo o una biblioteca. Ora:

- 24 interessi: il nuovo `pat` «Arte, storia e libri» (area artistica) ha tre risposte nelle scelte multiple (pomeriggio, video,
  esperienze) e tre attività per i duelli;
- nuovo luogo `cultura` «In un museo, una biblioteca o un archivio»;
- un'opzione sui musei nelle esperienze di ogni fascia (parte 3) e materie con la storia dell'arte e la letteratura nel nome;
- sette carriere nuove: educatore museale, libraio, gallerista, funzionario dei beni culturali, progettista culturale, insegnante di
  italiano per stranieri, esperto di digital humanities. Le carriere umanistiche hanno `pat` tra gli interessi e `cultura` tra i luoghi.

Le domande restano 75 e la versione resta `2026-12-06-v4`: le opzioni nuove si aggiungono a domande esistenti, quindi le risposte già
salvate restano valide. Prova fatta con profili di esempio (chi ama arte, storia e libri trova nei primi dieci archivista, storico,
bibliotecario, educatore museale, storico dell'arte, curatore museale).

## Aggiornamento dell'8 dicembre 2026: politica e catalogo a 300

Mancavano la politica e una parte delle istituzioni: nessun interesse parlava di rappresentare gli altri o di decisioni pubbliche. Ora:

- 25 interessi: il nuovo `pol` «Politica e bene comune» (area intraprendente) ha tre risposte nelle scelte multiple (corso, problemi,
  aiuto) e tre attività per i duelli. Nella parte 3 pesano su `pol` anche la rappresentanza (medie, superiori, università) e
  l'impegno in politica, in un sindacato o in un'associazione (lavoro);
- 54 carriere nuove (catalogo a 300): politica e istituzioni (politico, collaboratore parlamentare, relazioni istituzionali,
  sindacalista, funzionario giudiziario, compliance officer, organizzazioni internazionali, cooperante), accademia (professore
  universitario, filologo, economista, europrogettista), le professioni sanitarie che mancavano, cinque ingegnerie, spettacolo e
  media, turismo, ambiente e sport. Script: `agg_carriere_8dic.py` nella cartella dei generatori.

Le domande restano 75 e la versione resta `2026-12-06-v4`. Prova con profili di esempio: chi ama politica e regole trova nei primi
dodici funzionario giudiziario, collaboratore parlamentare, relazioni istituzionali, politico e sindacalista; chi ama lingue e
politica trova funzionario UE, diplomatico e organizzazioni internazionali.
