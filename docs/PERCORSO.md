# Il questionario di orientamento

Sul sito si chiama **questionario** (/questionario). È tutto gratuito, profilo compreso.

## Due tempi: 20 domande per il profilo, altre 80 per renderlo più preciso

Scelta di Alessio del 28 dicembre 2026: cento domande di seguito erano troppe. Le prime 20 (`diBreve` in `lib/percorso.ts`) sono le 13
scelte multiple, che coprono tutti i 44 interessi, più luoghi, mondi, con chi, cose da evitare, classifica dei valori, mani o testa e
anni di studio (a chi lavora: titolo e tempo, senza mani o testa). Danno il profilo completo. Le altre 80 sono facoltative e aperte a
tutti: si aggiungono allo stesso profilo e il calcolo si rifà con tutte le risposte. Prova su persone simulate:
`npx tsx scripts/prova-breve.ts` (con 20 domande il primo lavoro è tra i primi tre del calcolo completo circa 9 volte su 10). Sono
simulazioni, non ragazzi veri.

## Come è fatto: quattro fasce da 100 domande, quattro parti da 25

Si parte da «Dove sei adesso?»: medie, superiori, università, lavoro. Le parti coincidono con i quarti: alla fine di ognuna compare una tappa
(illustrazione «scala», all'ultima «gioia»), solo nelle altre 80 domande. Generatore: `gen_percorso_v5.py` (fuori dal repository) → `data/percorso/domande.json`, versione `2026-12-08-v5`.

| Parte | Domande | Com'è fatta |
|---|---|---|
| 1. Cosa ti piace fare | 25 | 13 scelte multiple e 12 cerchi su 44 interessi: ogni interesse ha esattamente 3 risposte |
| 2. Come vuoi lavorare | 25 | luoghi, mondi (settori), con chi o con cosa, 5 cursori (squadra, mani, movimento, regole, responsabilità), ruolo, cose da evitare, 12 coppie di valori, classifica, 2 offerte |
| 3. Dove sei oggi | 25 | cambia per fascia: materie (medie 11, superiori 14) o competenze (14), classifica, esperienze, punti di forza, tempi, lontano da casa, fino a 3 lavori che hai in mente |
| 4. Questo o quello | 25 | 9 duelli tra i 6 interessi più forti (ognuno gioca 3 volte), poi 16 sfide tra lavori in 4 turni (6, 5, 3, 2) |

I 44 interessi (sigle in `gen_percorso_v5.py`, carriere in `interessi_v5.py`): realistica mec, ele, cos, amb, ani, ver, cuc, spo,
mez, dif; investigativa sal, lab, mat, fis, tec, dat, ing, pen, men; artistica art, spa, sti, scr, mus, sce, med, pat; sociale ins,
bam, cur, ria, asc, lin, tur; intraprendente imp, ven, gui, reg, pol, com; convenzionale fin, org, log, ctr.

Le sfide tra lavori sono adattive. Candidati (`candidatiSfide`): i lavori indicati da chi risponde, poi quote 3/3/2/2/2 di lavori il cui
interesse principale è uno dei 5 più forti, fino a 12. Turno 1: il primo contro il settimo, e così via; turni 2 e 3: abbinamento
svizzero senza rivincite; turno 4: i primi 4. Le coppie si fissano nelle risposte, così non cambiano tornando indietro.

## Come si calcola (`lib/percorso.ts`)

Ogni carriera, in `data/percorso/abbinamenti.json`, ha interessi (1-3, in ordine), valori, materie, competenze, luoghi (1-3), modo di
lavorare (squadra, mani, movimento, regole, responsabilità: -1, 0, 1) e cose che capitano spesso (`evitare`).
Generatori: `gen_abbinamenti.py` e poi `gen_ambiente.py` (modo di lavorare e cose da evitare restano calcolati dalla tabella degli
interessi della versione 4, `interessi_v4.py`, per non cambiarli).

| Parte | Peso |
|---|---|
| Interessi (media delle 3 risposte, più esperienze e duelli) | 38% |
| Aree | 6% |
| Valori | 15% |
| Ambiente (luoghi 40%, modo di lavorare 60%) | 13% |
| Materie o competenze | 14% |
| Percorso: anni di studio, tipo di scuola, settori | 14% |

Interessi: media pesata (1; 0,6; 0,35) dei punteggi z dei tre interessi della carriera, portata su 0-1 in modo lineare fino a z = 2;
oltre cresce a metà velocità, senza tetto, così chi coincide su tre interessi su tre resta davanti a chi coincide su due.
Penalità: anni di formazione oltre quelli indicati; ogni cosa da evitare −0,05, fino a −0,15. Sfide tra lavori: +0,05 per ogni
vittoria, −0,03 per ogni sconfitta («Nessuno dei due» conta come sconfitta per entrambi). Lavori con la scheda completa: +0,004, solo
per gli ex aequo. Pallini: 5 da 0,85, 4 da 0,77, 3 da 0,69, 2 da 0,61. Provvisori: da tarare con le risposte vere. La spiegazione
pubblica, in breve, è in /termini#calcolo.

## Prova: ogni carriera può essere la prima

Scelta di Alessio dell'8 dicembre 2026: tutte le carriere (305 dalla sera dell'8 dicembre) devono poter uscire al primo posto, a seconda delle risposte. La prova
(`prove/reach.ts` nella cartella dei generatori, da rifare dopo ogni modifica a domande o abbinamenti) costruisce per ogni carriera le risposte che le somigliano di
più e poi le migliora domanda per domanda; cerca il primo posto senza lavori indicati come idea e senza sfide tra lavori, poi con le
sfide giocate a favore della carriera. Esiti dell'8 dicembre 2026 nelle ultime due sezioni qui sotto.

