# Proposte di modifica alle schede

Chiunque può proporre una modifica a una scheda dalla pagina `/contribuisci` o dal banner in fondo a ogni carriera. Niente va online da solo: ogni proposta arriva in un archivio privato e la approva una persona.

## Come funziona

1. Il modulo (`components/modulo-proposta.tsx`) invia la proposta a `/api/proposte`.
2. L'API (`app/api/proposte/route.ts`) controlla i campi e apre una **issue** nel repository GitHub privato indicato in `PROPOSTE_REPO`, con le etichette `proposta` e il tipo (`link`, `correzione`, `aggiunta`, `taglio`, `scheda`, `nuova-carriera`).
3. GitHub manda una email a chi segue il repository. La lista delle issue aperte è la sezione riservata delle proposte da leggere.
4. Se la proposta va bene, si modifica il JSON in `data/schede/` (o `data/carriere.json`), si aggiorna `verificatoIl` se cambia una regola, si aggiunge il nome in `grazieA` se chi ha scritto lo ha indicato, si fa la build e il push. Poi si chiude la issue con un commento.
5. Se non va bene, si chiude la issue scrivendo il motivo, per tenerne traccia.

## Da impostare una volta (lo fa il founder)

1. Crea su GitHub un repository **privato**, per esempio `chi-saro-da-grande-proposte`. Il repository del sito è pubblico: le proposte non devono finire lì.
2. Crea un token a grana fine (Settings → Developer settings → Fine-grained tokens) con accesso **solo** a quel repository e permesso **Issues: Read and write**. Dagli una scadenza.
3. Su Vercel, nel progetto `chi-saro-da-grande`, aggiungi le variabili d'ambiente per Production:
   - `GITHUB_TOKEN` = il token
   - `PROPOSTE_REPO` = `proprietario/nome-del-repository`
4. Rifai il deploy. Finché le variabili mancano, il modulo risponde «Le proposte non sono ancora attive».

Il token non va mai scritto nel codice, nei messaggi o nei file del progetto.

## Criteri per approvare

- Requisiti, date, numeri: solo con una fonte ufficiale (ministeri, Gazzetta Ufficiale, università, Ordini, Regioni, Camere di commercio).
- Link: rilevanti e noti o ufficiali (creator con almeno 100 mila iscritti o riconosciuti a livello nazionale, enti, testate di riferimento), gratuiti da guardare, adatti a ragazzi. Se l'autore vende corsi o usa link di affiliazione, si scrive in `nota`.
- Testi: riscritti nello stile del sito (tu ai ragazzi, frasi brevi, niente superlativi, niente parole vietate).
- Niente dati personali nelle schede.

## Dati raccolti

Solo quello che la persona scrive nel modulo: tipo di proposta, scheda, testo, link, ruolo e un nome facoltativo. Niente email. L'indirizzo IP serve solo a limitare gli invii a raffica e resta in memoria per pochi minuti, senza essere salvato nella proposta. Il modulo avvisa chi ha meno di 14 anni di compilarlo con un genitore.

## Prossimi passi possibili

- Una prima lettura automatica con l'AI che segnala fonte mancante, link a pagamento o testo da riscrivere, lasciando la decisione a una persona.
- Un limite agli invii condiviso tra le istanze del server (oggi vale per singola istanza).
