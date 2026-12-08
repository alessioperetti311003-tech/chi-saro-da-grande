"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LIMITI, RUOLI, SCHEDA_NUOVA, SEZIONI_SCHEDA, TIPI_PROPOSTA, linkValido, type TipoProposta } from "@/lib/proposte";

type Voce = { slug: string; nome: string };

const campo =
  "w-full rounded-sm border-2 border-line bg-surface-raised px-3 py-2.5 text-[16px] leading-[24px] outline-none focus:border-ink";
const etichetta = "mb-1.5 block text-[15px] font-extrabold";
const aiuto = "mt-1 text-[14px] leading-[20px] text-ink-muted";

const SUGGERIMENTI: Record<TipoProposta, string> = {
  link: "Perché questo canale è utile a chi vuole fare questo lavoro? Chi lo cura? Se è tuo, dillo.",
  correzione: "Cosa va cambiato e perché. Per requisiti, date e numeri indica la fonte ufficiale.",
  aggiunta: "Cosa manca? Per esempio com'è davvero la giornata, un errore da evitare, una strada che non abbiamo raccontato.",
  taglio: "Quale parte togliere e perché: è sbagliata, superata, poco utile?",
  scheda: "Perché ti serve questa scheda? Cosa vorresti sapere su questo lavoro?",
  "nuova-carriera": "Come si chiama il lavoro, cosa si fa e perché dovrebbe essere nel catalogo.",
};

