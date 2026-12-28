// Il profilo prima del pagamento: nessun risultato, nemmeno parziale. Si vede cosa contiene e si sblocca.
// Il testo descrive il contenuto, senza inviti rivolti ai minori a comprare o a chiedere ai genitori.
import { Sblocca } from "@/components/percorso/azioni";
import { AVVERTENZA_QUESTIONARIO } from "@/lib/avvertenza";
import type { Blocco } from "@/components/percorso/risultato";

const DENTRO = [
  { titolo: "I lavori più vicini a te, in ordine", testo: "Per ognuno il perché, quanto ti somiglia parte per parte e il primo passo da fare da dove sei." },
  { titolo: "Il report del questionario", testo: "Cosa è emerso in ognuna delle quattro parti, scritto per esteso: da rileggere o da discutere con qualcuno." },
  { titolo: "I tuoi interessi e le sei aree", testo: "I punteggi da 0 a 100 e le strade vicine, raggruppate per quello che hanno in comune." },
  { titolo: "Cosa conta per te e come vuoi lavorare", testo: "Valori, luoghi, modo di lavorare e le cose che preferisci evitare, messi in ordine." },
  { titolo: "Il PDF da tenere", testo: "Tutto il profilo in un file da scaricare, stampare o portare a un colloquio di orientamento." },
];

function Lucchetto() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="10" y="21" width="28" height="20" rx="3" />
      <path d="M16 21 V15 C16 10.5 19.5 7 24 7 C28.5 7 32 10.5 32 15 V21" />
    </svg>
  );
}

// Anteprima finta: barre grigie al posto dei risultati, per mostrare com'è fatto il profilo senza svelarlo.
function Anteprima() {
  return (
    <div className="relative overflow-hidden rounded-md border-2 border-line bg-surface-raised p-5" aria-hidden>
      <div className="space-y-4 blur-[2px]">
        {[78, 64, 52].map((w, i) => (
          <div key={w} className="flex items-start gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-line text-[18px] font-extrabold text-ink-muted">
              {i + 1}
            </span>
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 rounded-pill bg-line" style={{ width: `${w}%` }} />
              <div className="h-3 w-11/12 rounded-pill bg-line" />
              <div className="h-3 w-2/3 rounded-pill bg-line" />
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="flex items-center gap-2 rounded-pill border-2 border-ink bg-surface-raised px-4 py-2 text-[15px] font-extrabold">
          <Lucchetto /> Si vede con il profilo completo
        </span>
      </div>
    </div>
  );
}

// Finché le vendite non sono aperte: niente pulsante e niente dati da inserire.
function PrestoDisponibile({ blocco }: { blocco: Blocco }) {
  return (
    <section className="mt-8 rounded-md border-2 border-ink bg-surface-raised p-5" aria-labelledby="titolo-presto">
      <h2 id="titolo-presto" className="text-[24px] font-extrabold leading-[30px]">
        Il profilo completo sarà disponibile a <span className="evidenzia">breve</span>
      </h2>
      <p className="mt-2 text-[17px] leading-[26px]">
        Oggi non si può ancora acquistare e non ti chiediamo nessun pagamento. Quando sarà disponibile costerà {blocco.prezzo}, una volta sola.
      </p>
      <p className="mt-2 text-[17px] leading-[26px]">
        Le tue risposte sono salvate: non devi rifare il questionario.{" "}
        {blocco.posta ? "Per tornare qui usa il link nell'email che hai ricevuto." : "Per tornare qui conserva il link di questa pagina."}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <a href="/carriere" className="rounded-pill border-2 border-ink bg-highlight px-5 py-3 text-[16px] font-extrabold">
          Esplora le carriere, gratis
        </a>
        <a href="/profilo/esempio" className="text-[15px] font-bold underline">
          Guarda un profilo di esempio
        </a>
      </div>
      <p className="mt-4 text-[15px] leading-[22px] text-ink-muted">{AVVERTENZA_QUESTIONARIO}</p>
    </section>
  );
}

export function ProfiloBloccato({ blocco, lavori }: { blocco: Blocco; lavori: number }) {
  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il tuo profilo di orientamento</p>
      <h1 className="text-[32px] font-extrabold leading-[38px] md:text-[44px] md:leading-[50px]">
        {blocco.pagamentiAttivi ? <>Il tuo profilo è <span className="evidenzia">pronto</span></> : "Le tue risposte sono salvate"}
      </h1>
      <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
        Abbiamo confrontato le tue risposte con i {lavori} lavori del catalogo. Il risultato è salvato e resta tuo: lo riapri quando vuoi da
        questo link.
      </p>

      <div className="mt-8">
        <Anteprima />
        <p className="mt-3 text-[15px] text-ink-muted">
          Com&apos;è fatto un profilo completo?{" "}
          <a href="/profilo/esempio" className="font-bold text-ink underline">
            Guarda l&apos;esempio di Luca
          </a>
          , una persona inventata.
        </p>
      </div>

      <section className="mt-8" aria-labelledby="titolo-dentro">
        <h2 id="titolo-dentro" className="text-[24px] font-extrabold">
          Cosa contiene
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {DENTRO.map((x) => (
            <li key={x.titolo} className="rounded-md border-2 border-line bg-surface-raised p-4">
              <p className="flex items-center gap-2 text-[17px] font-extrabold leading-[23px]">
                <Lucchetto /> {x.titolo}
              </p>
              <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">{x.testo}</p>
            </li>
          ))}
        </ul>
      </section>

      {blocco.pagamentiAttivi ? <Sblocca blocco={blocco} /> : <PrestoDisponibile blocco={blocco} />}

      {blocco.pagamentiAttivi && <ul className="mt-6 grid gap-2 text-[15px] font-bold text-ink-muted sm:grid-cols-3">
        <li>Una volta sola, niente abbonamenti</li>
        <li>Pagamento con Stripe</li>
        <li>Il link al profilo resta tuo</li>
      </ul>}
    </div>
  );
}
