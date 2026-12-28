// Pezzi della nuova offerta, usati in home e in /consulenza: le tre fasi della consulenza, chi la tiene, gratis e compreso.
import { Illustrazione, type NomeIllustrazione } from "@/components/ui";
import { DURATA } from "@/lib/consulenze";
import { DOMANDE_PREPARAZIONE } from "@/lib/offerta";
import { profiloInAnteprima } from "@/lib/servizi";
import { SITO } from "@/lib/sito";

const fasi = () => [
  { quando: "Prima", titolo: "Ti prepari", testo: `Prenoti e paghi, poi rispondi alle altre ${DOMANDE_PREPARAZIONE} domande quando vuoi: la videochiamata parte da lì.` },
  { quando: "Durante", titolo: `${DURATA} minuti a tu per tu`, testo: `In videochiamata su Google Meet, con il profilo ${profiloInAnteprima() ? "completo " : ""}davanti: i lavori più vicini, i dubbi, le alternative, le scelte da fare adesso.` },
  { quando: "Dopo", titolo: "I prossimi passi", testo: "Hai un'idea più chiara di quali scuole, corsi o esperienze valutare e con chi parlare per capire di più. Il profilo e il PDF restano tuoi." },
];

export function FasiConsulenza() {
  return (
    <ol className="relative grid gap-8 md:grid-cols-3 md:gap-6">
      <span aria-hidden className="absolute bottom-3 left-[11px] top-3 border-l-[3px] border-dashed border-ink md:hidden" />
      <span aria-hidden className="absolute left-3 right-3 top-[11px] hidden border-t-[3px] border-dashed border-ink md:block" />
      {fasi().map((f, i) => (
        <li key={f.quando} className="relative pl-10 md:pl-0 md:pt-10">
          <span aria-hidden className={`absolute left-0 top-0 h-6 w-6 rounded-pill border-[3px] border-ink ${i === 1 ? "bg-highlight" : "bg-surface-raised"}`} />
          <p className="text-[15px] font-bold text-ink-muted">{f.quando}</p>
          <h3 className="mt-1 text-[21px] font-extrabold leading-[27px]">{f.titolo}</h3>
          <p className="mt-2 text-[16px] leading-[25px] text-ink-muted">{f.testo}</p>
        </li>
      ))}
    </ol>
  );
}

// Solo fatti certi: la presentazione vera (studi, esperienze, foto) la scrive Alessio.
export function ChiTiAscolta({ illustrazione = "idea" }: { illustrazione?: NomeIllustrazione }) {
  return (
    <div className="flex flex-col gap-5 rounded-md border-2 border-ink bg-surface-raised p-6 sm:flex-row sm:items-center md:p-8">
      <Illustrazione nome={illustrazione} className="h-28 w-auto shrink-0 self-start sm:self-center" />
      <div>
        <h3 className="text-[24px] font-extrabold leading-[30px]">Parli con {SITO.titolare}</h3>
        <p className="mt-2 text-[17px] leading-[26px]">
          Ha ideato Chi Sarò Da Grande e tiene ogni consulenza di persona, da {SITO.citta}. Non è uno psicologo: ti dà informazioni su lavori, scuole e
          corsi e ragiona con te sui prossimi passi. Le scelte restano tue.
        </p>
      </div>
    </div>
  );
}

const VOCI: [string, boolean][] = [
  ["Il lavoro più vicino a te, con il perché", true],
  ["I tuoi interessi più forti", true],
  ["Tutti i lavori in ordine, con il primo passo da fare", false],
  ["Il report del questionario, parte per parte", false],
  ["Il PDF da tenere", false],
  [`${DURATA} minuti in videochiamata`, false],
];

function Segno({ si }: { si: boolean }) {
  return (
    <>
      <svg viewBox="0 0 24 24" className={`mx-auto h-6 w-6 ${si ? "" : "text-ink-muted"}`} fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={si ? "M4 12.5 L9.5 18 L20 6.5" : "M7 12 H17"} />
      </svg>
      <span className="sr-only">{si ? "Sì" : "No"}</span>
    </>
  );
}

export function GratisECompreso({ prezzo }: { prezzo: string }) {
  const tutto = !profiloInAnteprima();
  return (
    <table className="w-full table-fixed border-separate border-spacing-0 overflow-hidden rounded-md border-2 border-ink bg-surface-raised text-[16px] leading-[23px]">
      <thead>
        <tr className="align-bottom">
          <th scope="col" className="w-1/2 p-3 text-left sm:p-5"><span className="sr-only">Cosa ricevi</span></th>
          <th scope="col" className="px-1 py-4 text-center">
            <span className="block text-[13px] font-bold text-ink-muted sm:text-[15px]">Domande</span>
            <span className="block text-[19px] font-extrabold sm:text-[24px]">Gratis</span>
          </th>
          <th scope="col" className="bg-highlight px-1 py-4 text-center">
            <span className="block text-[13px] font-bold sm:text-[15px]">Consulenza</span>
            <span className="block text-[19px] font-extrabold sm:text-[24px]">{prezzo}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {VOCI.map(([nome, gratis], i) => (
          <tr key={nome}>
            <th scope="row" className="border-t-2 border-line p-3 text-left font-bold sm:px-5">{nome}</th>
            <td className="border-t-2 border-line p-2"><Segno si={gratis || (tutto && i < VOCI.length - 1)} /></td>
            <td className="border-t-2 border-line bg-highlight-soft p-2"><Segno si /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
