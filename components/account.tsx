"use client";

import { useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { CHIAVE_PERCORSO } from "@/components/percorso/percorso";

export function ModuloAccesso({ prossima }: { prossima: string }) {
  const [email, setEmail] = useState("");
  const [stato, setStato] = useState<"" | "invio" | "inviata" | "errore">("");
  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = supabaseBrowser();
    if (!sb) return setStato("errore");
    setStato("invio");
    const { error } = await sb.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/account/conferma?prossima=${encodeURIComponent(prossima)}` },
    });
    setStato(error ? "errore" : "inviata");
  };
  if (stato === "inviata")
    return <p className="mt-6 text-[18px] font-bold" aria-live="polite">Fatto. Controlla la posta e apri il link da questo dispositivo.</p>;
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
      {stato === "errore" && <p className="mt-2 text-[15px] text-ink-muted">Non sono riuscito a mandare il link. Riprova tra un attimo.</p>}
      <p className="mt-3 text-[13px] leading-[19px] text-ink-muted">
        Se hai meno di 14 anni, serve un genitore. Leggi l&apos;<a href="/privacy" className="underline">informativa privacy</a>.
      </p>
    </form>
  );
}

// Dopo il link nell'email: salva il risultato che era rimasto su questo dispositivo.
export function SalvaRisultatoLocale() {
  const [stato, setStato] = useState<"" | "ok" | "nessuno" | "errore">("");
  const fatto = useRef(false);
  useEffect(() => {
    if (fatto.current) return;
    fatto.current = true;
    let risposte = null;
    try {
      risposte = JSON.parse(localStorage.getItem(CHIAVE_PERCORSO) ?? "null")?.risposte ?? null;
    } catch {}
    if (!risposte) return setStato("nessuno");
    fetch("/api/risultati", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ risposte }) })
      .then((r) => {
        setStato(r.ok ? "ok" : "errore");
        if (r.ok) window.location.replace("/account");
      })
      .catch(() => setStato("errore"));
  }, []);
  if (!stato) return <p className="mt-4 text-[16px]">Salvo il tuo risultato…</p>;
  if (stato === "nessuno") return <p className="mt-4 text-[16px] text-ink-muted">Su questo dispositivo non c&apos;è un risultato da salvare.</p>;
  if (stato === "errore") return <p className="mt-4 text-[16px] text-ink-muted">Non sono riuscito a salvare il risultato. Riprova dalla pagina del percorso.</p>;
  return null;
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
