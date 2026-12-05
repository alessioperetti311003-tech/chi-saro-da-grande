import type { Metadata } from "next";
import { Intestazione } from "@/components/cornice";
import { Percorso } from "@/components/percorso/percorso";
import { RisultatoSalvato } from "@/components/percorso/risultato-salvato";
import { Pulsante } from "@/components/ui";
import { acquistoDaCodice } from "@/lib/acquisti";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";
import { accountAttivi, pagamentoObbligatorio, prezzoTesto } from "@/lib/servizi";
import { supabaseAmministratore } from "@/lib/supabase/server";
import type { Risposte } from "@/lib/percorso";

export const metadata: Metadata = { title: "Percorso di orientamento — Chi Sarò Da Grande" };
export const dynamic = "force-dynamic";

export default async function PaginaInizia({ searchParams }: { searchParams: Promise<{ codice?: string; rifai?: string }> }) {
  const { codice, rifai } = await searchParams;
  const acquisto = codice ? await acquistoDaCodice(codice.toUpperCase()) : null;

  if (pagamentoObbligatorio() && !acquisto) {
    return (
      <>
        <Intestazione />
        <main className="px-6 pb-16 pt-10">
          <div className="mx-auto max-w-2xl">
            <h1 className="text-[32px] font-extrabold leading-[38px]">
              Per iniziare serve il tuo <span className="evidenzia">link personale</span>
            </h1>
            <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
              {codice ? "Questo link non è valido: controlla di averlo copiato tutto. " : ""}Il percorso costa {prezzoTesto()}. Dopo
              l&apos;acquisto arriva un link personale, da usare su qualsiasi dispositivo. L&apos;acquisto è riservato ai maggiorenni.
            </p>
            <div className="mt-6">
              <Pulsante href="/acquista">Acquista il percorso</Pulsante>
            </div>
          </div>
        </main>
      </>
    );
  }

  // Con un link personale già usato, si riapre il risultato salvato.
  if (acquisto && !rifai) {
    const db = supabaseAmministratore();
    const { data } = db ? await db.from("risultati").select("risposte, versione").eq("acquisto_id", acquisto.id).maybeSingle() : { data: null };
    if (data && data.versione === DOMANDE.versione) {
      return (
        <>
          <Intestazione />
          <main className="px-6 pb-16 pt-8">
            <RisultatoSalvato
              domande={DOMANDE}
              risposte={data.risposte as Risposte}
              carriere={carrierePercorso()}
              primiPassi={primiPassi()}
              aree={areeVista()}
              rifai={`/percorso/inizia?codice=${acquisto.codice}&rifai=1`}
            />
          </main>
        </>
      );
    }
  }

  return (
    <>
      <Intestazione />
      <Percorso
        domande={DOMANDE}
        carriere={carrierePercorso()}
        primiPassi={primiPassi()}
        aree={areeVista()}
        servizi={{
          account: accountAttivi(),
          pagamento: pagamentoObbligatorio(),
          codice: acquisto?.codice ?? null,
          fasciaCodice: acquisto?.fascia ?? null,
        }}
      />
    </>
  );
}
