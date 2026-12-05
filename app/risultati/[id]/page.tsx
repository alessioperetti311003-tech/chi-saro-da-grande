import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { RisultatoSalvato } from "@/components/percorso/risultato-salvato";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";
import { supabaseSessione } from "@/lib/supabase/server";
import type { Risposte } from "@/lib/percorso";

export const metadata: Metadata = { title: "Il tuo profilo — Chi Sarò Da Grande" };
export const dynamic = "force-dynamic";

export default async function PaginaRisultato({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseSessione();
  if (!sb) redirect("/percorso");
  const { data: u } = await sb.auth.getUser();
  if (!u.user) redirect(`/accedi?prossima=${encodeURIComponent(`/risultati/${id}`)}`);
  const { data } = await sb.from("risultati").select("risposte, versione, sintesi, creato").eq("id", id).maybeSingle();
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-8">
        {!data ? (
          <p className="mx-auto max-w-2xl text-[18px]">Questo risultato non c&apos;è, oppure è di un altro account.</p>
        ) : data.versione === DOMANDE.versione ? (
          <RisultatoSalvato domande={DOMANDE} risposte={data.risposte as Risposte} carriere={carrierePercorso()} primiPassi={primiPassi()} aree={areeVista()} />
        ) : (
          <div className="mx-auto max-w-2xl">
            <h1 className="text-[28px] font-extrabold">Il tuo profilo del {new Date(data.creato).toLocaleDateString("it-IT")}</h1>
            <p className="mt-2 text-[17px] text-ink-muted">È stato fatto con una versione precedente del percorso. Le carriere più vicine erano:</p>
            <ol className="mt-4 list-decimal space-y-1 pl-6 text-[18px] font-bold">
              {(data.sintesi as { carriere: { slug: string; nome: string }[] }).carriere.map((c) => (
                <li key={c.slug}>
                  <a href={`/carriere/${c.slug}`} className="underline">
                    {c.nome}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        )}
      </main>
      <PieDiPagina />
    </>
  );
}
