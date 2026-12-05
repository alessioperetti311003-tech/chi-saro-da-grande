"use client";

import { useState } from "react";

export function ModuloRecesso() {
  const [email, setEmail] = useState("");
  const [riferimento, setRiferimento] = useState("");
  const [messaggio, setMessaggio] = useState("");
  const [stato, setStato] = useState<"" | "invio" | "ok" | string>("");
  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    setStato("invio");
    const r = await fetch("/api/recesso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, riferimento, messaggio }),
    });
    const x = await r.json().catch(() => ({}));
    setStato(r.ok ? "ok" : (x.errore ?? "Non è andata a buon fine. Scrivici via email."));
  };
  if (stato === "ok")
    return <p className="rounded-md border-2 border-ink bg-surface-raised p-4 text-[17px] font-bold">Richiesta inviata. Ti abbiamo mandato una conferma via email.</p>;
  return (
    <form onSubmit={invia} className="space-y-4 rounded-md border-2 border-line bg-surface-raised p-5">
      <div>
        <label htmlFor="r-email" className="block font-bold">Email usata per l&apos;acquisto</label>
        <input id="r-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none" />
      </div>
      <div>
        <label htmlFor="r-rif" className="block font-bold">Data dell&apos;acquisto o codice del link (facoltativo)</label>
        <input id="r-rif" type="text" value={riferimento} onChange={(e) => setRiferimento(e.target.value)} className="mt-1 w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none" />
      </div>
      <div>
        <label htmlFor="r-msg" className="block font-bold">Vuoi aggiungere qualcosa? (facoltativo)</label>
        <textarea id="r-msg" rows={3} value={messaggio} onChange={(e) => setMessaggio(e.target.value)} className="mt-1 w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none" />
      </div>
      <button type="submit" disabled={stato === "invio"} className="rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold disabled:opacity-60">
        {stato === "invio" ? "Invio…" : "Recedi dal contratto"}
      </button>
      {stato && stato !== "invio" && <p className="text-[15px] text-ink-muted">{stato}</p>}
    </form>
  );
}
