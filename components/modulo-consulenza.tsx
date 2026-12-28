"use client";

// Prenotazione della consulenza: giorno, ora, dati di contatto, conferme, poi il pagamento su Stripe.
import { useEffect, useState } from "react";
import { profiliRicordati } from "@/lib/dispositivo";
import { evento } from "@/lib/consenso";
import type { Giorno } from "@/lib/consulenze";
import { AVVERTENZA_CONSULENZA } from "@/lib/avvertenza";

const campo = "mt-1 w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none";
const etichetta = "block text-[15px] font-bold";

// Calendario compatto: tutte le settimane prenotabili in una griglia, i giorni liberi si premono.
const GIORNI_SETTIMANA = ["lun", "mar", "mer", "gio", "ven", "sab", "dom"];
const giornoUTC = (data: string) => new Date(`${data}T12:00:00Z`);
const comeData = (d: Date) => d.toISOString().slice(0, 10);
const nomeMese = (d: Date) => d.toLocaleDateString("it-IT", { month: "long", year: "numeric", timeZone: "UTC" });

function Calendario({ giorni, scelto, onScegli }: { giorni: Giorno[]; scelto: string; onScegli: (data: string) => void }) {
  const liberi = new Map(giorni.map((g) => [g.data, g]));
  const primo = giornoUTC(giorni[0].data);
  const ultimo = giornoUTC(giorni[giorni.length - 1].data);
  const inizio = new Date(primo.getTime() - ((primo.getUTCDay() + 6) % 7) * 86400_000);
  const fine = new Date(ultimo.getTime() + (6 - ((ultimo.getUTCDay() + 6) % 7)) * 86400_000);
  const celle: Date[] = [];
  for (let d = inizio; d <= fine; d = new Date(d.getTime() + 86400_000)) celle.push(d);
  const mesi = [nomeMese(primo), nomeMese(ultimo)].filter((m, i, a) => a.indexOf(m) === i).join(" – ");
  return (
    <div className="mt-3 max-w-md rounded-md border-2 border-line bg-surface-raised p-4">
      <p className="text-[16px] font-extrabold first-letter:uppercase">{mesi}</p>
      <div className="mt-3 grid grid-cols-7 gap-1.5 text-center" role="group" aria-label="Giorni disponibili">
        {GIORNI_SETTIMANA.map((g) => (
          <span key={g} className="pb-1 text-[12px] font-bold uppercase tracking-wider text-ink-muted" aria-hidden>
            {g}
          </span>
        ))}
        {celle.map((d) => {
          const data = comeData(d);
          const g = liberi.get(data);
          const numero = d.getUTCDate();
          const etichettaMese = numero === 1 ? d.toLocaleDateString("it-IT", { month: "short", timeZone: "UTC" }) : null;
          if (!g)
            return (
              <span key={data} className="flex h-11 flex-col items-center justify-center rounded-sm text-[15px] text-ink-muted/50" aria-hidden>
                {numero}
                {etichettaMese && <span className="text-[10px] leading-none">{etichettaMese}</span>}
              </span>
            );
          const attivo = data === scelto;
          return (
            <button
              key={data}
              type="button"
              onClick={() => onScegli(data)}
              aria-pressed={attivo}
              aria-label={`${g.etichetta}, ${g.orari.length} ${g.orari.length === 1 ? "orario libero" : "orari liberi"}`}
              className={`flex h-11 flex-col items-center justify-center rounded-sm border-2 text-[15px] font-extrabold ${attivo ? "border-ink bg-highlight" : "border-line bg-surface hover:border-ink"}`}
            >
              {numero}
              {etichettaMese ? (
                <span className="text-[10px] font-bold leading-none">{etichettaMese}</span>
              ) : (
                <span className={`mt-0.5 h-1.5 w-1.5 rounded-pill bg-ink`} aria-hidden />
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-3 flex items-center gap-2 text-[13px] text-ink-muted">
        <span className="h-1.5 w-1.5 rounded-pill bg-ink" aria-hidden /> Giorni con orari liberi. Domenica e festivi chiuso.
      </p>
    </div>
  );
}

export function ModuloConsulenza({ giorni, profilo, chiave, prezzo, prova }: { giorni: Giorno[]; profilo?: string; chiave?: string; prezzo: string; prova: boolean }) {
  const [giorno, setGiorno] = useState(giorni[0]?.data ?? "");
  const [inizio, setInizio] = useState("");
  const [dati, setDati] = useState({ nome: "", cognome: "", email: "", telefono: "", note: "" });
  const [minorenne, setMinorenne] = useState(false);
  const [conferme, setConferme] = useState({ maggiorenne: false, condizioni: false, avvio: false });
  const [stato, setStato] = useState("");
  // Si arriva anche senza profilo: se su questo dispositivo ce n'è uno, si propone di collegarlo.
  const [ricordato, setRicordato] = useState<{ id: string; chiave: string } | null>(null);
  const [collega, setCollega] = useState(true);
  useEffect(() => {
    if (!profilo) setRicordato(profiliRicordati()[0] ?? null);
  }, [profilo]);
  const daCollegare = profilo ? { profilo, chiave } : ricordato && collega ? { profilo: ricordato.id, chiave: ricordato.chiave } : {};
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
      body: JSON.stringify({ ...dati, ...conferme, minorenne, inizio, ...daCollegare }),
    });
    const x = await r.json().catch(() => ({}));
    if (r.ok && x.url) {
      await Promise.race([evento("Consulenza avviata"), new Promise((ok) => setTimeout(ok, 400))]);
      window.location.href = x.url;
    } else setStato(x.errore ?? "La prenotazione non è partita. Riprova tra un attimo.");
  };

  return (
    <form onSubmit={invia} className="mt-6 space-y-8">
      <fieldset>
        <legend className="text-[20px] font-extrabold">1. Scegli il giorno</legend>
        <Calendario
          giorni={giorni}
          scelto={giorno}
          onScegli={(d) => {
            setGiorno(d);
            setInizio("");
          }}
        />
        <p className="mt-6 text-[20px] font-extrabold">
          2. Scegli l&apos;ora {scelto && <span className="font-bold text-ink-muted">· {scelto.etichetta}</span>}
        </p>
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
        {ricordato && (
          <label className="flex gap-3 text-[15px] leading-[22px]">
            <input type="checkbox" checked={collega} onChange={(e) => setCollega(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
            <span>
              Parti dall&apos;ultimo profilo aperto su questo dispositivo (
              <a href={`/profilo/${ricordato.id}?k=${ricordato.chiave}`} className="font-bold underline">
                guardalo
              </a>
              ). Togli la spunta se è di un&apos;altra persona.
            </span>
          </label>
        )}
        {!profilo && !(ricordato && collega) && (
          <p className="text-[15px] leading-[22px] text-ink-muted">Il questionario si fa dopo la prenotazione: il link è nella pagina di conferma e nell&apos;email.</p>
        )}
      </fieldset>

      <fieldset className="space-y-3 rounded-md border-2 border-ink bg-surface-raised p-5 text-[15px] leading-[22px]">
        <legend className="px-1 text-[20px] font-extrabold">4. Conferma e paga</legend>
        <p className="rounded-md border-2 border-ink p-3">{AVVERTENZA_CONSULENZA}</p>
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
