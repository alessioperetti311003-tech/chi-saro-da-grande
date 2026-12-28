# Chi Sarò Da Grande — regole del progetto

Piattaforma di orientamento per ragazzi dai 13 ai 25 anni (pubblico principale 17-21) e per i loro genitori. Lo slogan «Parti dalla fine» non si usa più in apertura: chi lo leggeva pensava alla fine del sito. Il founder è Alessio; il codice si scrive in vibe coding con Claude.

## Stack

- Next.js 15 (App Router, TypeScript), Tailwind CSS 4, font Nunito da `@fontsource/nunito`.
- Ogni push su `main` va online su Vercel: https://chi-saro-da-grande.vercel.app
- Prima di ogni push: `npm run build` deve passare.

## Testi

- Tutto il sito è in italiano. Si dà del «tu» ai ragazzi; con i genitori tono adulto e rassicurante.
- Frasi brevi e concrete, niente emoji, niente superlativi, niente frasi che mettono ansia.
- Mai «test psicologico», «attitudinale», «diagnosi», «verdetto»: lo strumento si chiama «questionario» e produce un «profilo di orientamento». Unica eccezione: l'avvertenza che dice cosa non è («non è un test psicologico», né questionario né consulenza sono offerti da uno psicologo), scelta di Alessio del 24 dicembre 2026. Il testo è in `lib/avvertenza.ts` e compare prima del questionario, prima di pagare e prenotare, nel profilo, nel PDF, nel piè di pagina; per esteso, con le norme, in /termini#orientamento: non si toglie.
- Testi che spiegano, non che motivano: prima cosa fa il sito, poi il resto.
- Frase principale: «Trova il lavoro che ti somiglia.» (home, titolo del sito, banner, bio). Seconda frase: «Dal lavoro che sogni alla strada per arrivarci.» (catalogo, piè di pagina, LinkedIn, bio). Mai «il primo» o «la prima»: ci si mette prima degli enti istituzionali di orientamento, non contro (scelta di Alessio del 12 dicembre 2026).
- Nessuna informazione su corsi, concorsi o requisiti senza una fonte ufficiale e una data di verifica.
- Il catalogo delle carriere è in `data/`: schema e regole in `data/LEGGIMI.md`. `npm run valida` lo controlla e gira da solo prima di ogni build.
- Il numero delle carriere è sempre tondo: finisce per 0, 3 o 5. Le 305 carriere di oggi sono definitive: il catalogo è stato chiuso a 300 l'8 dicembre 2026 e lo stesso giorno Alessio ha aggiunto cinque lavori dei trasporti (autista di autobus, istruttore di scuola guida, tassista e NCC, corriere, capotreno). Non se ne aggiungono, salvo eventi eccezionali. Il controllo automatico verifica il numero.
- Le proposte di modifica degli utenti arrivano come issue in un repository privato e vanno online solo dopo la revisione: procedura in `docs/PROPOSTE.md`. Mai token o chiavi nel codice.

## Stile

- Usa solo i token in `app/globals.css`: `surface`, `surface-raised`, `ink`, `ink-muted`, `line`, `highlight`, `highlight-soft`, `on-dark`, i sei `area-*` e le loro tinte `area-*-soft`.
- `highlight` è l'unico colore del brand: evidenziatore (`.evidenzia`) su 1–3 parole per schermata, pulsante principale, la meta, il giallo delle illustrazioni. Testo sopra sempre `ink`.
- I colori pieni delle aree compaiono solo quando si parla di quell'area. Testo sopra: `on-dark` per realistica, investigativa, artistica, intraprendente; `ink` per sociale e convenzionale.
- Le tinte chiare (`highlight-soft` e `area-*-soft`) si usano solo nella home, per fondi di riquadri, tessere e fasce, sempre con testo `ink` e mai più di tre tinte vicine; fuori dalla home solo il pulsante «Il mio profilo» nel menu. Profilo, report, risultati, schede e le altre pagine restano sobri: `surface`, `surface-raised` e bordi `line` (scelta di Alessio del 7 dicembre 2026).
- Card `rounded-md`, pulsanti e badge `rounded-pill`, niente ombre forti né gradienti.
- Marchio e immagine principale: l'illustrazione «fiero» nel cerchio giallo (`public/brand/marchio.svg`, generato da `scripts/marchio.py`), anche favicon (`app/icon.svg`), PDF e foto profilo dei social. L'omino con la valigetta che va verso la bandierina non si usa più (scelte di Alessio del 12 dicembre 2026).
- Illustrazioni: sei, in `public/brand/illustrazioni/`, con il componente `Illustrazione`. Ognuna ha il suo momento: «fiero» il marchio e l'apertura della home; «pensieroso» domande e dubbi (passo 1, invito sulle schede); «scala» la strada, i genitori e le tappe del questionario; «esploratore» il catalogo; «idea» la consulenza; «gioia» la fine del questionario. Una per schermata, al massimo due. Non si ridisegnano: vengono dalle immagini di Alessio, vettorializzate con `scripts/vettorializza.py`.
- Omini carriera: tavola 120 × 160, nello stile delle illustrazioni: testa grande senza volto, maglietta con le maniche (mai sagome a vestito), braccia e gambe spesse 7 con le punte arrotondate, mani piene, scarpe a capsula, ombra chiara sotto i piedi. Inchiostro, bianco e un solo colore di area; niente armi né stereotipi di genere. Generatore `scripts/gen-omini.py`, file in `public/brand/omini/`.

