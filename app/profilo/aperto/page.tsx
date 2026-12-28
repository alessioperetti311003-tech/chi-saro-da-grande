import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { ProfiloAperto } from "@/components/percorso/profilo-aperto";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";

export const metadata: Metadata = { title: "Il tuo profilo — Chi Sarò Da Grande", robots: { index: false, follow: false } };

export default function PaginaProfiloAperto() {
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-8">
        <ProfiloAperto domande={DOMANDE} carriere={carrierePercorso()} primiPassi={primiPassi()} aree={areeVista()} />
      </main>
      <PieDiPagina />
    </>
  );
}
