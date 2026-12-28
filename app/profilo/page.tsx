// «Il mio profilo»: i profili salvati su questo dispositivo. Il sito non ha account e non riceve i profili.
import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { ProfiliDispositivo } from "@/components/profilo";
import { Icona } from "@/components/home";
import { DOMANDE } from "@/lib/percorso-dati";
import { DOMANDE_PRIMA } from "@/lib/sito";

export const metadata: Metadata = {
  title: "Il mio profilo — Chi Sarò Da Grande",
  robots: { index: false, follow: false },
};

const SCORCIATOIE = [
  {
    href: "/questionario",
    nome: "Rifai il questionario",
    testo: "Le risposte cambiano con te: puoi rifarlo quando vuoi.",
    icona: "cursori",
  },
  {
    href: "/carriere",
    nome: "Esplora le carriere",
    testo: "Tutti i lavori, con il percorso per arrivarci.",
    icona: "segnaposto",
  },
  {
    href: "/contribuisci",
    nome: "Contribuisci",
    testo: "Hai visto un dato da correggere? Segnalalo.",
    icona: "persone",
  },
];

export default function PaginaMioProfilo() {
  const fasce = Object.fromEntries(Object.entries(DOMANDE.fasce).map(([k, f]) => [k, f.nome]));
  return (
    <>
      <Intestazione />
      <main>
        <section className="px-6 pt-10">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-[34px] font-extrabold leading-[40px] md:text-[44px] md:leading-[50px]">
              Il mio <span className="evidenzia">profilo</span>
            </h1>
            <p className="mt-3 max-w-2xl text-[18px] leading-[28px]">Qui ritrovi i profili che hai fatto con questo browser, con il report e il PDF.</p>
          </div>
        </section>

        <div className="px-6 pb-16 pt-8">
          <div className="mx-auto max-w-3xl space-y-10">
            <ProfiliDispositivo
              versione={DOMANDE.versione}
              fasce={fasce}
              vuoto={
                <section className="rounded-md border-2 border-ink bg-surface-raised p-6">
                  <h2 className="text-[22px] font-extrabold">Non hai ancora un profilo qui</h2>
                  <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">
                    Il profilo nasce dal questionario: {DOMANDE_PRIMA} domande, gratis e senza registrarsi. Se l&apos;hai fatto su un altro dispositivo, aprilo
                    dal link personale che hai copiato lì.
                  </p>
                  <a href="/questionario" className="mt-4 inline-block rounded-pill border-2 border-ink bg-highlight px-5 py-2.5 text-[16px] font-extrabold">
                    Inizia il questionario
                  </a>
                </section>
              }
            />

            <section aria-label="Scorciatoie">
              <ul className="grid gap-3 sm:grid-cols-3">
                {SCORCIATOIE.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} className="flex h-full flex-col gap-2 rounded-md border-2 border-line bg-surface-raised p-4 hover:border-ink">
                      <Icona nome={s.icona} className="h-8 w-8" />
                      <span className="text-[17px] font-extrabold">{s.nome}</span>
                      <span className="text-[14px] leading-[20px] text-ink-muted">{s.testo}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <p className="text-[14px] leading-[21px] text-ink-muted">
              I profili stanno solo in questo browser: noi non li riceviamo e non possiamo recuperarli. Il browser può cancellarli, per esempio se svuoti i dati
              di navigazione o se non torni per un po&apos;: per tenerli, scarica il PDF o copia il link personale. Chi usa lo stesso dispositivo li può vedere;
              se non è il tuo, cancellali.
            </p>
          </div>
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
