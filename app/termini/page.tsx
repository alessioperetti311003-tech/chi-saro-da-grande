import type { Metadata } from "next";
import { PaginaLegale, Parte } from "@/components/legale";
import { ModuloRecesso } from "@/components/modulo-recesso";
import { RIFERIMENTO_LEGGE_4 } from "@/lib/avvertenza";
import { SITO } from "@/lib/sito";
import { aperturaProfilo, consulenzeAttive, prezzoConsulenzaTesto, profiloInAnteprima, quandoSiApre } from "@/lib/servizi";
import { DOMANDE_ANTEPRIMA, DOMANDE_PREPARAZIONE } from "@/lib/offerta";

export const metadata: Metadata = { title: "Condizioni e trasparenza — Chi Sarò Da Grande" };
export const dynamic = "force-dynamic";

const INDICE = [
  ["Condizioni di vendita", "#vendita"],
  ["Orientamento, non psicologia", "#orientamento"],
  ["Diritto di recesso", "#recesso"],
  ["Consulenza", "#consulenza"],
  ["Trasparenza e AI", "#trasparenza"],
] as const;

export default function Termini() {
  const anteprima = profiloInAnteprima();
  const mail = <a href={`mailto:${SITO.email}`}>{SITO.email}</a>;
  return (
    <PaginaLegale
      occhiello="Condizioni"
      titolo={<>Condizioni e <span className="evidenzia">trasparenza</span></>}
      intro="Cosa offre il sito e cosa no, cosa si paga, come recedere e come nascono schede e profilo."
    >
      <nav aria-label="In questa pagina">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
          {INDICE.map(([nome, href]) => (
            <li key={href}>
              <a href={href} className="font-bold underline">{nome}</a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="vendita" className="scroll-mt-24">
        <Parte titolo="Chi vende">
          <p>
            {SITO.titolare}
            {SITO.sede ? `, ${SITO.sede}` : `, ${SITO.citta}`}
            {SITO.partitaIva ? `, partita IVA ${SITO.partitaIva}` : ""}. Contatti: {mail}.
          </p>
        </Parte>
      </section>

      <Parte titolo="Cosa offre il sito">
        <ul>
          <li>Il catalogo delle carriere, gratuito, con le fonti ufficiali e la data di verifica.</li>
          <li>Il questionario: le prime {DOMANDE_ANTEPRIMA} domande sono gratuite; le altre {DOMANDE_PREPARAZIONE} preparano la consulenza{anteprima ? " e si aprono con la prenotazione" : ""}.</li>
          <li>
            {anteprima
              ? "L'anteprima del profilo di orientamento, gratuita: il lavoro più vicino a te con il suo perché e i tuoi interessi più forti. Il profilo completo (tutti i lavori in ordine, il report del questionario parte per parte, interessi, valori, modo di lavorare, studi, strade per arrivarci e il PDF) non si vende da solo: è compreso nella consulenza."
              : "Il profilo di orientamento, gratuito: tutti i lavori in ordine con il loro perché, il report del questionario parte per parte, interessi, valori, modo di lavorare, studi, strade per arrivarci e il PDF."}
          </li>
          <li>
            La consulenza di orientamento, a pagamento e facoltativa: è l&apos;unico servizio che si paga.
            {anteprima && " Comprende il profilo completo."}
          </li>
        </ul>
        <p>
          Il questionario non è un test psicologico, non è offerto da uno psicologo e non è una valutazione psicologica: i dettagli sono in{" "}
          <a href="#orientamento">Orientamento, non psicologia</a>. Il profilo non garantisce risultati di studio o di lavoro. Prima di decidere, controlla le
          fonti ufficiali indicate nelle schede.
        </p>
      </Parte>

      <section id="orientamento" className="scroll-mt-24">
        <Parte titolo="Orientamento, non psicologia">
          <p>
            {SITO.titolare}, che cura il sito e tiene le consulenze, non è uno psicologo e non è iscritto all&apos;Albo degli psicologi. Il
            questionario, il profilo e la consulenza sono servizi di orientamento allo studio e al lavoro.
          </p>
          <ul>
            <li>
              <strong>Cosa facciamo:</strong> diamo informazioni su lavori, scuole e corsi, confrontiamo le tue preferenze con il catalogo e
              ragioniamo con te sui prossimi passi.
            </li>
            <li>
              <strong>Cosa non facciamo:</strong> test psicologici, valutazioni della personalità, diagnosi, sostegno psicologico, terapia.
            </li>
            <li>
              <strong>Se serve altro:</strong> se nel colloquio emerge un disagio, non lo trattiamo. Il consiglio è di parlarne con uno
              psicologo iscritto all&apos;Albo o con il proprio medico.
            </li>
          </ul>
          <p>Le norme di riferimento, verificate il 26 dicembre 2026:</p>
          <ul>
            <li>
              <a href="https://www.normattiva.it/eli/stato/LEGGE/1989/02/18/56/CONSOLIDATED">Legge 18 febbraio 1989, n. 56</a>: definisce la
              professione di psicologo (art. 1) e la riserva a chi ha l&apos;abilitazione ed è iscritto all&apos;Albo (art. 2). Qui non si svolge
              questa professione.
            </li>
            <li>
              <a href="https://www.normattiva.it/eli/id/2013/01/26/13G00021/CONSOLIDATED">Legge 14 gennaio 2013, n. 4</a>: regola le professioni
              non organizzate in ordini o collegi. {RIFERIMENTO_LEGGE_4}
            </li>
            <li>
              Art. 348 del Codice penale: punisce chi esercita senza abilitazione una professione che la richiede, come quella di psicologo.
            </li>
          </ul>
        </Parte>
      </section>

      <Parte titolo="Prezzo e pagamento">
        <ul>
          {!consulenzeAttive() && <li>Oggi le prenotazioni sono chiuse e sul sito non si paga niente. Queste regole valgono per chi ha già prenotato e per quando riapriranno.</li>}
          <li>
            Si paga solo la consulenza di orientamento: {prezzoConsulenzaTesto()}, IVA inclusa se dovuta, una volta sola. Niente abbonamenti né rinnovi.
          </li>
          <li>Il prezzo è indicato prima di iniziare la prenotazione e di nuovo prima di pagare. Paga solo un maggiorenne.</li>
          <li>Si paga al momento della prenotazione, sulle pagine di Stripe. Dopo il pagamento ricevi via email la conferma dell&apos;ordine e il link alla videochiamata.</li>
          {anteprima && <li>Il profilo completo si apre {quandoSiApre()}, dallo stesso link dell&apos;anteprima.</li>}
          <li>Il link al profilo è personale: chi ce l&apos;ha può vederlo, quindi va tenuto per sé.</li>
        </ul>
      </Parte>

      <section id="recesso" className="scroll-mt-24">
        <Parte titolo="Diritto di recesso">
          <p>
            Per la consulenza di orientamento hai 14 giorni dal pagamento; se la consulenza cade entro quei giorni e si svolge, il recesso non
            vale più (<a href="#consulenza">vedi sotto</a>).
          </p>
          {anteprima && (
            <p>
              Il profilo completo è compreso nel prezzo della consulenza. Se recedi o annulli in tempo ti rimborsiamo per intero{aperturaProfilo() === "pagamento" ? ", anche se l'hai già aperto" : " e il profilo resta in anteprima"}. Se non si apre o il PDF non si scarica, scrivici: lo sistemiamo o ti rimborsiamo.
            </p>
          )}
          <p>
            <strong>Come recedere.</strong> Usa il pulsante «Recedere dal contratto qui»: scrivi nome, email e contratto, poi premi «Conferma
            recesso». Ti mandiamo subito una ricevuta via email con il contenuto della dichiarazione, la data e l&apos;ora (art. 54-bis del
            Codice del consumo). In alternativa puoi scrivere a {mail} con oggetto «Recesso», anche usando il modulo qui sotto. Se il rimborso
            spetta, lo facciamo entro 14 giorni sullo stesso metodo di pagamento, senza costi.
          </p>
          <ModuloRecesso />
          <details className="mt-4">
            <summary className="cursor-pointer font-bold">Modulo di recesso tipo (Allegato I, parte B, del Codice del consumo)</summary>
            <div className="mt-2 rounded-md border-2 border-line bg-surface-raised p-4 text-[15px] leading-[23px]">
              <p>Compilare e restituire il presente modulo solo se si desidera recedere dal contratto.</p>
              <ul>
                <li>
                  Destinatario: {SITO.titolare}, {SITO.sede || SITO.citta}, {SITO.email}
                </li>
                <li>Con la presente io notifico il recesso dal mio contratto per il seguente servizio o contenuto digitale: …</li>
                <li>Ordinato il: …</li>
                <li>Nome del consumatore: …</li>
                <li>Indirizzo del consumatore: …</li>
                <li>Firma del consumatore (solo se il modulo è inviato su carta): …</li>
                <li>Data: …</li>
              </ul>
            </div>
          </details>
        </Parte>
      </section>

      <section id="consulenza" className="scroll-mt-24">
        <Parte titolo="Consulenza di orientamento">
          <ul>
            <li>
              Costa {prezzoConsulenzaTesto()}, IVA inclusa se dovuta. Dura 45 minuti, in videochiamata su Google Meet, nel giorno e nell&apos;ora scelti al
              momento della prenotazione. Il link e l&apos;invito al calendario arrivano via email dopo il pagamento.
            </li>
            <li>
              È un colloquio di orientamento a partire dal profilo del questionario: non è una consulenza psicologica, non è tenuto da uno
              psicologo, non è una terapia e non garantisce risultati di studio o di lavoro (<a href="#orientamento">norme di riferimento</a>).
            </li>
            <li>Prenota e paga solo un maggiorenne. Se partecipa un minorenne, un genitore è presente all&apos;inizio della videochiamata.</li>
            <li>
              Puoi annullare o spostare la consulenza fino a 48 ore prima rispondendo all&apos;email di conferma: ti rimborsiamo per intero entro 14
              giorni. Dopo, o se non ti colleghi, il prezzo non si rimborsa. Se annulliamo noi, rimborsiamo sempre per intero.
            </li>
            <li>
              Recesso: hai 14 giorni dal pagamento. Se la consulenza cade entro quei 14 giorni, prima di pagare chiedi che si svolga comunque;
              una volta svolta, il diritto di recesso non vale più (art. 59, comma 1, lettera a, del Codice del consumo). Se recedi prima,
              ti rimborsiamo per intero.
            </li>
            <li>La videochiamata non viene registrata.</li>
          </ul>
        </Parte>
      </section>

      <Parte titolo="Problemi con un pagamento">
        <p>
          Se vedi un addebito che non riconosci o qualcosa non va, scrivici prima di contestarlo con la banca: rispondiamo entro due giorni
          lavorativi e, se il rimborso spetta, lo facciamo subito. L&apos;addebito compare sull&apos;estratto conto con il nome del sito.
        </p>
      </Parte>

      <section id="trasparenza" className="scroll-mt-24">
        <Parte titolo="Il sito è scritto anche con l'AI">
          <p>
            Codice, testi, domande e bozze delle schede sono scritti con l&apos;aiuto di un&apos;intelligenza artificiale (Claude, di
            Anthropic), sotto la guida di {SITO.titolare}, che decide cosa pubblicare e ne risponde. Ogni scheda va online solo dopo il
            controllo delle fonti ufficiali, con la data di verifica. Lo diciamo anche se il Regolamento europeo sull&apos;AI (art. 50) lo chiede
            solo per i testi che nessuno rivede.
          </p>
        </Parte>
      </section>

      <section id="calcolo" className="scroll-mt-24">
        <Parte titolo="Il profilo non usa l'AI">
          <p>
            Il profilo si calcola con regole fisse, uguali per tutti. Ogni lavoro del catalogo ha i suoi interessi principali, i valori che
            soddisfa, l&apos;ambiente e il modo di lavorare, gli studi che richiede. Il calcolo confronta le tue risposte con questi dati: pesano
            di più gli interessi, poi valori, ambiente, studi e anni di formazione che sei disposto a fare. Le sfide «questo o quello» tra lavori
            spostano un po&apos; l&apos;ordine finale. Nessun sistema di intelligenza artificiale legge le tue risposte o decide qualcosa su di
            te.
          </p>
        </Parte>
      </section>

      <Parte titolo="Come si sostiene il sito">
        <p>
          {anteprima ? "Il catalogo delle carriere, il questionario e l'anteprima del profilo" : "Il catalogo delle carriere, il questionario e il profilo"} sono gratuiti. {consulenzeAttive() ? "Il sito si sostiene con le consulenze di orientamento." : ""} Non vendiamo dati, nelle schede non ci sono link sponsorizzati e oggi non c&apos;è pubblicità. Le statistiche sulle
          visite, anonime, partono solo se le accetti: i dettagli sono nella pagina <a href="/privacy#cookie">Privacy e cookie</a>.
        </p>
      </Parte>

      <Parte titolo="Fonti e correzioni">
        <p>
          Ogni informazione su corsi, concorsi e requisiti indica una fonte ufficiale e la data di verifica. Nei link mettiamo solo canali e
          siti noti o ufficiali; se un autore vende corsi, lo scriviamo. Hai trovato un errore? Usa <a href="/contribuisci">Contribuisci</a> o
          scrivi a <a href={`mailto:${SITO.email}`}>{SITO.email}</a>.
        </p>
      </Parte>

      <Parte titolo="Contenuti e legge applicabile">
        <p>
          Testi, grafica, omini e calcolo sono di Chi Sarò Da Grande e non si possono copiare per usi commerciali. Le proposte inviate con
          «Contribuisci» possono essere modificate e pubblicate nelle schede, senza compenso. Si applica la legge italiana; per i consumatori
          è competente il giudice del luogo di residenza. Prima di andare per vie legali, scrivici.
        </p>
      </Parte>
    </PaginaLegale>
  );
}