export function ModuloProposta({ carriere, schedaIniziale, tipoIniziale }: { carriere: Voce[]; schedaIniziale: string; tipoIniziale: TipoProposta }) {
  const [scheda, setScheda] = useState(schedaIniziale);
  const [tipo, setTipo] = useState<TipoProposta>(tipoIniziale);
  const [sezione, setSezione] = useState(tipoIniziale === "link" ? "Per approfondire" : "");
  const [testo, setTesto] = useState("");
  const [link, setLink] = useState("");
  const [ruolo, setRuolo] = useState("");
  const [nome, setNome] = useState("");
  const [consenso, setConsenso] = useState(false);
  const [sitoweb, setSitoweb] = useState("");
  const [aperto, setAperto] = useState(0);
  const [stato, setStato] = useState<"pronto" | "invio" | "fatto">("pronto");
  const [messaggio, setMessaggio] = useState("");

  useEffect(() => setAperto(Date.now()), []);

  const nuova = tipo === "nuova-carriera";
  const conScheda = !nuova && tipo !== "scheda";

  async function invia(e: FormEvent) {
    e.preventDefault();
    setMessaggio("");
    if (!nuova && !scheda) return setMessaggio("Scegli la carriera a cui si riferisce la proposta.");
    if (testo.trim().length < LIMITI.testoMin) return setMessaggio(`Scrivi almeno ${LIMITI.testoMin} caratteri.`);
    if (tipo === "link" && !link.trim()) return setMessaggio("Inserisci il link che vuoi proporre.");
    if (!linkValido(link.trim())) return setMessaggio("Il link non sembra valido: deve iniziare con https://");
    if (!consenso) return setMessaggio("Per inviare la proposta devi accettare le condizioni.");
    setStato("invio");
    try {
      const r = await fetch("/api/proposte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheda: nuova ? SCHEDA_NUOVA : scheda,
          tipo,
          sezione: conScheda ? sezione : "",
          testo,
          link: link.trim(),
          ruolo,
          nome,
          consenso,
          aperto,
          sitoweb,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) {
        setStato("fatto");
        return;
      }
      setMessaggio(d.errore ?? "Qualcosa non ha funzionato. Riprova tra qualche minuto.");
    } catch {
      setMessaggio("Connessione assente. Controlla la rete e riprova.");
    }
    setStato("pronto");
  }

  if (stato === "fatto") {
    return (
      <div className="rounded-md border-2 border-ink bg-surface-raised p-6" role="status">
        <h3 className="text-[22px] font-extrabold leading-[28px]">Grazie, la proposta è arrivata.</h3>
        <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">
          La leggiamo e la controlliamo prima di pubblicarla. Non ti abbiamo chiesto l'email: per vedere se è stata accettata, ricontrolla la scheda tra
          qualche giorno.
        </p>
        <button
          type="button"
          onClick={() => {
            setTesto("");
            setLink("");
            setConsenso(false);
            setAperto(Date.now());
            setStato("pronto");
          }}
          className="mt-4 rounded-pill border-2 border-line bg-surface-raised px-5 py-2.5 text-[16px] font-extrabold hover:border-ink"
        >
          Fai un'altra proposta
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={invia} noValidate className="space-y-5 rounded-md border-2 border-ink bg-surface-raised p-5 md:p-7">
      <div>
        <label htmlFor="tipo" className={etichetta}>Cosa vuoi fare</label>
        <select id="tipo" className={campo} value={tipo} onChange={(e) => setTipo(e.target.value as TipoProposta)}>
          {/* Tutte le carriere hanno la scheda completa: la richiesta resta solo per chi arriva da un vecchio link. */}
          {TIPI_PROPOSTA.filter((t) => t.id !== "scheda" || tipo === "scheda").map((t) => (
            <option key={t.id} value={t.id}>{t.nome}</option>
          ))}
        </select>
      </div>

      {!nuova && (
        <div>
          <label htmlFor="scheda" className={etichetta}>Su quale carriera</label>
          <select id="scheda" className={campo} value={scheda} onChange={(e) => setScheda(e.target.value)} required>
            <option value="">Scegli una carriera</option>
            {carriere.map((c) => (
              <option key={c.slug} value={c.slug}>{c.nome}</option>
            ))}
          </select>
        </div>
      )}

      {conScheda && (
        <div>
          <label htmlFor="sezione" className={etichetta}>Quale parte della scheda <span className="font-semibold text-ink-muted">(facoltativo)</span></label>
          <select id="sezione" className={campo} value={sezione} onChange={(e) => setSezione(e.target.value)}>
            <option value="">Non lo so, o più parti</option>
            {SEZIONI_SCHEDA.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="testo" className={etichetta}>La tua proposta</label>
        <textarea
          id="testo"
          className={`${campo} min-h-[160px]`}
          value={testo}
          maxLength={LIMITI.testoMax}
          onChange={(e) => setTesto(e.target.value)}
          placeholder={SUGGERIMENTI[tipo]}
          required
        />
        <p className={aiuto}>Non scrivere dati personali tuoi o di altre persone: nomi completi, indirizzi, telefoni, email.</p>
      </div>

      <div>
        <label htmlFor="link" className={etichetta}>
          {tipo === "link" ? "Link al canale, al video o al podcast" : "Link alla fonte"}{" "}
          {tipo !== "link" && <span className="font-semibold text-ink-muted">(facoltativo)</span>}
        </label>
        <input id="link" type="url" inputMode="url" className={campo} value={link} maxLength={LIMITI.linkMax} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
        {tipo === "link" && <p className={aiuto}>Pubblichiamo solo canali e siti noti o ufficiali, gratuiti da guardare e adatti a ragazzi. Se l'autore vende corsi, lo scriviamo accanto al link.</p>}
      </div>

      <div>
        <label htmlFor="ruolo" className={etichetta}>Chi sei rispetto a questo lavoro <span className="font-semibold text-ink-muted">(facoltativo)</span></label>
        <select id="ruolo" className={campo} value={ruolo} onChange={(e) => setRuolo(e.target.value)}>
          <option value="">Preferisco non dirlo</option>
          {RUOLI.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="nome" className={etichetta}>Nome da mostrare tra chi ha contribuito <span className="font-semibold text-ink-muted">(facoltativo)</span></label>
        <input id="nome" className={campo} value={nome} maxLength={LIMITI.nomeMax} onChange={(e) => setNome(e.target.value)} placeholder="Un nome o un nickname" autoComplete="off" />
        <p className={aiuto}>Puoi usare solo il nome o un nickname. Se lo lasci vuoto, il contributo resta anonimo.</p>
      </div>

      {/* Campo trappola per i programmi automatici: nascosto alle persone */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="sitoweb">Lascia vuoto questo campo</label>
        <input id="sitoweb" tabIndex={-1} autoComplete="off" value={sitoweb} onChange={(e) => setSitoweb(e.target.value)} />
      </div>

      <label className="flex gap-3 text-[15px] leading-[22px]">
        <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-ink" checked={consenso} onChange={(e) => setConsenso(e.target.checked)} />
        <span>
          Accetto che il mio testo venga letto dal team e, se approvato, pubblicato e adattato su Chi Sarò Da Grande. Se ho meno di 14 anni, invio la
          proposta insieme a un genitore.
        </span>
      </label>

      {messaggio && (
        <p className="rounded-sm border-2 border-ink px-3 py-2 text-[15px] font-bold" role="alert">
          {messaggio}
        </p>
      )}

      <button
        type="submit"
        disabled={stato === "invio"}
        className="inline-flex items-center justify-center rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold text-ink transition-transform hover:-translate-y-0.5 disabled:opacity-60"
      >
        {stato === "invio" ? "Invio in corso" : "Invia la proposta"}
      </button>
    </form>
  );
}
