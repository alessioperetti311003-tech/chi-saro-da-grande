import type { Metadata } from "next";
import { PaginaLegale, Parte } from "@/components/legale";
import { SITO } from "@/lib/sito";

export const metadata: Metadata = { title: "Trasparenza e intelligenza artificiale — Chi Sarò Da Grande" };

export default function Trasparenza() {
  return (
    <PaginaLegale
      occhiello="Trasparenza"
      titolo={<>Come è fatto il sito, e il ruolo dell&apos;<span className="evidenzia">AI</span></>}
      intro="Ti diciamo come nascono testi, schede e percorso, cosa fa una persona e cosa fa una macchina."
    >
      <Parte titolo="Il sito è scritto anche con l'intelligenza artificiale">
        <p>
          Codice, testi, domande del percorso e bozze delle schede sono stati scritti con l&apos;aiuto di un&apos;intelligenza artificiale
          (Claude, di Anthropic), sotto la guida di {SITO.titolare}, che decide cosa pubblicare e ne risponde. Ogni scheda completa va online
          solo dopo il controllo delle fonti ufficiali, con la data di verifica scritta in fondo.
        </p>
        <p>
          Il Regolamento europeo sull&apos;intelligenza artificiale (AI Act, art. 50) chiede di dichiarare i testi generati con l&apos;AI
          quando nessuna persona li rivede. I nostri sono rivisti, ma preferiamo dirlo lo stesso.
        </p>
      </Parte>
      <Parte titolo="Il percorso non usa l'intelligenza artificiale">
        <p>
          Il profilo e le carriere vicine si calcolano con regole fisse, uguali per tutti e{" "}
          <a href="/percorso#come-calcoliamo">spiegate qui</a>. Nessun sistema di intelligenza artificiale legge le tue risposte, ti parla o
          decide qualcosa su di te. Per questo non ci sono chatbot né assistenti automatici nel sito.
        </p>
      </Parte>
      <Parte titolo="Cosa non è il percorso">
        <p>
          È un percorso di consapevolezza: non è una valutazione psicologica, non dà etichette e non sostituisce un orientatore o uno
          psicologo. Le carriere che propone sono strade da esplorare, non una scelta già fatta.
        </p>
      </Parte>
      <Parte titolo="Fonti, link e correzioni">
        <ul>
          <li>Ogni informazione su corsi, concorsi e requisiti indica una fonte ufficiale e la data in cui l&apos;abbiamo verificata.</li>
          <li>Nei link per approfondire mettiamo solo canali, siti e video noti o ufficiali. Se un autore vende corsi, lo scriviamo.</li>
          <li>
            Hai trovato un errore? Usa <a href="/contribuisci">Contribuisci</a> o scrivi a <a href={`mailto:${SITO.email}`}>{SITO.email}</a>:
            ogni proposta la legge una persona prima di andare online.
          </li>
        </ul>
      </Parte>
    </PaginaLegale>
  );
}
