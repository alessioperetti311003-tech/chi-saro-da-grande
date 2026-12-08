"use client";

// Funzione di recesso in due passi (art. 54-bis del Codice del consumo): «Recedere dal contratto qui» apre il modulo,
// «Conferma recesso» invia la dichiarazione. Dopo l'invio arriva una ricevuta via email con data e ora.
import { useState } from "react";

const campo = "mt-1 w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none";

export function ModuloRecesso() {
  const [aperto, setAperto] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [contratto, setContratto] = useState("");
  const [riferimento, setRiferimento] = useState("");
  const [messaggio, setMessaggio] = useState("");
  const [stato, setStato] = useState<"" | "invio" | string>("");
  const [fatto, setFatto] = useState("");

  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    setStato("invio");
    const r = await fetch("/api/recesso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, email, contratto, riferimento, messaggio }),
    }).catch(() => null);
    const x = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) {
      setFatto(x.quando ?? "");
      setStato("");
    } else setStato(x.errore ?? "Non è andata a buon fine. Scrivici via email con oggetto «Recesso».");
  };

  if (fatto)
    return (
      <div className="rounded-md border-2 border-ink bg-surface-raised p-5" role="status">
        <p className="text-[17px] font-extrabold">Dichiarazione di recesso inviata il {fatto}.</p>
        <p className="mt-1 text-[16px] text-ink-muted">Ti abbiamo mandato la ricevuta via email, con il contenuto della dichiarazione, la data e l&apos;ora.</p>
      </div>
    );

  if (!aperto)
    return (
      <button
        type="button"
        onClick={() => setAperto(true)}
        className="rounded-pill border-2 border-ink bg-surface-raised px-6 py-3 text-[17px] font-extrabold"
      >
        Recedere dal contratto qui
      </button>
    );

  return (
    <form onSubmit={invia} className="space-y-4 rounded-md border-2 border-line bg-surface-raised p-5">
      <div>
        <label htmlFor="r-nome" className="block font-bold">Nome e cognome di chi ha acquistato</label>
        <input id="r-nome" type="text" required autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} className={campo} />
      </div>
      <div>
        <label htmlFor="r-email" className="block font-bold">Email usata per l&apos;acquisto (qui arriva la ricevuta)</label>
        <input id="r-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={campo} />
      </div>
      <fieldset>
        <legend className="font-bold">Da quale contratto vuoi recedere?</legend>
        <div className="mt-1 flex flex-wrap gap-4">
          {[
            ["profilo", "Profilo di orientamento"],
            ["consulenza", "Consulenza di orientamento"],
          ].map(([id, testo]) => (
            <label key={id} className="flex items-center gap-2 text-[17px]">
              <input type="radio" name="contratto" value={id} required checked={contratto === id} onChange={() => setContratto(id)} className="h-5 w-5 accent-ink" />
              {testo}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="r-rif" className="block font-bold">Data dell&apos;acquisto o codice dell&apos;ordine (facoltativo)</label>
        <input id="r-rif" type="text" value={riferimento} onChange={(e) => setRiferimento(e.target.value)} className={campo} />
      </div>
      <div>
        <label htmlFor="r-msg" className="block font-bold">Vuoi aggiungere qualcosa? (facoltativo)</label>
        <textarea id="r-msg" rows={3} value={messaggio} onChange={(e) => setMessaggio(e.target.value)} className={campo} />
      </div>
      <button type="submit" disabled={stato === "invio"} className="rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold disabled:opacity-60">
        {stato === "invio" ? "Invio…" : "Conferma recesso"}
      </button>
      {stato && stato !== "invio" && <p className="text-[15px] text-ink-muted" role="alert">{stato}</p>}
    </form>
  );
}
