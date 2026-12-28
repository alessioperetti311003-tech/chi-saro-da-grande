import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { ModuloProposta } from "@/components/modulo-proposta";
import { Omino } from "@/components/ui";
import { CARRIERE } from "@/lib/carriere";
import { TIPI_PROPOSTA, type TipoProposta } from "@/lib/proposte";

export const metadata: Metadata = {
  title: "Contribuisci — Chi Sarò Da Grande",
  alternates: { canonical: "/contribuisci" },
  description: "Proponi una correzione, un canale da seguire o la tua esperienza di lavoro per le schede delle carriere: la controlliamo e, se è corretta, la pubblichiamo.",
};

type Props = { searchParams: Promise<{ scheda?: string; tipo?: string }> };

const PASSI = [
  { titolo: "Scrivi la proposta", testo: "Scegli la scheda e cosa vuoi fare: aggiungere, correggere o togliere una parte. Non serve un account e non ti chiediamo l'email." },
  { titolo: "La controlliamo", testo: "Una persona del team legge ogni proposta. Requisiti, date e numeri li pubblichiamo solo se c'è una fonte ufficiale che li conferma." },
  { titolo: "La pubblichiamo", testo: "Se è corretta e utile, entra nella scheda, a volte riscritta per restare chiara. Se vuoi, il tuo nome compare tra chi ha contribuito." },
];

const SI = [
  "Canali, podcast e siti noti o ufficiali che spiegano bene un mestiere: creator seguiti, enti, Ordini, università, testate di settore",
  "Correzioni con la fonte ufficiale: un bando, un decreto, il sito di un Ordine o di un'università",
  "La tua esperienza: com'è davvero la giornata, cosa avresti voluto sapere prima",
  "Le carriere che mancano",
];

const NO = [
  "Pubblicità nascosta: se proponi il tuo canale o un tuo corso, dillo nel testo e lo valutiamo come gli altri",
  "Requisiti, date e numeri senza una fonte ufficiale",
  "Contenuti non adatti a ragazzi, offese, dati personali",
];

export default async function PaginaContribuisci({ searchParams }: Props) {
  const q = await searchParams;
  const carriere = [...CARRIERE].sort((a, b) => a.nome.localeCompare(b.nome, "it")).map(({ slug, nome }) => ({ slug, nome }));
  const schedaIniziale = CARRIERE.some((c) => c.slug === q.scheda) ? q.scheda! : "";
  const tipoIniziale = (TIPI_PROPOSTA.find((t) => t.id === q.tipo)?.id ?? "correzione") as TipoProposta;
  const nomeScheda = CARRIERE.find((c) => c.slug === schedaIniziale)?.nome;

  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-3xl">
          <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Contribuisci</p>
          <h1 className="text-[36px] font-extrabold leading-[42px] md:text-[48px] md:leading-[54px]">
            Aiutaci a migliorare le <span className="evidenzia">schede</span>
          </h1>
          <p className="mt-4 text-[18px] leading-[28px] text-ink-muted">
            Ogni carriera del catalogo ha una scheda: cosa si fa, come ci si arriva, cosa conta da dove parti. Le informazioni ufficiali le
            prendiamo da ministeri, università e Ordini professionali. Quello che manca spesso è com&apos;è il lavoro visto da dentro: se lo fai
            già o lo stai studiando, puoi proporre una modifica da questa pagina.
          </p>

          <ol className="mt-8 grid gap-3 sm:grid-cols-3">
            {PASSI.map((p, i) => (
              <li key={p.titolo} className="rounded-md border-2 border-line bg-surface-raised p-4">
                <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Passo {i + 1}</p>
                <h2 className="mt-1 text-[20px] font-extrabold leading-[26px]">{p.titolo}</h2>
                <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">{p.testo}</p>
              </li>
            ))}
          </ol>
          <div className="sentiero mt-6" aria-hidden="true" />

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="text-[20px] font-extrabold">Cosa cerchiamo</h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[16px] leading-[24px]">
                {SI.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-[20px] font-extrabold">Cosa non pubblichiamo</h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[16px] leading-[24px]">
                {NO.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          <section id="modulo" className="mt-10 scroll-mt-24">
            <div className="mb-4 flex items-end gap-4">
              <Omino nome="omino-contribuisce" alt="" className="h-24 w-auto shrink-0" />
              <div>
                <h2 className="text-[26px] font-extrabold leading-[32px]">La tua proposta</h2>
                {nomeScheda && <p className="text-[16px] font-semibold text-ink-muted">Per la scheda: {nomeScheda}</p>}
              </div>
            </div>
            <ModuloProposta carriere={carriere} schedaIniziale={schedaIniziale} tipoIniziale={tipoIniziale} />
          </section>

          <section className="mt-10 rounded-md bg-surface-raised p-5 ring-2 ring-line">
            <h2 className="text-[18px] font-extrabold">Come trattiamo la tua proposta</h2>
            <p className="mt-2 text-[15px] leading-[23px] text-ink-muted">
              Salviamo solo quello che scrivi nel modulo, in un archivio privato che vede solo il team. Non chiediamo email, non conserviamo
              l'indirizzo IP insieme alla proposta e non usiamo cookie di tracciamento. Quando una proposta viene pubblicata, il testo può essere riscritto per restare chiaro e coerente
              con il resto della scheda.
            </p>
          </section>
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
