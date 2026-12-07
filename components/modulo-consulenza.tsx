"use client";

// Prenotazione della consulenza: giorno, ora, dati di contatto, conferme, poi il pagamento su Stripe.
import { useState } from "react";
import type { Giorno } from "@/lib/consulenze";

const campo = "mt-1 w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none";
const etichetta = "block text-[15px] font-bold";

export function ModuloConsulenza({ giorni, profilo, chiave, prezzo, prova }: { giorni: Giorno[]; profilo: string; chiave: string; prezzo: string; prova: boolean }) {
  const [giorno, setGiorno] = useState(giorni[0]?.data ?? "");
  const [inizio, setInizio] = useState("");
  const [dati, setDati] = useState({ nome: "", cognome: "", email: "", telefono: "", note: "" });
  const [minorenne, setMinorenne] = useState(false);
  const [conferme, setConferme] = useState({ maggiorenne: false, condizioni: false, avvio: false });
  const [stato, setStato] = useState("");
  const scelto = giorni.find((g) => g.data === giorno);
  const pronto = inizio && dati.nome && dati.cognome && dati.email && dati.telefono && conferme.maggiorenne && conferme.condizioni && conferme.avvio;

  if (!giorni.length)
    return (
      <p className="mt-6 rounded-md border-2 border-dashed border-ink-muted p-5 text-[17px]">
        In questo momento non ci sono orari liberi nelle prossime settimane. Riprova tra qualche giorno.
      </p>
    );

  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    setStato("invio");
    const r = await fetch("/api/consulenza", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...dati, ...conferme, minorenne, inizio, profilo, chiave }),
    });
    const x = await r.json().catch(() => ({}));
    if (r.ok && x.url) window.location.href = x.url;
    else setStato(x.errore ?? "La prenotazione non è partita. Riprova tra un attimo.");
  };

  return (
    <form onSubmit={invia} className="mt-6 space-y-8">
      <fieldset>
        <legend className="text-[20px] font-extrabold">1. Scegli il giorno</legend>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
          {giorni.map((g) => (
            <button
              key={g.data}
              type="button"
              onClick={() => {
                setGiorno(g.data);
                setInizio("");
              }}
              aria-pressed={giorno === g.data}
              className={`shrink-0 rounded-md border-2 px-4 py-2 text-left text-[15px] font-bold ${giorno === g.data ? "border-ink bg-highlight" : "border-line bg-surface-raised hover:border-ink"}`}
            >
              {g.etichetta}
            </button>
          ))}
        </div>
        <p className="mt-4 text-[20px] font-extrabold">2. Scegli l&apos;ora</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {scelto?.orari.map((o) => (
            <button
              key={o.iso}
              type="button"
              onClick={() => setInizio(o.iso)}
              aria-pressed={inizio === o.iso}
              className={`rounded-pill border-2 px-5 py-2 text-[16px] font-extrabold ${inizio === o.iso ? "border-ink bg-highlight" : "border-line bg-surface-raised hover:border-ink"}`}
            >
              {o.ora}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[14px] text-ink-muted">Ore italiane. La consulenza dura 45 minuti, su Google Meet.</p>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-[20px] font-extrabold">3. Chi partecipa</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={etichetta}>
            Nome
            <input required autoComplete="given-name" value={dati.nome} onChange={(e) => setDati({ ...dati, nome: e.target.value })} className={campo} />
          </label>
          <label className={etichetta}>
            Cognome
            <input required autoComplete="family-name" value={dati.cognome} onChange={(e) => setDati({ ...dati, cognome: e.target.value })} className={campo} />
          </label>
          <label className={etichetta}>
            Email
            <input required type="email" autoComplete="email" value={dati.email} onChange={(e) => setDati({ ...dati, email: e.target.value })} className={campo} />
          </label>
          <label className={etichetta}>
            Telefono
            <input required type="tel" autoComplete="tel" value={dati.telefono} onChange={(e) => setDati({ ...dati, telefono: e.target.value })} className={campo} />
          </label>
        </div>
        <label className={etichetta}>
          Cosa vorresti chiarire? <span className="font-normal text-ink-muted">(facoltativo)</span>
          <textarea rows={3} maxLength={500} value={dati.note} onChange={(e) => setDati({ ...dati, note: e.target.value })} className={campo} />
        </label>
        <label className="flex gap-3 text-[15px] leading-[22px]">
          <input type="checkbox" checked={minorenne} onChange={(e) => setMinorenne(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
          <span>Alla consulenza partecipa un minorenne. In questo caso un genitore è presente all&apos;inizio della videochiamata.</span>
        </label>
      </fieldset>

      <fieldset className="space-y-3 rounded-md border-2 border-ink bg-surface-raised p-5 text-[15px] leading-[22px]">
        <legend className="px-1 text-[20px] font-extrabold">4. Conferma e paga</legend>
        <label className="flex gap-3">
          <input type="checkbox" checked={conferme.maggiorenne} onChange={(e) => setConferme({ ...conferme, maggiorenne: e.target.checked })} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
          <span>Ho almeno 18 anni e faccio io la prenotazione.</span>
        </label>
        <label className="flex gap-3">
          <input type="checkbox" checked={conferme.condizioni} onChange={(e) => setConferme({ ...conferme, condizioni: e.target.checked })} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
          <span>
            Ho letto le <a href="/termini#consulenza" className="font-bold underline">condizioni della consulenza</a> e l&apos;
            <a href="/privacy" className="font-bold underline">informativa privacy</a>.
          </span>
        </label>
        <label className="flex gap-3">
          <input type="checkbox" checked={conferme.avvio} onChange={(e) => setConferme({ ...conferme, avvio: e.target.checked })} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
          <span>
            Chiedo che la consulenza si svolga nella data scelta anche se cade entro 14 giorni. Fino a 48 ore prima posso annullare con il
            rimborso; una volta svolta, non posso più recedere.
          </span>
        </label>
        <button type="submit" disabled={!pronto || stato === "invio"} className="rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold disabled:border-line disabled:bg-line disabled:text-ink-muted">
          {stato === "invio" ? "Ti porto al pagamento…" : `Prenota e paga, ${prezzo}`}
        </button>
        {stato && stato !== "invio" && <p className="font-bold">{stato}</p>}
        <p className="text-[13px] text-ink-muted">L&apos;orario resta tenuto per 30 minuti mentre paghi su Stripe.</p>
        {prova && <p className="rounded-md border-2 border-dashed border-ink-muted p-3 text-[14px] font-bold">Pagamenti in modalità prova: nessun addebito reale.</p>}
      </fieldset>
    </form>
  );
}
