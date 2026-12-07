import type { Metadata } from "next";
import { PaginaLegale, Parte } from "@/components/legale";
import { ModuloRecesso } from "@/components/modulo-recesso";
import { SITO } from "@/lib/sito";
import { prezzoConsulenzaTesto, prezzoTesto } from "@/lib/servizi";

export const metadata: Metadata = { title: "Condizioni di vendita e recesso — Chi Sarò Da Grande" };
export const dynamic = "force-dynamic";

export default function Termini() {
  const mail = <a href={`mailto:${SITO.email}`}>{SITO.email}</a>;
  return (
    <PaginaLegale
      occhiello="Condizioni"
      titolo={<>Condizioni di vendita e <span className="evidenzia">recesso</span></>}
      intro="Cosa offre il sito, cosa si paga e come recedere."
    >
      <Parte titolo="Chi vende">
        <p>
          {SITO.titolare}
          {SITO.sede ? `, ${SITO.sede}` : `, ${SITO.citta}`}
          {SITO.partitaIva ? `, partita IVA ${SITO.partitaIva}` : ""}. Contatti: {mail}.
        </p>
      </Parte>

      <Parte titolo="Cosa offre il sito">
        <ul>
          <li>Il catalogo delle carriere, gratuito, con le fonti ufficiali e la data di verifica.</li>
          <li>Il questionario: rispondere è gratuito.</li>
          <li>
            Il profilo di orientamento, a pagamento: tutti i lavori in ordine con il loro perché, il report del questionario parte per parte,
            interessi, valori, modo di lavorare, studi, strade per arrivarci e il PDF. Prima del pagamento non si vede nessun risultato.
          </li>
          <li>La consulenza individuale di orientamento, a pagamento, per chi ha il profilo completo.</li>
        </ul>
        <p>
          È un profilo di orientamento: non è una valutazione psicologica, non sostituisce un orientatore e non garantisce risultati di studio
          o di lavoro. Prima di decidere, controlla le fonti ufficiali indicate nelle schede.
        </p>
      </Parte>

      <Parte titolo="Prezzo e pagamento">
        <ul>
          <li>Il profilo completo costa {prezzoTesto()}, IVA inclusa se dovuta, una volta sola: niente abbonamenti né rinnovi.</li>
          <li>Il prezzo è indicato prima di iniziare il questionario e di nuovo prima di pagare.</li>
          <li>Paga solo un maggiorenne. Se chi ha fatto il questionario è minorenne, il link al profilo arriva via email e lo può aprire un adulto.</li>
          <li>Si paga sulle pagine di Stripe. Dopo il pagamento il profilo si sblocca subito e ricevi il link anche via email.</li>
          <li>Il link al profilo è personale: chi ce l&apos;ha può vederlo, quindi va tenuto per sé.</li>
        </ul>
      </Parte>

      <section id="recesso" className="scroll-mt-24">
        <Parte titolo="Diritto di recesso">
          <p>
            Il profilo completo è un contenuto digitale che ricevi subito. Prima di pagare ti chiediamo di confermare che vuoi vederlo subito e
            che, una volta sbloccato, perdi il diritto di recesso di 14 giorni (art. 59, comma 1, lettera o, del Codice del consumo).
          </p>
          <p>
            Se il profilo non si sblocca, non si apre o il PDF non si scarica, hai comunque diritto a una soluzione o al rimborso (artt.
            135-octies e seguenti del Codice del consumo). Puoi chiedere il recesso o segnalare un problema qui sotto, oppure scrivendo a{" "}
            {mail} con oggetto «Recesso». Ti confermiamo la ricezione via email e, se spetta, rimborsiamo entro 14 giorni sullo stesso metodo di
            pagamento.
          </p>
          <ModuloRecesso />
        </Parte>
      </section>

      <section id="consulenza" className="scroll-mt-24">
        <Parte titolo="Consulenza individuale di orientamento">
          <ul>
            <li>
              Costa {prezzoConsulenzaTesto()}, IVA inclusa se dovuta. Dura 45 minuti, in videochiamata su Google Meet, nel giorno e nell&apos;ora scelti al
              momento della prenotazione. Il link e l&apos;invito al calendario arrivano via email dopo il pagamento.
            </li>
            <li>
              È un colloquio di orientamento a partire dal profilo del questionario: non è una consulenza psicologica, non è una terapia e non
              garantisce risultati di studio o di lavoro.
            </li>
            <li>Prenota e paga solo un maggiorenne. Se partecipa un minorenne, un genitore è presente all&apos;inizio della videochiamata.</li>
            <li>
              Puoi annullare o spostare la consulenza fino a 48 ore prima rispondendo all&apos;email di conferma: ti rimborsiamo per intero entro 14
              giorni. Dopo, o se non ti colleghi, il prezzo non si rimborsa. Se annulliamo noi, rimborsiamo sempre per intero.
            </li>
            <li>
              Recesso: hai 14 giorni dal pagamento. Se la consulenza cade entro quei 14 giorni, prima di pagare chiedi che si svolga comunque;
              una volta svolta, il diritto di recesso non vale più (art. 59, comma 1, lettera a, del Codice del consumo).
            </li>
            <li>La videochiamata non viene registrata.</li>
          </ul>
        </Parte>
      </section>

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