## Percorso, servizi e pagine legali

- Il questionario (/questionario, 100 domande in quattro parti da 25, 44 interessi) si fa in due tempi: 20 domande gratis per l'anteprima, le altre 80 per chi ha prenotato la consulenza (scelta di Alessio del 28 dicembre 2026). È in `data/percorso/` e `lib/percorso.ts`: regole in `docs/PERCORSO.md`. Ogni risposta deve essere collegata alle carriere e ogni carriera deve poter uscire al primo posto: dopo ogni modifica si rifà la prova descritta lì.
- Profilo di esempio (/profilo/esempio): Luca, persona inventata, sempre dichiarata come tale; si rigenera dopo ogni modifica al questionario (`docs/PERCORSO.md`). Catalogo e schede invitano al questionario («Questo lavoro fa per te?») con scritto accanto cosa è gratis.
- «Il mio profilo» (/profilo, voce fissa nel menu) raccoglie profili, report, PDF e consulenze: con l'email da ogni dispositivo, senza accesso i profili aperti su questo browser.
- Account, pagamenti ed email (Gmail via SMTP) si accendono con le variabili d'ambiente: `docs/SERVIZI.md`. Il profilo non si vende (scelta di Alessio del 28 dicembre 2026, per il codice ATECO 85.69.01): si paga solo la consulenza. Cosa si vede del profilo dipende da `ACCESSO_PROFILO` in `lib/servizi.ts`: «gratis» oppure «anteprima» (completo compreso nella consulenza). La consulenza si paga alla prenotazione e il profilo completo si apre all'ora della consulenza (`APERTURA_PROFILO`). Il testo del pagamento non invita mai i minori a comprare o a convincere i genitori.
- Tutto il sito porta alla «consulenza di orientamento» (29,99 €, 45 minuti su Google Meet, orari in `data/consulenze.json`): si chiama così dall'8 dicembre 2026, non «individuale». Non è una consulenza psicologica. Ha una pagina pubblica (/consulenza) e si prenota anche senza questionario. Orari: lunedì-venerdì 10-19, sabato 10-15 (scelta di Alessio del 28 dicembre 2026).
- Social: indirizzi in `data/social.json`, sezione «Seguici» in home, voce nel menu e icone nel piè di pagina (`components/social.tsx`). Un social senza indirizzo non compare. Su tutti escono gli stessi contenuti (dal 4 gennaio 2027 ogni giorno un video, un carosello e un altro video, scelta di Alessio del 28 dicembre 2026): mai descriverli come diversi tra loro. Solo link: mai riquadri o script dei social.
- Pagine legali: sono due, /privacy (con i cookie) e /termini («Condizioni e trasparenza»: vendita, orientamento non psicologico, recesso, AI); /trasparenza rimanda lì (scelta di Alessio del 26 dicembre 2026). In fondo a ogni pagina restano i due comandi «Recedere dal contratto qui» e «Preferenze cookie», chiesti dalle norme. La consulenza cita la legge 4/2013 (`RIFERIMENTO_LEGGE_4`) nelle condizioni e nell'email di conferma. Se cambia il trattamento dei dati, si aggiornano insieme al codice.
- Recesso: funzione in due passi «Recedere dal contratto qui» → «Conferma recesso» con ricevuta via email (art. 54-bis Codice del consumo). Ogni email d'acquisto contiene la conferma d'ordine (`lib/ordini.ts`).
- Messa online e motori di ricerca: `docs/PUBBLICAZIONE.md`.

## Privacy

- Il pubblico comprende minori: raccogliere solo i dati indispensabili, niente tracciamento pubblicitario, font e risorse serviti dal sito stesso.
- Banner dei cookie (`components/cookie.tsx`, `lib/consenso.ts`): «Rifiuta», «Personalizza», «Accetta» con lo stesso peso, la × vale come rifiuto, la scelta dura 6 mesi. Statistiche (Vercel Web Analytics e Speed Insights, senza cookie) ed eventi (`evento()`) solo dopo il consenso; mai sulle pagine del profilo, dell'accesso e della consulenza. Pubblicità: oggi no; se arriva, consenso a parte con una CMP certificata e mai pubblicità basata sul profilo ai minori.
- Le route che mandano email o avviano pagamenti passano da `lib/limiti.ts` (limiti per IP ed email, solo impronte cifrate).
- Il sito resta `noindex` finché non decidiamo di aprirlo a Google: si apre con `SITO_PUBBLICO=1` (robots, sitemap e meta), poi Redeploy.
