"use client";

import { useState } from "react";
import { dimenticaProfilo } from "@/lib/dispositivo";

export function ModuloAccesso({ prossima }: { prossima: string }) {
  const [email, setEmail] = useState("");
  const [stato, setStato] = useState<"" | "invio" | "inviata" | string>("");
  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    setStato("invio");
    const r = await fetch("/api/accedi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, prossima }) });
    const x = await r.json().catch(() => ({}));
    setStato(r.ok ? "inviata" : (x.errore ?? "Non sono riuscito a mandare il link. Riprova tra un attimo."));
  };
  if (stato === "inviata")
    return <p className="mt-6 text-[18px] font-bold" aria-live="polite">Fatto. Controlla la posta (anche lo spam) e apri il link entro un&apos;ora.</p>;
  return (
    <form onSubmit={invia} className="mt-6">
      <label htmlFor="email-accesso" className="block text-[16px] font-bold">
        La tua email
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id="email-accesso"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-w-0 flex-[1_1_220px] rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none"
        />
        <button type="submit" disabled={stato === "invio"} className="rounded-pill border-2 border-ink bg-highlight px-5 py-3 text-[16px] font-extrabold disabled:opacity-60">
          {stato === "invio" ? "Invio…" : "Mandami il link"}
        </button>
      </div>
      {stato && stato !== "invio" && <p className="mt-2 text-[15px] text-ink-muted">{stato}</p>}
    </form>
  );
}

export function Esci() {
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/api/account", { method: "POST" }).catch(() => null);
        window.location.href = "/";
      }}
      className="rounded-pill border-2 border-line bg-surface-raised px-5 py-2.5 text-[15px] font-extrabold hover:border-ink"
    >
      Esci
    </button>
  );
}

// Un pulsante che chiede conferma e poi cancella: un profilo (id) oppure tutto.
function Cancella({ corpo, testo, conferma, dopo }: { corpo: { id: string } | { tutto: true }; testo: string; conferma: string; dopo: () => void }) {
  const [stato, setStato] = useState<"" | "chiede" | "invio" | string>("");
  const cancella = async () => {
    setStato("invio");
    const r = await fetch("/api/account", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) }).catch(() => null);
    if (r?.ok) return dopo();
    const x = await r?.json().catch(() => null);
    setStato(x?.errore ?? "Cancellazione non riuscita. Riprova tra un attimo.");
  };
  if (stato === "chiede" || stato === "invio")
    return (
      <span className="flex flex-wrap gap-2 text-[14px]">
        <button type="button" className="font-bold underline" disabled={stato === "invio"} onClick={cancella}>
          {stato === "invio" ? "Cancello…" : conferma}
        </button>
        <button type="button" className="underline" onClick={() => setStato("")}>
          No
        </button>
      </span>
    );
  return (
    <span className="text-[14px] text-ink-muted">
      <button type="button" className="underline" onClick={() => setStato("chiede")}>
        {testo}
      </button>
      {stato && <span role="alert"> {stato}</span>}
    </span>
  );
}

export function CancellaRisultato({ id }: { id: string }) {
  return (
    <Cancella
      corpo={{ id }}
      testo="Cancella"
      conferma="Sì, cancella per sempre"
      dopo={() => {
        dimenticaProfilo(id);
        window.location.reload();
      }}
    />
  );
}

export function CancellaTutto({ profili }: { profili: string[] }) {
  return (
    <Cancella
      corpo={{ tutto: true }}
      testo="Cancella account e profili"
      conferma="Sì, cancella tutto per sempre"
      dopo={() => {
        profili.forEach(dimenticaProfilo);
        window.location.href = "/";
      }}
    />
  );
}
