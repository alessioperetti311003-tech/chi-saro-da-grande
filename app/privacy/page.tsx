import type { Metadata } from "next";
import { PaginaLegale, Parte, Riquadro } from "@/components/legale";
import { SITO } from "@/lib/sito";

export const metadata: Metadata = { title: "Informativa privacy — Chi Sarò Da Grande" };

export default function Privacy() {
  return (
    <PaginaLegale
      occhiello="Privacy"
      titolo={<>Informativa <span className="evidenzia">privacy</span></>}
      intro="Come trattiamo i tuoi dati quando usi Chi Sarò Da Grande, ai sensi del Regolamento (UE) 2016/679 (GDPR) e del Codice privacy (d.lgs. 196/2003)."
    >
      <Riquadro titolo="In breve, per chi ha meno di 18 anni">
        <ul>
          <li>Le tue risposte al percorso restano sul tuo telefono o computer, finché non decidi di salvarle.</li>
          <li>Se le salvi, ci servono solo la tua email e le risposte. Niente nome, niente foto, niente posizione.</li>
          <li>Non vendiamo i tuoi dati, non facciamo pubblicità e non ti seguiamo su altri siti.</li>
          <li>Se hai meno di 14 anni, per salvare le risposte o creare un account serve il permesso di un genitore.</li>
          <li>Puoi cancellare tutto quando vuoi, oppure scriverci: {SITO.email}.</li>
        </ul>
      </Riquadro>

      <Parte titolo="1. Chi è il titolare">
        <p>
          Il titolare del trattamento è {SITO.titolare}, {SITO.citta}, che cura il progetto Chi Sarò Da Grande. Per qualsiasi richiesta
          sui tuoi dati scrivi a <a href={`mailto:${SITO.email}`}>{SITO.email}</a>.
        </p>
      </Parte>

      <Parte titolo="2. Quali dati trattiamo e perché">
        <p>
          <strong>Navigazione.</strong> Il servizio che ospita il sito (Vercel) registra dati tecnici come indirizzo IP, browser e pagine
          richieste, per far funzionare il sito e proteggerlo da abusi. Base giuridica: legittimo interesse alla sicurezza (art. 6.1.f GDPR).
          Non usiamo strumenti di statistica con cookie né pubblicità. I caratteri tipografici sono serviti dal sito stesso.
        </p>
        <p>
          <strong>Risposte al percorso.</strong> Mentre rispondi, le risposte restano solo sul tuo dispositivo (nella memoria del browser).
          Non arrivano a noi finché non scegli di salvarle.
        </p>
        <p>
          <strong>Account e risultati salvati.</strong> Se salvi il risultato con la tua email, trattiamo email, risposte, profilo calcolato e
          date, per conservarli, mostrarteli quando rientri e mandarteli per posta. Base giuridica: esecuzione del servizio che chiedi (art.
          6.1.b GDPR).
        </p>
        <p>
          <strong>Acquisti.</strong> Quando i pagamenti saranno attivi, per ogni acquisto trattiamo email di chi paga, fascia scelta, importo,
          data e il codice del link personale. I dati della carta li tratta Stripe e non passano dal nostro sito. Basi giuridiche: contratto
          (art. 6.1.b) e obblighi fiscali (art. 6.1.c).
        </p>
        <p>
          <strong>Link personale.</strong> Se un genitore acquista il percorso per un figlio, il risultato è salvato nel link personale e lo
          vede chi ha il link: chi l&apos;ha acquistato e chi fa il percorso. Lo diciamo anche all&apos;inizio del percorso.
        </p>
        <p>
          <strong>Proposte di modifica.</strong> Se usi il modulo «Contribuisci», trattiamo solo quello che scrivi. Le proposte arrivano in un
          archivio privato su GitHub, dove le leggiamo prima di pubblicare qualsiasi cosa. Base giuridica: legittimo interesse a migliorare le
          schede (art. 6.1.f).
        </p>
        <p>
          <strong>Richieste di recesso e messaggi.</strong> Email e testo della richiesta, per rispondere e per gli obblighi di legge.
        </p>
      </Parte>

      <Parte titolo="3. Il profilo di orientamento">
        <p>
          Il percorso costruisce un profilo dalle tue risposte: interessi, valori, modo di lavorare, carriere vicine. È una forma di
          profilazione che chiedi tu, solo per mostrarti il risultato. Il calcolo segue regole fisse, spiegate nella{" "}
          <a href="/percorso#come-calcoliamo">pagina del percorso</a>, non usa l&apos;intelligenza artificiale e non prende decisioni che
          producono effetti giuridici su di te. Non usiamo il profilo per pubblicità e non lo cediamo a nessuno.
        </p>
        <p>
          Per migliorare il calcolo potremo usare le risposte salvate in forma aggregata e anonima, senza email e senza possibilità di
          risalire a te.
        </p>
      </Parte>

      <Parte titolo="4. Minori">
        <p>
          Il sito si rivolge anche a ragazze e ragazzi dai 13 anni. In Italia, per i servizi online, chi ha almeno 14 anni può dare da sé il
          consenso al trattamento dei propri dati; sotto i 14 anni serve chi esercita la responsabilità genitoriale (art. 2-quinquies del
          Codice privacy). Per questo, sotto i 14 anni, salvare le risposte o creare un account va fatto insieme a un genitore. Gli acquisti
          sono riservati ai maggiorenni. Scriviamo le informazioni in modo semplice, come chiede l&apos;art. 12 del GDPR.
        </p>
      </Parte>

      <Parte titolo="5. A chi affidiamo i dati">
        <p>Usiamo fornitori che trattano i dati per nostro conto, con contratti conformi al GDPR:</p>
        <ul>
          <li>Vercel Inc. (ospita il sito);</li>
          <li>Supabase Inc. (database e accesso con email, con i dati in un centro dati nell&apos;Unione europea);</li>
          <li>Resend (invio delle email);</li>
          <li>GitHub Inc. (archivio privato delle proposte di modifica);</li>
          <li>Stripe Payments Europe Ltd. (pagamenti, quando attivi), che per i dati di pagamento agisce come titolare autonomo.</li>
        </ul>
        <p>
          Alcuni di questi fornitori hanno sede negli Stati Uniti: i trasferimenti avvengono sulla base dell&apos;EU-U.S. Data Privacy
          Framework o delle clausole contrattuali standard della Commissione europea. Non vendiamo né cediamo dati ad altri.
        </p>
      </Parte>

      <Parte titolo="6. Per quanto tempo li teniamo">
        <ul>
          <li>Risposte sul tuo dispositivo: finché non le cancelli tu (anche con «Ricomincia da capo»).</li>
          <li>Account e risultati salvati: finché non li cancelli; se l&apos;account non viene usato per 24 mesi, lo cancelliamo.</li>
          <li>Acquisti: 10 anni, per gli obblighi fiscali (art. 2220 del Codice civile). Il risultato del link personale: 24 mesi dall&apos;ultimo uso.</li>
          <li>Proposte di modifica: finché servono a migliorare le schede.</li>
          <li>Dati tecnici di navigazione: per il tempo previsto dal fornitore di hosting, di solito pochi giorni.</li>
        </ul>
      </Parte>

      <Parte titolo="7. I tuoi diritti">
        <p>
          Puoi chiedere di vedere i tuoi dati, correggerli, cancellarli, limitarne l&apos;uso, riceverli in un formato leggibile, opporti al
          trattamento e revocare un consenso dato (artt. 15-22 GDPR). Scrivi a <a href={`mailto:${SITO.email}`}>{SITO.email}</a>: rispondiamo
          entro un mese. I risultati salvati li puoi cancellare anche da soli, nella pagina «I miei risultati».
        </p>
        <p>
          Se pensi che i tuoi dati siano trattati male, puoi fare reclamo al Garante per la protezione dei dati personali:{" "}
          <a href="https://www.garanteprivacy.it">garanteprivacy.it</a>.
        </p>
      </Parte>

      <Parte titolo="8. Sicurezza e modifiche">
        <p>
          Le connessioni sono cifrate, l&apos;accesso al database è protetto da regole che permettono a ciascuno di vedere solo i propri dati, e
          nessuna chiave di accesso è scritta nel codice del sito. Se cambiamo questa informativa, aggiorniamo la data in alto e, per cambi
          importanti, avvisiamo chi ha un account.
        </p>
      </Parte>
    </PaginaLegale>
  );
}
