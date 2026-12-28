"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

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
          className="min-w-0 flex-1 rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none"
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
        await supabaseBrowser()?.auth.signOut();
        window.location.href = "/";
      }}
      className="rounded-pill border-2 border-line bg-surface-raised px-5 py-2.5 text-[15px] font-extrabold hover:border-ink"
    >
      Esci
    </button>
  );
}

export function CancellaRisultato({ id }: { id: string }) {
  const [conferma, setConferma] = useState(false);
  return conferma ? (
    <span className="flex gap-2 text-[14px]">
      <button
        type="button"
        className="font-bold underline"
        onClick={async () => {
          await supabaseBrowser()?.from("risultati").delete().eq("id", id);
          window.location.reload();
        }}
      >
        Sì, cancella per sempre
      </button>
      <button type="button" className="underline" onClick={() => setConferma(false)}>
        No
      </button>
    </span>
  ) : (
    <button type="button" className="text-[14px] text-ink-muted underline" onClick={() => setConferma(true)}>
      Cancella
    </button>
  );
}
