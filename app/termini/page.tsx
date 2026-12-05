import type { Metadata } from "next";
import { PaginaLegale, Parte } from "@/components/legale";
import { SITO } from "@/lib/sito";
import { pagamentoObbligatorio, prezzoTesto } from "@/lib/servizi";

export const metadata: Metadata = { title: "Condizioni d'uso e di vendita — Chi Sarò Da Grande" };
export const dynamic = "force-dynamic";

export default function Termini() {
  const vendite = pagamentoObbligatorio();
  return (
    <PaginaLegale
      occhiello="Condizioni"
      titolo={<>Condizioni d&apos;uso e di <span className="evidenzia">vendita</span></>}
      intro="Le regole per usare il sito e, quando le vendite saranno aperte, per acquistare il percorso. Le abbiamo scritte in modo semplice: se qualcosa non è chiaro, scrivici."
    >
      <Parte titolo="1. Chi siamo">
        <p>
          Chi Sarò Da Grande è un progetto di {SITO.titolare}, {SITO.citta}. Contatti: <a href={`mailto:${SITO.email}`}>{SITO.email}</a>.
          {vendite
            ? ""
            : " Prima di aprire le vendite pubblicheremo qui i dati completi del venditore, compresi partita IVA e sede, come chiede la legge sul commercio elettronico (d.lgs. 70/2003)."}
        </p>
      </Parte>

      <Parte titolo="2. Cosa offre il sito">
        <ul>
          <li>Un catalogo di carriere, consultabile gratis, con schede che indicano le fonti ufficiali e la data di verifica.</li>
          <li>
            Un percorso di orientamento di cento domande che produce un profilo e le carriere più vicine a chi risponde, con un report in PDF.
          </li>
        </ul>
        <p>
          Il percorso è uno strumento di consapevolezza: non è una valutazione psicologica, non sostituisce il parere di un orientatore o di
          uno psicologo e non garantisce risultati scolastici o di lavoro. Le informazioni su scuole, corsi, concorsi e requisiti cambiano nel
          tempo: prima di decidere, controlla sempre le fonti ufficiali indicate nelle schede.
        </p>
      </Parte>

      <Parte titolo="3. Fase di prova">
        <p>
          {vendite
            ? "La fase di prova gratuita è conclusa."
            : "Oggi il percorso è in fase di prova ed è gratuito. Domande, calcolo e risultato possono cambiare mentre li miglioriamo. Quando le vendite apriranno, i risultati salvati durante la prova resteranno disponibili."}
        </p>
      </Parte>

      <Parte titolo="4. Acquisto">
        <ul>
          <li>Prezzo: {vendite ? prezzoTesto() : "indicato nella pagina di acquisto prima del pagamento"}, una volta sola, senza abbonamenti né rinnovi.</li>
          <li>L&apos;acquisto è riservato ai maggiorenni. Per chi è alle medie o alle superiori acquista un genitore o un tutore.</li>
          <li>Il pagamento avviene su Stripe con i metodi mostrati al momento. I dati della carta non passano dal nostro sito.</li>
          <li>
            Dopo il pagamento ricevi, nella pagina di conferma e via email, un link personale per fare il percorso nella fascia scelta. Il link
            vale per una persona; rifacendo il percorso con lo stesso link, il risultato si aggiorna.
          </li>
          <li>Il risultato resta salvato nel link: chi ha il link può vederlo, quindi va tenuto per sé.</li>
        </ul>
      </Parte>

      <Parte titolo="5. Diritto di recesso">
        <p>
          Hai 14 giorni dall&apos;acquisto per recedere senza dare motivazioni. Il percorso è un contenuto digitale: se chiedi di iniziare
          subito e dichiari di sapere che, una volta iniziato, perdi il diritto di recesso, il recesso non vale più dal momento in cui il
          percorso inizia (art. 59, comma 1, lettera o, del Codice del consumo). Prima di iniziare puoi sempre recedere.
        </p>
        <p>
          Per recedere usa la <a href="/recesso">funzione di recesso</a> o scrivi a <a href={`mailto:${SITO.email}`}>{SITO.email}</a>. Ti
          confermiamo la ricezione via email e ti rimborsiamo entro 14 giorni, sullo stesso metodo di pagamento.
        </p>
      </Parte>

      <Parte titolo="6. Se qualcosa non funziona">
        <p>
          Il contenuto digitale deve funzionare come descritto (artt. 135-octies e seguenti del Codice del consumo). Se il link non funziona,
          il percorso non si completa o il PDF non si scarica, scrivici: lo sistemiamo e, se non è possibile, ti rimborsiamo.
        </p>
      </Parte>

      <Parte titolo="7. Uso corretto e contenuti">
        <p>
          Testi, grafica, omini e calcolo del percorso sono di Chi Sarò Da Grande e non si possono copiare per usi commerciali. Le proposte
          inviate con il modulo «Contribuisci» possono essere usate, modificate e pubblicate nelle schede; chi le invia dichiara di poterlo fare
          e non riceve compensi.
        </p>
      </Parte>

      <Parte titolo="8. Legge e controversie">
        <p>
          Si applica la legge italiana. Per i consumatori è competente il giudice del luogo in cui il consumatore risiede. Prima di andare per
          vie legali, scrivici: cerchiamo sempre una soluzione.
        </p>
      </Parte>
    </PaginaLegale>
  );
}
