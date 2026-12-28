// L'anteprima gratuita del profilo, quando il profilo completo è compreso nella consulenza (PROFILO_ACCESSO «anteprima»).
// Con «prenotata» la consulenza c'è già: al posto della prenotazione si vedono data e domande da fare.
// Si vedono il primo lavoro e gli interessi più forti. Il testo descrive il contenuto, senza inviti rivolti ai minori a
// comprare o a chiedere ai genitori.
import { DURATA } from "@/lib/consulenze";
import { DOMANDE_PREPARAZIONE } from "@/lib/offerta";
import { AVVERTENZA_CONSULENZA, AVVERTENZA_PROFILO } from "@/lib/avvertenza";

const DENTRO = [
  { titolo: "Tutti i lavori, in ordine", testo: "Per ognuno il perché, quanto ti somiglia parte per parte e il primo passo da fare da dove sei." },
  { titolo: "Il report del questionario", testo: "Cosa è emerso dalle tue risposte, parte per parte, scritto per esteso: da rileggere o da discutere con qualcuno." },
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

type Props = {
  lavori: number;
  primo: { nome: string; slug: string; inBreve: string; perche: string[] };
  interessi: string[];
  consulenza: { href: string; prezzo: string };
  quandoSiApre: string;
  prenotata: { quando: string; continua: string | null } | null;
};

export function AnteprimaProfilo({ lavori, primo, interessi, consulenza, quandoSiApre, prenotata }: Props) {
  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">L&apos;anteprima del tuo profilo</p>
      <h1 className="text-[32px] font-extrabold leading-[38px] md:text-[44px] md:leading-[50px]">
        Il lavoro più <span className="evidenzia">vicino</span> a te
      </h1>
      <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
        Abbiamo confrontato le tue risposte con i {lavori} lavori del catalogo. Questo è il primo. È una fotografia di oggi: con il tempo può
        cambiare, ed è normale.
      </p>

      {prenotata && (
        <section className="mt-8 rounded-md border-2 border-ink bg-surface-raised p-6" aria-labelledby="titolo-prenotata">
          <h2 id="titolo-prenotata" className="text-[24px] font-extrabold leading-[30px]">
            {prenotata.continua ? "Prepara la consulenza" : "Hai finito le domande"}
          </h2>
          <p className="mt-2 text-[17px] font-bold leading-[26px]">La consulenza è {prenotata.quando}, ora italiana.</p>
          <p className="mt-1 text-[16px] leading-[24px]">
            {prenotata.continua && `Ci sono altre ${DOMANDE_PREPARAZIONE} domande: rendono il profilo più preciso e la videochiamata parte da lì. Ti puoi fermare e riprendere quando vuoi. `}
            Il profilo completo si apre {quandoSiApre}, da questo stesso link.
          </p>
          {prenotata.continua && (
            <a href={prenotata.continua} className="mt-4 inline-block rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[16px] font-extrabold">
              Continua le domande
            </a>
          )}
        </section>
      )}

      <section className="mt-8 rounded-md border-2 border-ink bg-surface-raised p-5" aria-labelledby="titolo-primo">
        <h2 id="titolo-primo" className="text-[24px] font-extrabold leading-[30px]">
          {primo.nome}
        </h2>
        <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">{primo.inBreve}</p>
        {primo.perche.length > 0 && (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-[16px] leading-[24px]">
            {primo.perche.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        )}
        <a href={`/carriere/${primo.slug}`} className="mt-4 inline-block text-[16px] font-extrabold underline">
          Apri la scheda del lavoro
        </a>
      </section>

      <section className="mt-8" aria-labelledby="titolo-interessi">
        <h2 id="titolo-interessi" className="text-[24px] font-extrabold">
          I tuoi interessi più forti
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {interessi.map((x) => (
            <li key={x} className="rounded-pill border-2 border-ink bg-surface-raised px-4 py-2 text-[16px] font-bold">
              {x}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="titolo-dentro">
        <h2 id="titolo-dentro" className="text-[24px] font-extrabold">
          Cosa c&apos;è nel profilo completo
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
        <p className="mt-3 text-[15px] text-ink-muted">
          <a href="/profilo/esempio" className="font-bold text-ink underline">
            Guarda il profilo completo di Luca
          </a>
          , una persona inventata.
        </p>
      </section>

      {!prenotata && (
      <section className="mt-8 rounded-md border-2 border-ink bg-surface-raised p-6" aria-labelledby="titolo-consulenza">
        <h2 id="titolo-consulenza" className="text-[24px] font-extrabold leading-[30px]">
          Il profilo completo è compreso nella consulenza
        </h2>
        <p className="mt-2 text-[16px] leading-[24px]">
          {DURATA} minuti in videochiamata su Google Meet, con il tuo profilo davanti: si guardano i lavori più vicini, i dubbi e le scelte da fare
          adesso. Prima rispondi alle altre {DOMANDE_PREPARAZIONE} domande; il profilo completo si apre {quandoSiApre}, da questo
          stesso link.
        </p>
        <p className="mt-2 text-[15px] leading-[22px] text-ink-muted">{AVVERTENZA_CONSULENZA}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <a href={consulenza.href} className="rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[16px] font-extrabold">
            Prenota la consulenza, {consulenza.prezzo}
          </a>
          <span className="text-[14px] text-ink-muted">Facoltativa. La prenota un maggiorenne.</span>
        </div>
      </section>
      )}

      <p className="mt-8 rounded-md border-2 border-line bg-surface-raised p-4 text-[15px] leading-[22px]">{AVVERTENZA_PROFILO}</p>
      {!prenotata && (
        <div className="mt-8">
          <a href="/questionario" className="inline-block rounded-pill border-2 border-line bg-surface-raised px-5 py-3 text-[16px] font-extrabold hover:border-ink">
            Rifai il questionario
          </a>
        </div>
      )}
    </div>
  );
}
