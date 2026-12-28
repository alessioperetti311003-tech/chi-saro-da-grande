import type { Metadata } from "next";
import { Intestazione } from "@/components/cornice";
import { Percorso } from "@/components/percorso/percorso";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";
import { accountAttivi, pagamentoObbligatorio, prezzoTesto, venditeAperte, emailAttive } from "@/lib/servizi";
import { supabaseSessione } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Questionario di orientamento: quale lavoro fa per te — Chi Sarò Da Grande",
  description:
    "Cento domande su cosa ti piace fare, come vuoi lavorare e dove sei oggi. Alla fine i lavori più vicini a te, in ordine, con la strada per arrivarci.",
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
        servizi={{ account: accountAttivi(), email: emailAttive(), pagamento: pagamentoObbligatorio(), vendite: venditeAperte(), prezzo: prezzoTesto(), utente: data.user?.email ?? null }}
      />
    </>
  );
}