## Flusso

Tutto succede nel browser: il server consegna pagine uguali per tutti e non riceve risposte.

1. Si sceglie la fascia e si risponde. Le risposte in corso stanno nel browser (`csdg-questionario-v6`; per le altre 80
   `csdg-continua-<id>`), per fermarsi e riprendere.
2. Alla fine il profilo si salva sul dispositivo (`lib/dispositivo.ts`, al massimo dieci) e si apre `/profilo/aperto?p=<id>`. Se il
   browser non permette di salvare, il profilo si vede subito nella stessa pagina.
3. «Copia il link personale» scrive le risposte compresse dopo il `#` dell'indirizzo (`lib/link-profilo.ts`): il browser non manda
   quella parte al server. Chi apre il link vede il profilo e può salvarlo sul suo dispositivo. Le risposte lette da un link si
   controllano sempre con `risposteValide`.
4. «Il mio profilo» elenca i profili del dispositivo: aprire, continuare le domande, cancellare.

Se cambiano domande o abbinamenti, si alza `versione` in `domande.json`: i profili vecchi restano nell'elenco con i lavori di allora, i
link vecchi non si aprono più.

## Report parte per parte

`lib/report.ts` scrive, dalle risposte, un paragrafo per ognuna delle quattro parti (interessi, modo di lavorare e valori, situazione
di oggi, duelli). Compare nel profilo e nel PDF: serve a rileggere il questionario e a parlarne con chi si vuole.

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

## Versione 5, 8 dicembre 2026: 100 domande, 44 interessi, catalogo definitivo

Richiesta di Alessio: le 300 carriere sono definitive, il questionario arriva a 100 domande e ogni carriera deve poter uscire prima.
Con 25 interessi molte carriere avevano gli stessi tre interessi (per esempio fisico, matematico e astrofisico; meccanico e gommista)
e non potevano distinguersi. Cosa è cambiato:

- 44 interessi invece di 25. Divisi: natura in animali, piante e ambiente; scienze in laboratorio, matematica, fisica e pianeta;
  tecnologia in programmare, dati e AI, progettare; spettacolo in musica e palco; arte in disegno, spazi e architettura, moda e
  bellezza. Nuovi: impianti ed elettronica, guidare mezzi, sicurezza e soccorso, mente e società, bambini e ragazzi, aiutare a
  recuperare, viaggi e ospitalità, comunicazione e pubblicità, logistica, controlli e verifiche. Ogni carriera ha da uno a tre
  interessi nuovi, scelti a mano (`interessi_v5.py`); nessuna coppia di carriere ha gli stessi interessi nello stesso ordine.
