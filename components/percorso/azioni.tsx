"use client";

// Le azioni sul risultato: scaricare il PDF e salvarlo (con la propria email o nel link personale).
import { useEffect, useRef, useState } from "react";
import type { Domande, Risposte, Risultato } from "@/lib/percorso";
import type { AreaVista } from "@/components/percorso/risultato";
import type { Servizi } from "@/components/percorso/percorso";
import { supabaseBrowser } from "@/lib/supabase/client";

const pulsante = "rounded-pill border-2 px-5 py-3 text-[16px] font-extrabold disabled:opacity-60";

export function AzioniRisultato({
  domande,
  risposte,
  ris,
  aree,
  servizi,
  salvato,
}: {
  domande: Domande;
  risposte: Risposte;
  ris: Risultato;
  aree: AreaVista[];
  servizi: Servizi;
  salvato?: boolean;
}) {
  const [pdf, setPdf] = useState<"pronto" | "lavoro" | "errore">("pronto");
  const scarica = async () => {
    setPdf("lavoro");
    try {
      const { scaricaPdf } = await import("@/components/percorso/pdf");
      await scaricaPdf({ domande, risposte, ris, aree });
      setPdf("pronto");
    } catch (e) {
      console.error(e);
      setPdf("errore");
    }
  };

  return (
    <div className="mt-6 rounded-md border-2 border-line bg-surface-raised p-5">
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={scarica} disabled={pdf === "lavoro"} className={`${pulsante} border-ink bg-highlight text-ink`}>
          {pdf === "lavoro" ? "Preparo il PDF…" : "Scarica il PDF"}
        </button>
      </div>
      {pdf === "errore" && <p className="mt-3 text-[15px] text-ink-muted">Il PDF non è partito. Riprova tra un attimo.</p>}
      {salvato ? (
        <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">Questo risultato è salvato: lo ritrovi quando vuoi.</p>
      ) : servizi.codice ? (
        <SalvaConCodice codice={servizi.codice} risposte={risposte} />
      ) : servizi.account ? (
        <SalvaConEmail risposte={risposte} />
      ) : (
        <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">
          Il risultato resta su questo dispositivo: riaprendo il percorso lo ritrovi qui. Scarica il PDF per tenerlo. A breve potrai
          salvarlo con la tua email e riceverlo per posta.
        </p>
      )}
    </div>
  );
}

// Con un link personale il risultato si salva da solo, una volta.
function SalvaConCodice({ codice, risposte }: { codice: string; risposte: Risposte }) {
  const [stato, setStato] = useState<"invio" | "ok" | "errore">("invio");
  const fatto = useRef(false);
  useEffect(() => {
    if (fatto.current) return;
    fatto.current = true;
    fetch("/api/risultati/codice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ codice, risposte }) })
      .then((r) => setStato(r.ok ? "ok" : "errore"))
      .catch(() => setStato("errore"));
  }, [codice, risposte]);
  return (
    <p className="mt-3 text-[15px] leading-[22px] text-ink-muted" aria-live="polite">
      {stato === "invio" && "Salvo il risultato nel tuo link personale…"}
      {stato === "ok" && "Risultato salvato: riaprendo il tuo link personale lo ritrovi. Chi ha acquistato il percorso riceve un'email."}
      {stato === "errore" && "Non sono riuscito a salvare il risultato. Scarica il PDF intanto, e riapri il link più tardi."}
    </p>
  );
}

function SalvaConEmail({ risposte }: { risposte: Risposte }) {
  const [utente, setUtente] = useState<string | null | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [stato, setStato] = useState<"" | "invio" | "inviata" | "salvato" | "errore">("");
  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb) return setUtente(null);
    sb.auth.getUser().then(({ data }) => setUtente(data.user?.email ?? null));
  }, []);

  const salvaNelAccount = async () => {
    setStato("invio");
    const r = await fetch("/api/risultati", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ risposte }) });
    setStato(r.ok ? "salvato" : "errore");
  };
  const mandaLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = supabaseBrowser();
    if (!sb) return setStato("errore");
    setStato("invio");
    const { error } = await sb.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/account/conferma?prossima=${encodeURIComponent("/account?salva=1")}` },
    });
    setStato(error ? "errore" : "inviata");
  };

  if (utente === undefined) return null;
  if (stato === "salvato")
    return (
      <p className="mt-3 text-[15px] leading-[22px]" aria-live="polite">
        Salvato. Lo trovi in <a href="/account" className="font-bold underline">I miei risultati</a> e ti arriva anche via email.
      </p>
    );
  if (utente)
    return (
      <div className="mt-4">
        <p className="text-[15px] leading-[22px] text-ink-muted">Sei entrato come {utente}.</p>
        <button type="button" onClick={salvaNelAccount} disabled={stato === "invio"} className={`${pulsante} mt-3 border-ink bg-surface-raised`}>
          {stato === "invio" ? "Salvo…" : "Salva e ricevi via email"}
        </button>
        {stato === "errore" && <p className="mt-2 text-[15px] text-ink-muted">Qualcosa non ha funzionato. Riprova tra un attimo.</p>}
      </div>
    );
  return (
    <form onSubmit={mandaLink} className="mt-4">
      <label htmlFor="email-salva" className="block text-[16px] font-bold">
        Salva il risultato e ricevilo via email
      </label>
      <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">
        Ti mandiamo un link: aprilo e il risultato si salva nel tuo account, da riaprire quando vuoi. Niente password.
      </p>
      {stato === "inviata" ? (
        <p className="mt-3 text-[16px] font-bold" aria-live="polite">
          Fatto. Controlla la posta e apri il link da questo dispositivo.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            id="email-salva"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@esempio.it"
            className="min-w-0 flex-1 rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none"
          />
          <button type="submit" disabled={stato === "invio"} className={`${pulsante} border-ink bg-surface-raised`}>
            {stato === "invio" ? "Invio…" : "Mandami il link"}
          </button>
        </div>
      )}
      {stato === "errore" && <p className="mt-2 text-[15px] text-ink-muted">Non sono riuscito a mandare il link. Riprova tra un attimo.</p>}
      <p className="mt-2 text-[13px] leading-[19px] text-ink-muted">
        Se hai meno di 14 anni, chiedi a un genitore di farlo con te. Leggi l&apos;
        <a href="/privacy" className="underline">
          informativa privacy
        </a>
        .
      </p>
    </form>
  );
}
