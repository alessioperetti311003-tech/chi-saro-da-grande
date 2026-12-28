import type { Metadata } from "next";
import { Intestazione } from "@/components/cornice";
import { Percorso } from "@/components/percorso/percorso";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";

export const metadata: Metadata = {
  title: "Questionario di orientamento gratuito: quale lavoro fa per te — Chi Sarò Da Grande",
  description:
    "Cento domande gratuite su cosa ti piace fare, come vuoi lavorare e dove sei oggi. Alla fine i lavori più vicini a te, in ordine, con la strada per arrivarci.",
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
