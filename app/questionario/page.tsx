import type { Metadata } from "next";
import { Intestazione } from "@/components/cornice";
import { Percorso } from "@/components/percorso/percorso";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";
import { accountAttivi, emailAttive, prezzoConsulenzaTesto, profiloInAnteprima } from "@/lib/servizi";
import { supabaseSessione } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Questionario di orientamento: quale lavoro fa per te — Chi Sarò Da Grande",
  description:
    "Cento domande su cosa ti piace fare, come vuoi lavorare e dove sei oggi. Alla fine vedi il lavoro più vicino a te, con il perché e la strada per arrivarci.",
  alternates: { canonical: "/questionario" },
};
export const dynamic = "force-dynamic";

export default async function PaginaQuestionario() {
  const sb = await supabaseSessione();
  const { data } = sb ? await sb.auth.getUser() : { data: { user: null } };
  return (
    <>
      <Intestazione />
      <Percorso
        domande={DOMANDE}
        carriere={carrierePercorso()}
        primiPassi={primiPassi()}
        aree={areeVista()}
        servizi={{ account: accountAttivi(), email: emailAttive(), anteprima: profiloInAnteprima(), prezzoConsulenza: prezzoConsulenzaTesto(), utente: data.user?.email ?? null }}
      />
    </>
  );
}
