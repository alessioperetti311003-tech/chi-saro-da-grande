// I link per andare oltre la scheda.
import type { Approfondimento } from "@/lib/carriere";

const TIPO: Record<Approfondimento["tipo"], string> = {
  canale: "Canale YouTube",
  video: "Video",
  podcast: "Podcast",
  sito: "Sito",
};

// Solo link: aprono la piattaforma dell'autore, nessun contenuto esterno viene caricato nella pagina.
export function ElencoApprofondimenti({ voci }: { voci: Approfondimento[] }) {
  if (voci.length === 0) {
    return (
      <p className="text-[17px] leading-[26px] text-ink-muted">
        Qui mettiamo solo canali, siti e video noti o ufficiali. Per questo lavoro non ne abbiamo trovati.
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
        Nessun link è sponsorizzato. Contenuti e opinioni sono degli autori, su siti con regole proprie.
      </p>
    </>
  );
}
