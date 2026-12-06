import type { Metadata } from "next";
import { Intestazione } from "@/components/cornice";
import { Percorso } from "@/components/percorso/percorso";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";
import { accountAttivi, pagamentoObbligatorio, prezzoTesto, emailAttive } from "@/lib/servizi";
import { supabaseSessione } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Il questionario — Chi Sarò Da Grande" };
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
        servizi={{ account: accountAttivi(), email: emailAttive(), pagamento: pagamentoObbligatorio(), prezzo: prezzoTesto(), utente: data.user?.email ?? null }}
      />
    </>
  );
}
