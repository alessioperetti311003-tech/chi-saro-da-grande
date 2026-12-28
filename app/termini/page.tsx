import type { Metadata } from "next";
import { PaginaLegale, Parte } from "@/components/legale";
import { DOMANDE_DOPO, DOMANDE_PRIMA, SITO } from "@/lib/sito";

export const metadata: Metadata = { title: "Condizioni e trasparenza — Chi Sarò Da Grande", alternates: { canonical: "/termini" } };

const INDICE = [
  ["Cosa offre il sito", "#offerta"],
  ["Orientamento, non psicologia", "#orientamento"],
  ["Trasparenza e AI", "#trasparenza"],
] as const;

export default function Termini() {
  const mail = <a href={`mailto:${SITO.email}`}>{SITO.email}</a>;
  return (
    <PaginaLegale
      occhiello="Condizioni"
      titolo={<>Condizioni e <span className="evidenzia">trasparenza</span></>}
      intro="Cosa offre il sito e cosa no, come nascono schede e profilo, chi c'è dietro."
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

      <Parte titolo="Chi cura il sito">
        <p>
          Chi Sarò Da Grande è un progetto gratuito di {SITO.titolare}, {SITO.citta}. Contatti: {mail}.
        </p>
      </Parte>

      <section id="offerta" className="scroll-mt-24">
        <Parte titolo="Cosa offre il sito">
          <ul>
            <li>Il catalogo delle carriere, con le fonti ufficiali e la data di verifica.</li>
            <li>
              Il questionario: {DOMANDE_PRIMA} domande per avere il profilo e altre {DOMANDE_DOPO}, facoltative, per renderlo più preciso.
            </li>
            <li>
              Il profilo di orientamento: i lavori più vicini con il loro perché, il report del questionario parte per parte, interessi, valori, modo di
              lavorare, studi, strade per arrivarci e il PDF.
            </li>
          </ul>
          <p>
            È tutto gratuito e senza registrazione. Sul sito non si vende niente. Il profilo non garantisce risultati di studio o di lavoro: prima di decidere,
            controlla le fonti ufficiali indicate nelle schede. Facciamo il possibile perché le informazioni siano corrette e aggiornate, ma bandi, date e
            requisiti possono cambiare dopo la nostra verifica.
          </p>
          <p>
            Il profilo resta nel tuo browser. Il link personale contiene le tue risposte: chi ce l&apos;ha può vedere il profilo, quindi dallo solo a chi vuoi.
          </p>
        </Parte>
      </section>

      <section id="orientamento" className="scroll-mt-24">
        <Parte titolo="Orientamento, non psicologia">
          <p>
            {SITO.titolare}, che cura il sito, non è uno psicologo e non è iscritto all&apos;Albo degli psicologi. Il questionario e il profilo sono strumenti
            di orientamento allo studio e al lavoro: non sono un test psicologico e non sono offerti da uno psicologo.
          </p>
          <ul>
            <li>
              <strong>Cosa facciamo:</strong> diamo informazioni su lavori, scuole e corsi e confrontiamo le tue preferenze con il catalogo.
            </li>
            <li>
              <strong>Cosa non facciamo:</strong> test psicologici, valutazioni della personalità, diagnosi, sostegno psicologico, terapia.
            </li>
            <li>
              <strong>Se serve altro:</strong> se la scelta ti fa stare male, parlane con una persona di cui ti fidi, con il tuo medico o con uno psicologo iscritto
              all&apos;Albo.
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
              Art. 348 del Codice penale: punisce chi esercita senza abilitazione una professione che la richiede, come quella di psicologo.
            </li>
          </ul>
        </Parte>
      </section>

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
          È un progetto personale e lo paga chi lo cura. Non vendiamo dati, nelle schede non ci sono link sponsorizzati e non c&apos;è pubblicità. Le
          statistiche sulle visite, anonime, partono solo se le accetti: i dettagli sono nella pagina <a href="/privacy#cookie">Privacy e cookie</a>.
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
          «Contribuisci» possono essere modificate e pubblicate nelle schede, senza compenso. Si applica la legge italiana; se qualcosa non va,
          scrivici: rispondiamo.
        </p>
      </Parte>
    </PaginaLegale>
  );
}
