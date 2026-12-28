import type { Metadata } from "next";
import { Intestazione } from "@/components/cornice";
import { Percorso } from "@/components/percorso/percorso";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";
import { DOMANDE_PRIMA } from "@/lib/sito";

export const metadata: Metadata = {
  title: "Questionario di orientamento gratis: quale lavoro fa per te — Chi Sarò Da Grande",
  description: `${DOMANDE_PRIMA} domande gratis su cosa ti piace fare, come vuoi lavorare e dove sei oggi. Alla fine vedi i lavori più vicini a te, con il perché. Senza registrarsi.`,
  alternates: { canonical: "/questionario" },
};

export default function PaginaQuestionario() {
  return (
    <>
      <Intestazione />
      <Percorso domande={DOMANDE} carriere={carrierePercorso()} primiPassi={primiPassi()} aree={areeVista()} />
    </>
  );
}