- Parte 2: domande nuove «In quali mondi» (i 19 settori), «Con chi o con cosa» e 12 coppie di valori invece di 8.
- Parte 3: tre punti di forza (medie e superiori), tre competenze nuove (cercare informazioni, prendersi cura, progettare), «lontano
  da casa» in tutte le fasce, quanto vuoi ancora studiare (università), tipo di posto e risultato concreto (università e lavoro).
- Parte 4: 9 duelli tra attività (6 interessi, 3 a testa) e 16 sfide tra lavori (12 candidati).
- Calcolo: il punteggio degli interessi non ha più il tetto a 1 (vedi sopra); vantaggio delle schede complete da 0,01 a 0,004.

Esito della prova del primo posto: 300 carriere su 300 al primo posto in tutte e quattro le fasce, senza lavori indicati come idea e
senza sfide tra lavori. Con le sfide giocate a favore della carriera, ancora 300 su 300.
Profili casuali (`prove/sim5.ts`, 2.000 profili): 229 carriere escono almeno una volta prime e 299 almeno una volta tra le prime dieci;
il lavoro più frequente al primo posto esce nel 3% dei casi (con la versione 4 un lavoro finiva tra i primi dieci in un caso su tre).
`prove/flusso.ts` percorre il questionario come la pagina, in tutte le fasce, e controlla risposte, duelli, sfide e report.

I profili salvati con la versione 4 restano leggibili: la pagina del profilo mostra i lavori di allora e invita a rifare il questionario.

## Aggiornamento dell'8 dicembre 2026, sera: cinque carriere dei trasporti (catalogo a 305)

Alessio ha notato che mancavano autisti di autobus e istruttori di scuola guida e ha scelto di aggiungere cinque carriere per
rispettare il numero tondo: autista di autobus (con autista di pullman tra gli altri nomi), istruttore di scuola guida, tassista e
autista NCC, corriere (con fattorino e rider), capotreno. Il magazziniere c'era già. Interessi principali: guidare mezzi, con viaggi
e ospitalità, bambini e ragazzi o logistica a seconda del lavoro (`interessi_v5.py`). Domande e versione non cambiano.

Esito della prova del primo posto: 305 carriere su 305 in tutte e quattro le fasce, con e senza le sfide tra lavori. Profili casuali
(2.000): 227 carriere escono almeno una volta prime e 304 almeno una volta tra le prime dieci. `prove/flusso.ts` passa in tutte le
fasce.


## Aggiornamento dell'8 dicembre 2026, notte: tutte le schede complete

Con i lotti 10 e 11 tutte le 305 carriere hanno la scheda completa, quindi il piccolo vantaggio per gli ex aequo ai lavori con la
scheda (`BONUS_SCHEDA` in `lib/percorso.ts`) vale ormai per tutti e non sposta più l'ordine. Domande, abbinamenti e versione non
cambiano.

Esito della prova del primo posto rifatta: 305 carriere su 305 in tutte e quattro le fasce, con e senza le sfide tra lavori. Profili
casuali (2.000): 230 carriere escono almeno una volta prime e 305 su 305 almeno una volta tra le prime dieci. `prove/flusso.ts` passa.

## Profilo di esempio

`/profilo/esempio` mostra il profilo di Luca, una persona inventata (liceo scientifico, volontario in ambulanza, pensa a medicina o a psicologia), calcolato con il motore vero. Serve a far vedere com'è fatto un profilo prima di rispondere, senza mostrare risultati di nessuno. Le risposte sono in `data/percorso/esempio.json`: dopo ogni modifica alle domande si rigenerano con `npx tsx scripts/genera-esempio.ts` e si controlla che i primi lavori restino coerenti con la persona (oggi: medico, psicologo, psicoterapeuta: lavori molto cercati, scelti apposta).
