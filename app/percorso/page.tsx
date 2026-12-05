import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Pulsante } from "@/components/ui";
import { ANTEPRIMA } from "@/lib/percorso-config";

export const metadata: Metadata = {
  title: "Il percorso di orientamento — Chi Sarò Da Grande",
  description: "Venti minuti per capire cosa ti piace, cosa conta per te e quali carriere ti somigliano.",
};

const PARTI = [
  {
    titolo: "Cosa ti piace fare",
    testo: "48 attività. Per ognuna dici quanto ti piacerebbe farla. Non conta se la sai già fare.",
    minuti: "circa 10 minuti",
  },
  {
    titolo: "Cosa conta per te",
    testo: "16 scelte tra due cose che contano nel lavoro, come stabilità o autonomia. Scegli d'istinto.",
    minuti: "circa 5 minuti",
  },
  {
    titolo: "Le materie",
    testo: "14 materie: ti piacciono? Ti riescono? Se una non l'hai ancora studiata, lo dici e basta.",
    minuti: "circa 4 minuti",
  },
];

export default function PaginaPercorso() {
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-3xl">
          <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il percorso</p>
          <h1 className="text-[36px] font-extrabold leading-[42px] md:text-[48px] md:leading-[54px]">
            Venti minuti per <span className="evidenzia">conoscerti</span> meglio
          </h1>
          <p className="mt-4 text-[18px] leading-[28px] text-ink-muted">
            È un percorso di consapevolezza: ti aiuta a vedere cosa ti piace, cosa conta per te e quali carriere ti
            somigliano. Non decide al posto tuo. Alla fine trovi il tuo profilo e, per ogni carriera vicina, da dove
            partire adesso.
          </p>

          <ol className="mt-8 space-y-4">
            {PARTI.map((p, i) => (
              <li key={p.titolo} className="flex gap-4 rounded-md border-2 border-line bg-surface-raised p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill border-2 border-ink text-[17px] font-extrabold">
                  {i + 1}
                </span>
                <div>
                  <h2 className="text-[20px] font-extrabold leading-[26px]">{p.titolo}</h2>
                  <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">{p.testo}</p>
                  <p className="mt-1 text-[14px] font-bold text-ink-muted">{p.minuti}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 rounded-md border-2 border-line bg-surface-raised p-5">
            <h2 className="text-[20px] font-extrabold">Cosa ricevi</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[16px] leading-[24px] text-ink-muted">
              <li>Il tuo profilo sulle sei aree di interesse.</li>
              <li>I valori che contano di più per te nel lavoro.</li>
              <li>Le carriere più vicine, con il perché e il primo passo da dove sei.</li>
            </ul>
          </div>

          {ANTEPRIMA && (
            <p className="mt-6 rounded-md border-2 border-dashed border-ink-muted p-4 text-[15px] leading-[22px] text-ink-muted">
              Anteprima di lavoro: niente pagamento e niente account. Le risposte restano solo in questa scheda del
              browser e si cancellano quando la chiudi.
            </p>
          )}

          <div className="mt-8">
            <Pulsante href="/percorso/inizia">Inizia il percorso</Pulsante>
          </div>
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
