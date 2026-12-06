# Catalogo delle carriere

Qui vivono i dati del catalogo. Il sito legge questi file al momento della build; `scripts/valida-dati.mjs` li controlla prima di ogni `npm run build` e ferma la build se qualcosa non torna. Puoi lanciarlo da solo con `npm run valida`.

## I file

| File | Cosa contiene |
|---|---|
| `settori.json` | I 19 settori del catalogo (slug, nome, descrizione). |
| `carriere.json` | L'indice di tutte le carriere, una voce per carriera. |
| `schede/<slug>.json` | Le schede complete, solo per le carriere verificate. |

## Una voce dell'indice (`carriere.json`)

| Campo | Significato |
|---|---|
| `slug` | Identificativo nell'indirizzo, minuscolo con trattini: `social-media-manager`. |
| `nome`, `altriNomi` | Nome principale e altri modi in cui lo cercano i ragazzi (servono alla ricerca). |
| `settore` | Uno degli slug di `settori.json`. |
| `codice` | Da 2 a 3 lettere RIASEC, dalla più forte: R realistica, I investigativa, A artistica, S sociale, E intraprendente, C convenzionale. È una stima provvisoria finché non tariamo il test. |
| `formazione` | Formazione tipica: `qualifica`, `diploma`, `its`, `laurea`, `laurea-magistrale`, `dottorato`, `afam`, `varia`. Uso interno: sul sito non si mostra finché la scheda non è verificata. |
| `tipo` | `consolidata` o `emergente`. |
| `etichette` | `digitale`, `green`, `in-proprio` (mostrate sempre); `senza-laurea`, `albo`, `concorso` (uso interno, riguardano i requisiti). |
| `inBreve` | Una frase originale, al massimo 160 caratteri. |
| `scheda` | `true` solo se esiste `schede/<slug>.json`. |
| `specializzazioni` | Facoltativo. Le strade dentro la stessa professione (per esempio Pediatria per il medico). Si mostrano su ogni pagina e la ricerca le trova. |

### Quando aggiungere una carriera, e quando no

Una nuova voce entra nel catalogo solo se vale almeno una di queste cose: i ragazzi la cercano con quel nome, la strada per arrivarci è davvero diversa, oppure c'è una domanda di lavoro concreta. Altrimenti si usa uno strumento più leggero:

- un **altro nome** in `altriNomi`, se è lo stesso lavoro detto in un altro modo (calciatore → atleta);
- una **specializzazione**, se è un ramo della stessa professione con la stessa strada di partenza (welfare aziendale → risorse umane).

## Una scheda completa (`schede/<slug>.json`)

`accesso`, `cosaFa`, `giornataTipo`, `doveLavora`, `competenze` (tecniche e trasversali), `valori`, `strade`, `percorso`, `cambioStrada`, `momentiDecisivi`, `regole`, `durataFormazione`, `prospettive`, `carriereVicine`, `fonti`, `approfondimenti`, `verificatoIl` e, se serve, `grazieA`.

- `percorso` segue la situazione di chi legge, non l'età: una tappa per fase, in quest'ordine: `medie`, `superiori`, `formazione` (dopo il diploma: università, ITS, corsi, primi anni di apprendistato), `lavoro` (dopo gli studi). Nei testi non si scrivono età: chi è fuori corso o riparte deve potersi riconoscere.
- `cambioStrada` è per chi riparte da un altro percorso, a qualsiasi età: `riparteDa` (la fase da cui ricominciare), `testo` e `azioni`. Tono concreto, mai «hai sbagliato».
- Ogni voce di `regole` cita una fonte con il suo numero nell'elenco `fonti` (si parte da 1).
- `verificatoIl` è la data in cui hai controllato le fonti, nel formato `AAAA-MM-GG`.
- `approfondimenti` sono i link per andare oltre la scheda: `tipo` (`canale`, `video`, `podcast`, `sito`), `titolo`, `descrizione` (al massimo 140 caratteri), `url` e, se serve, `nota`. Solo link, mai contenuti incorporati nella pagina. Entrano solo se sono rilevanti per chi sceglie quel lavoro **e** sono di uno di questi tipi:
  - creator noti: almeno 100 mila iscritti, oppure persone riconosciute a livello nazionale nel loro campo;
  - enti ufficiali: ministeri, autorità, Ordini e federazioni, università, scuole di riferimento. Di regola si mette il sito; il canale YouTube solo se è quello principale dell'ente e ha un pubblico ampio;
  - testate e siti di riferimento del settore.
  Niente video caricati da canali piccoli, anche quando parlano di persone note. Se non c'è niente di questo livello, la lista resta vuota: meglio nessun link che un canale sconosciuto. Se l'autore vende corsi o usa link di affiliazione, lo scriviamo nella `nota`.
- `soldi` ha `guadagno`, `costi`, facoltativo `lavoro` (ognuno `{ testo, fonte? }`) e `verificatoIl`. Ogni cifra in euro o in percentuale deve citare una fonte ufficiale (AlmaLaurea, Excelsior, ministeri, contratti nazionali): il controllo automatico blocca i numeri senza fonte. Le medie si presentano come riferimento, mai come promessa.
- `proContro` (`pro` e `contro`, tre voci brevi ciascuno), `stradeMigliori` (cosa aiuta ad arrivarci) e `ai` (come l'intelligenza artificiale cambia il lavoro) sono testi descrittivi, senza numeri e senza toni allarmistici.
- `grazieA` è facoltativo: i nomi o nickname di chi ha proposto modifiche approvate e ha chiesto di comparire (vedi `docs/PROPOSTE.md`).

## Regole per scrivere

1. Testi originali. Atlante delle Professioni, AlmaLaurea, Wanter e INAPP si leggono per capire, non si copiano. I contenuti INAPP sono CC BY-NC: al massimo li linkiamo.
2. Requisiti, corsi, concorsi, date e numeri vanno solo nelle schede, con una fonte ufficiale (ministeri, Camere di commercio, università, enti, Gazzetta Ufficiale, EUR-Lex) e la data di verifica.
3. Si dà del tu ai ragazzi, frasi brevi, niente superlativi, niente frasi che mettono ansia.
4. Mai le parole «test psicologico», «attitudinale», «diagnosi», «verdetto»: il controllo automatico le blocca.
5. Quando una regola cambia, aggiorna la scheda e la data di verifica nello stesso momento.

## Aggiungere una carriera

1. Aggiungi la voce in `carriere.json` con `"scheda": false`.
2. Per la scheda completa crea `schede/<slug>.json` partendo da una scheda esistente simile, poi metti `"scheda": true`.
3. Lancia `npm run valida` e poi `npm run build`.
