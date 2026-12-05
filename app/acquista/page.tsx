import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { ModuloAcquisto } from "@/components/acquisto";
import { Pulsante } from "@/components/ui";
import { DOMANDE } from "@/lib/percorso-dati";
import { prezzoTesto, stripeAttivo } from "@/lib/servizi";
import { FASCE } from "@/lib/percorso";

export const metadata: Metadata = { title: "Acquista il percorso — Chi Sarò Da Grande" };
export const dynamic = "force-dynamic";

export default async function PaginaAcquista({ searchParams }: { searchParams: Promise<{ annullato?: string }> }) {
  const { annullato } = await searchParams;
  const fasce = FASCE.map((f) => ({ id: f, nome: DOMANDE.fasce[f].nome, descrizione: DOMANDE.fasce[f].descrizione, pagaGenitore: DOMANDE.fasce[f].pagaGenitore }));
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-2xl">
          <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il percorso</p>
          <h1 className="text-[32px] font-extrabold leading-[38px]">
            Cento domande, un profilo, <span className="evidenzia">{prezzoTesto()}</span>
          </h1>
          <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
            Una volta sola, niente abbonamenti. Dopo il pagamento arriva un link personale: si fa il percorso quando si vuole, da qualsiasi
            dispositivo, e il risultato resta salvato nel link insieme al PDF da scaricare.
          </p>
          {annullato && <p className="mt-4 rounded-md border-2 border-dashed border-ink-muted p-4 text-[15px]">Pagamento annullato: non ti è stato addebitato nulla.</p>}
          {stripeAttivo() ? (
            <ModuloAcquisto fasce={fasce} prezzo={prezzoTesto()} />
          ) : (
            <div className="mt-6 rounded-md border-2 border-dashed border-ink-muted p-5">
              <p className="text-[17px] leading-[26px]">
                I pagamenti non sono ancora attivi: in questa fase di prova il percorso è gratuito.
              </p>
              <div className="mt-4">
                <Pulsante href="/percorso/inizia">Inizia il percorso</Pulsante>
              </div>
            </div>
          )}
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
