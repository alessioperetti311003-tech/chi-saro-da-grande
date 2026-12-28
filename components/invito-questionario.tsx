// Inviti al questionario nelle pagine del catalogo e delle schede: dicono cosa si scopre rispondendo
// e cosa è gratis, senza inviti rivolti ai minori a comprare.
import { Illustrazione, Pulsante } from "@/components/ui";
import { DOMANDE_ANTEPRIMA } from "@/lib/offerta";
import { consulenzeAttive, prezzoConsulenzaTesto, profiloInAnteprima } from "@/lib/servizi";

const TOTALE = 305;

function Spunta() {
  return (
    <svg viewBox="0 0 24 24" className="mt-1 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 12.5 L9.5 18 L20 6.5" />
    </svg>
  );
}

// Riga sul prezzo: chi risponde sa subito cosa è gratis e cosa si paga.
export function NotaPrezzo({ esempio = true }: { esempio?: boolean }) {
  return (
    <p className="text-[14px] leading-[21px] text-ink-muted">
      {profiloInAnteprima()
        ? "Rispondere è gratis, come l'anteprima del profilo. Il profilo completo è compreso nella consulenza, facoltativa."
        : "Rispondere e vedere il profilo è gratis."}
      {esempio && (
        <>
          {" "}
          <a href="/profilo/esempio" className="font-bold text-ink underline">
            Guarda un profilo di esempio
          </a>
        </>
      )}
    </p>
  );
}

// In alto nella scheda di ogni carriera.
export function InvitoScheda() {
  const anteprima = profiloInAnteprima();
  return (
    <section data-senza-invito aria-labelledby="titolo-invito" className="mt-8 rounded-md border-2 border-ink bg-surface-raised p-6">
      <div className="flex gap-5">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Prima di scegliere</p>
          <h2 id="titolo-invito" className="mt-1 text-[26px] font-extrabold leading-[32px] md:text-[30px] md:leading-[36px]">
            Questo lavoro <span className="evidenzia">fa per te</span>?
          </h2>
          <p className="mt-2 text-[17px] leading-[26px]">
            La scheda ti dice com&apos;è questo lavoro. Il questionario {anteprima ? "ti dice quale lavoro ti somiglia di più" : "ti dice quanto somiglia a te"}.
          </p>
          <ul className="mt-4 space-y-2 text-[16px] leading-[24px]">
            <li className="flex gap-2">
              <Spunta />
              <span>
                {anteprima ? (
                  <>
                    Scopri <strong>il lavoro più vicino a te</strong> tra i {TOTALE} del catalogo, e perché. Può essere questo o un altro.
                  </>
                ) : (
                  <>
                    Scopri <strong>quali lavori ti somigliano di più</strong> tra i {TOTALE} del catalogo, e perché.
                  </>
                )}
              </span>
            </li>
            <li className="flex gap-2">
              <Spunta />
              <span>
                {anteprima
                  ? "Vedi i tuoi interessi più forti: ti aiutano a leggere le altre schede."
                  : "Trovi i lavori più vicini a te, in ordine: magari uno a cui non avevi mai pensato."}
              </span>
            </li>
            <li className="flex gap-2">
              <Spunta />
              <span>{DOMANDE_ANTEPRIMA} domande su cosa ti piace, cosa conta per te e come vuoi lavorare. Ti puoi fermare e riprendere in qualsiasi momento: le risposte restano salvate.</span>
            </li>
          </ul>
        </div>
        <Illustrazione nome="pensieroso" className="hidden h-36 w-auto shrink-0 self-end sm:block" />
      </div>
      <div className="mt-5 flex flex-col gap-3">
        <div>
          <Pulsante href="/questionario">Scoprilo con il questionario</Pulsante>
        </div>
        <NotaPrezzo />
      </div>
    </section>
  );
}

// In fondo alla scheda, dopo aver letto tutto.
export function InvitoFineScheda() {
  const anteprima = profiloInAnteprima();
  return (
    <section data-senza-invito className="mt-8 rounded-md border-2 border-ink bg-surface-raised p-6">
      <h2 className="text-[22px] font-extrabold leading-[28px]">Hai letto tutto. Ora la domanda vera: fa per te?</h2>
      <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">
        Il questionario confronta i tuoi interessi, quello che conta per te e il modo in cui vuoi lavorare con questo e con gli altri{" "}
        {TOTALE - 1} lavori del catalogo. {anteprima ? "Alla fine vedi il più vicino a te, con il perché." : "Alla fine vedi i più vicini a te, con il perché."}
      </p>
      <div className="mt-4 flex flex-col gap-3">
        <div>
          <Pulsante href="/questionario">Inizia il questionario</Pulsante>
        </div>
        <NotaPrezzo />
      </div>
      {consulenzeAttive() && (
        <p className="mt-5 border-t-2 border-line pt-5 text-[17px] leading-[26px]">
          Preferisci parlarne con qualcuno?{" "}
          <a href="/consulenza" className="font-extrabold underline">
            Guarda com&apos;è la consulenza
          </a>
          : 45 minuti in videochiamata, {prezzoConsulenzaTesto()}, la prenota un maggiorenne.
        </p>
      )}
    </section>
  );
}

// In alto nel catalogo, prima della ricerca.
export function InvitoCatalogo() {
  return (
    <section
      data-senza-invito
      aria-labelledby="titolo-invito-catalogo"
      className="mt-8 flex flex-col gap-4 rounded-md border-2 border-ink bg-surface-raised p-5 md:flex-row md:items-center md:justify-between"
    >
      <div className="min-w-0">
        <h2 id="titolo-invito-catalogo" className="text-[22px] font-extrabold leading-[28px]">
          {TOTALE} lavori sono tanti. {profiloInAnteprima() ? <>Qual è <span className="evidenzia">il tuo</span>?</> : <>Quali sono <span className="evidenzia">i tuoi</span>?</>}
        </h2>
        <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">
          {profiloInAnteprima()
            ? "Il questionario li confronta con le tue risposte e ti mostra il più vicino a te, con il perché."
            : "Il questionario li mette in ordine per te, dal più vicino ai tuoi interessi e a quello che conta per te."}
        </p>
        <div className="mt-2">
          <NotaPrezzo />
        </div>
      </div>
      <div className="shrink-0">
        <Pulsante href="/questionario">Inizia il questionario</Pulsante>
      </div>
    </section>
  );
}
