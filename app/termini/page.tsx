import type { Metadata } from "next";
import { PaginaLegale, Parte } from "@/components/legale";
import { SITO } from "@/lib/sito";

export const metadata: Metadata = { title: "Condizioni e trasparenza — Chi Sarò Da Grande" };

const INDICE = [
  ["Cosa offre il sito", "#sito"],
  ["Orientamento, non psicologia", "#orientamento"],
  ["Trasparenza e AI", "#trasparenza"],
] as const;

export default function Termini() {
  const mail = <a href={`mailto:${SITO.email}`}>{SITO.email}</a>;
  return (
    <PaginaLegale
      occhiello="Condizioni"
      titolo={<>Condizioni e <span className="evidenzia">trasparenza</span></>}
      intro="Cosa offre il sito e cosa no, e come nascono schede e profilo."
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
          {SITO.titolare}, {SITO.citta}. Contatti: {mail}.
        </p>
      </Parte>

      <section id="sito" className="scroll-mt-24">
        <Parte titolo="Cosa offre il sito">
          <ul>
            <li>Il catalogo delle carriere, gratuito, con le fonti ufficiali e la data di verifica.</li>
            <li>Il questionario, gratuito.</li>
            <li>
              Il profilo di orientamento, gratuito: tutti i lavori in ordine con il loro perché, il report del questionario parte per parte,
              interessi, valori, modo di lavorare, studi, strade per arrivarci e il PDF.
            </li>
            <li>Il profilo si salva con la tua email, oppure resta solo sul tuo dispositivo se scegli «Continua senza email».</li>
            <li>Il link al profilo è personale: chi ce l&apos;ha può vederlo, quindi va tenuto per sé.</li>
            <li>Il sito è offerto così com&apos;è, senza impegno di continuità: può fermarsi o chiudere. Scarica il PDF per tenere il tuo profilo.</li>
          </ul>
          <p>
            Il questionario non è un test psicologico, non è offerto da uno psicologo e non è una valutazione psicologica: i dettagli sono in{" "}
            <a href="#orientamento">Orientamento, non psicologia</a>. Il profilo è un punto di partenza per esplorare: non prevede come andrà, non dice cosa sai fare e non garantisce risultati di studio o di lavoro. Prima di decidere, controlla le
            fonti ufficiali indicate nelle schede.
          </p>
        </Parte>
      </section>

      <section id="orientamento" className="scroll-mt-24">
        <Parte titolo="Orientamento, non psicologia">
          <p>
            {SITO.titolare}, che cura il sito, non è uno psicologo e non è iscritto all&apos;Albo degli psicologi. Il questionario e il
            profilo sono strumenti di orientamento allo studio e al lavoro.
          </p>
          <ul>
            <li>
              <strong>Cosa facciamo:</strong> diamo informazioni su lavori, scuole e corsi e confrontiamo le tue preferenze con il catalogo.
            </li>
            <li>
              <strong>Cosa non facciamo:</strong> test psicologici, valutazioni della personalità, diagnosi, sostegno psicologico, terapia.
            </li>
            <li>
              <strong>Se serve altro:</strong> se stai attraversando un momento difficile, parlane con uno psicologo iscritto all&apos;Albo o con il
              tuo medico.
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
            Anthropic), sotto la guida di {SITO.titolare}, che decide cosa pubblicare e ne risponde. Ogni scheda è andata online dopo il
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

      <Parte titolo="Un sito gratuito">
        <p>
          Il sito è gratuito per tutti e non vende niente. Non vendiamo dati, nelle schede non ci sono link sponsorizzati e oggi non c&apos;è pubblicità. Le statistiche sulle
          visite, anonime, partono solo se le accetti: i dettagli sono nella pagina <a href="/privacy#cookie">Privacy e cookie</a>.
        </p>
      </Parte>

      <Parte titolo="Fonti e correzioni">
        <p>
          Ogni informazione su corsi, concorsi e requisiti indica una fonte ufficiale e la data di verifica. Nei link mettiamo solo canali e
          siti noti o ufficiali; se un autore vende corsi, lo scriviamo. Il catalogo non è aggiornato di continuo:
          vale la data scritta su ogni scheda, e prima di una scelta importante fanno fede le fonti ufficiali.
        </p>
        <p>
          Se un contenuto è illecito o lede un tuo diritto, scrivi a <a href={`mailto:${SITO.email}`}>{SITO.email}</a>.
        </p>
      </Parte>

      <Parte titolo="Contenuti e legge applicabile">
        <p>
          Testi, grafica, omini e calcolo sono di Chi Sarò Da Grande e non si possono copiare per usi commerciali. Si applica la legge italiana; per i consumatori
          è competente il giudice del luogo di residenza. Prima di andare per vie legali, scrivici.
        </p>
      </Parte>
    </PaginaLegale>
  );
}
