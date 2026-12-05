import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Pulsante } from "@/components/ui";
import { ANTEPRIMA } from "@/lib/percorso-config";

export const metadata: Metadata = {
  title: "Il percorso di orientamento — Chi Sarò Da Grande",
  description: "Cento domande, circa mezz'ora, per capire cosa ti piace, cosa conta per te e quali carriere ti somigliano.",
};

const PARTI = [
  {
    titolo: "Da dove parti",
    testo: "Medie, superiori, università o lavoro: in base a dove sei cambiano le domande, non la forma del risultato.",
    minuti: "un minuto",
  },
  {
    titolo: "Cosa ti piace fare",
    testo: "69 attività concrete. Per ognuna dici quanto ti piacerebbe farla, anche se non l'hai mai provata.",
    minuti: "circa 15 minuti",
  },
  {
    titolo: "Cosa conta per te",
    testo: "12 scelte tra due cose che contano nel lavoro, come stabilità o autonomia. Scegli d'istinto.",
    minuti: "circa 4 minuti",
  },
  {
    titolo: "Il tuo momento",
    testo: "19 domande su dove sei: le materie se vai a scuola, quello che sai fare se studi all'università o lavori, i tempi che hai.",
    minuti: "circa 8 minuti",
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
            Cento domande per <span className="evidenzia">conoscerti</span> meglio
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
              <li>Le tre carriere più vicine, in ordine, con il perché e il primo passo da dove sei.</li>
              <li>Altre strade vicine, raggruppate per quello che le accomuna.</li>
              <li>I tuoi interessi più forti e le cose che contano per te nel lavoro.</li>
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
