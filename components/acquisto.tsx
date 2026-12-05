"use client";

import { useState } from "react";
import { stileScelta } from "@/components/percorso/domande";

type FasciaVista = { id: string; nome: string; descrizione: string; pagaGenitore: boolean };

export function ModuloAcquisto({ fasce, prezzo }: { fasce: FasciaVista[]; prezzo: string }) {
  const [fascia, setFascia] = useState<string>("");
  const [perAltri, setPerAltri] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [maggiorenne, setMaggiorenne] = useState(false);
  const [condizioni, setCondizioni] = useState(false);
  const [recesso, setRecesso] = useState(false);
  const [stato, setStato] = useState<"" | "invio" | string>("");
  const f = fasce.find((x) => x.id === fascia);
  const pronto = !!fascia && perAltri != null && maggiorenne && condizioni && recesso && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const paga = async (e: React.FormEvent) => {
    e.preventDefault();
    setStato("invio");
    const r = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fascia, perAltri, email, maggiorenne, condizioni, recesso }),
    });
    const x = await r.json().catch(() => ({}));
    if (r.ok && x.url) window.location.href = x.url;
    else setStato(x.errore ?? "Il pagamento non è partito. Riprova tra un attimo.");
  };

  return (
    <form onSubmit={paga} className="mt-8 space-y-6">
      <fieldset>
        <legend className="text-[19px] font-extrabold">Dove si trova chi farà il percorso?</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {fasce.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={fascia === x.id}
              onClick={() => {
                setFascia(x.id);
                if (!x.pagaGenitore) setPerAltri(false);
                else setPerAltri(null);
              }}
              className={`rounded-md border-2 p-4 text-left ${stileScelta(fascia === x.id)}`}
            >
              <span className="block text-[17px] font-extrabold">{x.nome}</span>
              <span className={`mt-0.5 block text-[15px] ${fascia === x.id ? "" : "text-ink-muted"}`}>{x.descrizione}</span>
            </button>
          ))}
        </div>
      </fieldset>

      {f?.pagaGenitore && (
        <fieldset className="rounded-md border-2 border-dashed border-ink-muted p-4">
          <legend className="px-1 text-[17px] font-extrabold">Acquisto riservato ai maggiorenni</legend>
          <p className="text-[15px] leading-[22px] text-ink-muted">
            Se hai meno di 18 anni, chiama un genitore o un tutore: compra lui o lei e ti manda il link. Se sei tu il genitore:
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button type="button" aria-pressed={perAltri === true} onClick={() => setPerAltri(true)} className={`rounded-md border-2 px-4 py-3 text-left text-[16px] font-bold ${stileScelta(perAltri === true)}`}>
              Lo compro per mio figlio o mia figlia
            </button>
            <button type="button" aria-pressed={perAltri === false} onClick={() => setPerAltri(false)} className={`rounded-md border-2 px-4 py-3 text-left text-[16px] font-bold ${stileScelta(perAltri === false)}`}>
              Sono maggiorenne e lo faccio io
            </button>
          </div>
        </fieldset>
      )}

      <div>
        <label htmlFor="email-acquisto" className="block text-[17px] font-extrabold">
          Email di chi paga
        </label>
        <p className="mt-1 text-[15px] text-ink-muted">Qui arrivano la ricevuta e il link personale.</p>
        <input
          id="email-acquisto"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-2 w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none"
        />
      </div>

      <div className="space-y-3 text-[15px] leading-[22px]">
        <label className="flex gap-3">
          <input type="checkbox" checked={maggiorenne} onChange={(e) => setMaggiorenne(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
          <span>Confermo di avere almeno 18 anni.</span>
        </label>
        <label className="flex gap-3">
          <input type="checkbox" checked={condizioni} onChange={(e) => setCondizioni(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
          <span>
            Ho letto le <a href="/termini" className="font-bold underline">condizioni di vendita</a> e l&apos;
            <a href="/privacy" className="font-bold underline">informativa privacy</a>.
          </span>
        </label>
        <label className="flex gap-3">
          <input type="checkbox" checked={recesso} onChange={(e) => setRecesso(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
          <span>
            Voglio poter iniziare subito. So che, una volta iniziato il percorso, perdo il diritto di recesso di 14 giorni (art. 59, lettera o,
            del Codice del consumo). Finché il percorso non è iniziato, posso recedere.
          </span>
        </label>
      </div>

      <button type="submit" disabled={!pronto || stato === "invio"} className="rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold disabled:border-line disabled:bg-line disabled:text-ink-muted">
        {stato === "invio" ? "Ti porto al pagamento…" : `Paga ${prezzo}`}
      </button>
      {stato && stato !== "invio" && <p className="text-[15px] text-ink-muted">{stato}</p>}
      <p className="text-[13px] leading-[19px] text-ink-muted">Il pagamento avviene su Stripe: i dati della carta non passano da questo sito.</p>
    </form>
  );
}

export function CopiaLink({ link }: { link: string }) {
  const [copiato, setCopiato] = useState(false);
  return (
    <div className="mt-4">
      <p className="break-all rounded-md border-2 border-ink bg-surface-raised p-4 text-[16px] font-bold">{link}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(link);
            setCopiato(true);
          }}
          className="rounded-pill border-2 border-ink bg-highlight px-5 py-2.5 text-[16px] font-extrabold"
        >
          {copiato ? "Copiato" : "Copia il link"}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`Ecco il tuo percorso Chi Sarò Da Grande: ${link}`)}`}
          className="rounded-pill border-2 border-line bg-surface-raised px-5 py-2.5 text-[16px] font-extrabold hover:border-ink"
        >
          Mandalo su WhatsApp
        </a>
        <a href={link} className="rounded-pill border-2 border-line bg-surface-raised px-5 py-2.5 text-[16px] font-extrabold hover:border-ink">
          Apri il percorso
        </a>
      </div>
    </div>
  );
}
