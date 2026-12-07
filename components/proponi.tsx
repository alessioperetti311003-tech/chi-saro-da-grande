import { Omino, Pulsante } from "@/components/ui";
import type { Approfondimento } from "@/lib/carriere";

const TIPO: Record<Approfondimento["tipo"], string> = {
  canale: "Canale YouTube",
  video: "Video",
  podcast: "Podcast",
  sito: "Sito",
};

// Solo link: aprono la piattaforma dell'autore, nessun contenuto esterno viene caricato nella pagina.
export function ElencoApprofondimenti({ voci, slug }: { voci: Approfondimento[]; slug: string }) {
  if (voci.length === 0) {
    return (
      <p className="text-[17px] leading-[26px] text-ink-muted">
        Qui mettiamo solo canali, siti e video noti o ufficiali. Per questo lavoro non ne abbiamo ancora trovati all'altezza. Ne conosci uno?{" "}
        <a href={`/contribuisci?scheda=${slug}&tipo=link#modulo`} className="font-bold text-ink underline">Suggeriscilo</a>.
      </p>
    );
  }
  return (
    <>
      <p className="mb-5 text-[17px] leading-[26px] text-ink-muted">
        Solo canali, siti e video noti o ufficiali, per vedere questo lavoro da vicino. Si aprono sulle loro piattaforme.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {voci.map((a) => (
          <li key={a.url}>
            <a
              href={a.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="group flex h-full flex-col rounded-md border-2 border-line bg-surface-raised p-4 hover:border-ink"
            >
              <span className="self-start rounded-pill border-2 border-line px-2.5 py-0.5 text-[12px] font-bold">{TIPO[a.tipo]}</span>
              <span className="mt-2 text-[18px] font-extrabold leading-[24px] group-hover:underline">{a.titolo}</span>
              <span className="mt-1 text-[15px] leading-[22px] text-ink-muted">{a.descrizione}</span>
              {a.nota && <span className="mt-2 text-[13px] font-semibold leading-[19px] text-ink-muted">Da sapere: {a.nota}</span>}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[14px] leading-[21px] text-ink-muted">
        Nessun link è sponsorizzato. Contenuti e opinioni sono degli autori, su siti con regole proprie. Conosci un canale migliore?{" "}
        <a href={`/contribuisci?scheda=${slug}&tipo=link#modulo`} className="font-bold text-ink underline">Suggeriscilo</a>.
      </p>
    </>
  );
}

// Il banner che invita chi conosce il lavoro a migliorare la scheda.
export function BannerProponi({ slug, completa }: { slug: string; completa: boolean }) {
  const titolo = completa ? "Fai questo lavoro, o lo stai studiando?" : "Ti serve questa scheda?";
  const testo = completa
    ? "Hai notato un dato non aggiornato, una piccola imprecisione o qualcosa che manca? Segnalalo: correggi un dato, aggiungi un canale da seguire o racconta com'è davvero la giornata. Ogni proposta viene controllata prima di andare online."
    : "Chiedila: completiamo prima le schede più richieste. E se fai questo lavoro, puoi aiutarci a scriverla con la tua esperienza.";
  return (
    <section aria-labelledby="proponi-titolo" className="mt-8 overflow-hidden rounded-md border-2 border-ink bg-surface-raised">
      <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <Omino nome="omino-contribuisce" alt="" className="h-28 w-auto shrink-0 self-start sm:self-center" />
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Le schede le scriviamo insieme</p>
          <h2 id="proponi-titolo" className="mt-1 text-[24px] font-extrabold leading-[30px]">{titolo}</h2>
          <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">{testo}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {completa ? (
              <>
                <Pulsante href={`/contribuisci?scheda=${slug}&tipo=correzione#modulo`}>Proponi una modifica</Pulsante>
                <Pulsante href={`/contribuisci?scheda=${slug}&tipo=link#modulo`} variante="secondario">Suggerisci un canale</Pulsante>
              </>
            ) : (
              <>
                <Pulsante href={`/contribuisci?scheda=${slug}&tipo=scheda#modulo`}>Chiedi la scheda completa</Pulsante>
                <Pulsante href={`/contribuisci?scheda=${slug}&tipo=aggiunta#modulo`} variante="secondario">Aiutaci a scriverla</Pulsante>
              </>
            )}
          </div>
          <p className="mt-3 text-[13px] font-semibold text-ink-muted">Non serve registrarsi. Bastano due minuti.</p>
        </div>
      </div>
    </section>
  );
}
