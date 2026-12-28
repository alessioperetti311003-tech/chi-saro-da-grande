import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Intestazione } from "@/components/cornice";
import { Percorso, type Continua } from "@/components/percorso/percorso";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";
import { accountAttivi, emailAttive, prezzoConsulenzaTesto, profiloCompleto, profiloInAnteprima } from "@/lib/servizi";
import { caricaProfilo } from "@/lib/profili";
import { consulenzaSenzaProfilo, daPreparare } from "@/lib/consulenze";
import { DOMANDE_ANTEPRIMA } from "@/lib/offerta";
import { supabaseSessione } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Questionario di orientamento: quale lavoro fa per te — Chi Sarò Da Grande",
  description: `${DOMANDE_ANTEPRIMA} domande gratis su cosa ti piace fare, come vuoi lavorare e dove sei oggi. Alla fine vedi il lavoro più vicino a te, con il perché.`,
  alternates: { canonical: "/questionario" },
};
export const dynamic = "force-dynamic";

// Senza parametri: le 20 domande gratis. Con «profilo» e «k»: le altre 80, per chi ha prenotato.
// Con «consulenza»: le 20 domande di chi ha prenotato prima di rispondere.
export default async function PaginaQuestionario({ searchParams }: { searchParams: Promise<{ profilo?: string; k?: string; consulenza?: string }> }) {
  const { profilo: id, k, consulenza } = await searchParams;
  let continua: Continua | undefined;
  if (id) {
    const riga = await caricaProfilo(id, k);
    if (!riga || !daPreparare(riga) || !(riga.prenotata || profiloCompleto(riga))) redirect(`/profilo/${encodeURIComponent(id)}?k=${encodeURIComponent(k ?? "")}`);
    continua = { id: riga.id, chiave: riga.chiave, risposte: riga.risposte };
  }
  // Se la consulenza ha già un profilo, si apre da «Il mio profilo».
  if (!continua && consulenza && !(await consulenzaSenzaProfilo(consulenza))) redirect("/profilo");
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
        continua={continua}
        consulenza={consulenza}
      />
    </>
  );
}
