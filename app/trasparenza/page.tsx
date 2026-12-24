import type { Metadata } from "next";
import { PaginaLegale, Parte } from "@/components/legale";
import { SITO } from "@/lib/sito";

export const metadata: Metadata = { title: "Trasparenza e AI — Chi Sarò Da Grande" };

export default function Trasparenza() {
  return (
    <PaginaLegale
      occhiello="Trasparenza"
      titolo={<>Trasparenza e <span className="evidenzia">AI</span></>}
      intro="Come nascono testi, schede e profilo: cosa fa una persona e cosa fa una macchina."
    >
      <Parte titolo="Il sito è scritto anche con l'AI">
        <p>
          Codice, testi, domande e bozze delle schede sono scritti con l&apos;aiuto di un&apos;intelligenza artificiale (Claude, di
          Anthropic), sotto la guida di {SITO.titolare}, che decide cosa pubblicare e ne risponde. Ogni scheda va online solo dopo il
          controllo delle fonti ufficiali, con la data di verifica. Lo diciamo anche se il Regolamento europeo sull&apos;AI (art. 50) lo chiede
          solo per i testi che nessuno rivede.
        </p>
      </Parte>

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

      <Parte titolo="Cosa non è">
        <p>
          Il questionario non è un test psicologico e non è una valutazione psicologica. Né il questionario né la consulenza sono offerti da uno
          psicologo. È un percorso di consapevolezza: non dà etichette e non sostituisce un orientatore o uno
          psicologo. I lavori che propone sono strade da esplorare.
        </p>
      </Parte>

      <Parte titolo="Come si sostiene il sito">
        <p>
          Il catalogo delle carriere e il questionario sono gratuiti. Il sito si sostiene con il profilo completo e con le consulenze di
          orientamento. Non vendiamo dati, nelle schede non ci sono link sponsorizzati e oggi non c&apos;è pubblicità. Le statistiche sulle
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
    </PaginaLegale>
  );
}
