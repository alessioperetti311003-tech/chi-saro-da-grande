// Consulenze di orientamento: orari liberi, prenotazione con pagamento, conferma con invito al calendario.
// Gli orari disponibili sono in data/consulenze.json (giorni della settimana da 1 = lunedì a 7 = domenica, ore di Roma).
// Il link alla videochiamata: CONSULENZA_VIDEO (per esempio una stanza fissa di Google Meet) oppure una stanza Jitsi nuova.
import { AVVERTENZA_CONSULENZA, RIFERIMENTO_LEGGE_4 } from "@/lib/avvertenza";
import { randomBytes } from "node:crypto";
import type Stripe from "stripe";
import CONFIG from "@/data/consulenze.json";
import { supabaseAmministratore } from "@/lib/supabase/server";
import { inviaEmail, modello } from "@/lib/email";
import { riepilogoOrdine } from "@/lib/ordini";
import { apriProfilo, linkProfilo } from "@/lib/profili";
import { profiloInAnteprima } from "@/lib/servizi";
import { SITO } from "@/lib/sito";

const FUSO = CONFIG.fusoOrario;
export const DURATA = CONFIG.durataMinuti;
const ATTESA_MINUTI = 35; // quanto resta tenuto un orario mentre si paga

export type Orario = { iso: string; ora: string };
export type Giorno = { data: string; etichetta: string; orari: Orario[] };

export type RigaConsulenza = {
  id: string;
  risultato_id: string | null;
  inizio: string;
  durata: number;
  nome: string;
  cognome: string;
  email: string;
  telefono: string;
  minorenne: boolean;
  note: string | null;
  stato: "in_attesa" | "confermata" | "annullata" | "scaduta";
  scadenza: string | null;
  stripe_sessione: string | null;
  video: string | null;
};

// Minuti di differenza tra l'ora di Roma e UTC in un certo istante (60 d'inverno, 120 d'estate).
function scarto(istante: Date) {
  const parti = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: FUSO, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(istante)
      .map((p) => [p.type, p.value]),
  );
  const locale = Date.UTC(+parti.year, +parti.month - 1, +parti.day, +parti.hour % 24, +parti.minute);
  return Math.round((locale - istante.getTime()) / 60000);
}
function daOraDiRoma(anno: number, mese: number, giorno: number, ora: number, minuti: number) {
  const prova = new Date(Date.UTC(anno, mese - 1, giorno, ora, minuti));
  return new Date(prova.getTime() - scarto(prova) * 60000);
}
function oggiARoma() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()).map((x) => [x.type, x.value]),
  );
  return { anno: +p.year, mese: +p.month, giorno: +p.day };
}
export const quando = (iso: string) =>
  new Date(iso).toLocaleString("it-IT", { timeZone: FUSO, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

// Tutti gli orari previsti nelle prossime settimane, senza quelli già presi o troppo vicini.
export async function orariLiberi(): Promise<Giorno[]> {
  const db = supabaseAmministratore();
  const minimo = Date.now() + CONFIG.anticipoOre * 3600_000;
  const oggi = oggiARoma();
  const candidati: { data: string; inizio: Date; ora: string }[] = [];
  for (let i = 0; i < CONFIG.settimane * 7 + 1; i++) {
    const giorno = new Date(Date.UTC(oggi.anno, oggi.mese - 1, oggi.giorno + i));
    const data = giorno.toISOString().slice(0, 10);
    if (CONFIG.giorniChiusi.includes(data)) continue;
    const settimana = String(((giorno.getUTCDay() + 6) % 7) + 1) as keyof typeof CONFIG.orari;
    for (const ora of CONFIG.orari[settimana] ?? []) {
      const [h, m] = ora.split(":").map(Number);
      const inizio = daOraDiRoma(giorno.getUTCFullYear(), giorno.getUTCMonth() + 1, giorno.getUTCDate(), h, m);
      if (inizio.getTime() >= minimo) candidati.push({ data, inizio, ora });
    }
  }
  if (!candidati.length) return [];
  const occupati = new Set<number>();
  if (db) {
    const { data } = await db
      .from("consulenze")
      .select("inizio, stato, scadenza")
      .in("stato", ["in_attesa", "confermata"])
      .gte("inizio", candidati[0].inizio.toISOString());
    for (const r of data ?? []) {
      if (r.stato === "in_attesa" && r.scadenza && new Date(r.scadenza).getTime() < Date.now()) continue;
      occupati.add(new Date(r.inizio).getTime());
    }
  }
  const giorni: Record<string, Giorno> = {};
  for (const c of candidati) {
    if (occupati.has(c.inizio.getTime())) continue;
    giorni[c.data] ??= {
      data: c.data,
      etichetta: c.inizio.toLocaleDateString("it-IT", { timeZone: FUSO, weekday: "long", day: "numeric", month: "long" }),
      orari: [],
    };
    giorni[c.data].orari.push({ iso: c.inizio.toISOString(), ora: c.ora });
  }
  return Object.values(giorni);
}

// Tiene un orario per il tempo del pagamento. Se qualcuno l'ha appena preso, risponde null.
export async function tieniOrario(x: {
  risultatoId: string;
  inizio: string;
  nome: string;
  cognome: string;
  email: string;
  telefono: string;
  minorenne: boolean;
  note: string;
}): Promise<{ id: string } | null> {
  const db = supabaseAmministratore();
  if (!db) return null;
  const liberi = (await orariLiberi()).flatMap((g) => g.orari.map((o) => o.iso));
  if (!liberi.includes(new Date(x.inizio).toISOString())) return null;
  // Gli orari tenuti e non pagati in tempo tornano liberi.
  await db.from("consulenze").update({ stato: "scaduta" }).eq("stato", "in_attesa").lt("scadenza", new Date().toISOString());
  const { data, error } = await db
    .from("consulenze")
    .insert({
      risultato_id: x.risultatoId,
      inizio: new Date(x.inizio).toISOString(),
      durata: DURATA,
      nome: x.nome,
      cognome: x.cognome,
      email: x.email,
      telefono: x.telefono,
      minorenne: x.minorenne,
      note: x.note || null,
      stato: "in_attesa",
      scadenza: new Date(Date.now() + ATTESA_MINUTI * 60000).toISOString(),
    })
    .select("id")
    .single();
  if (error || !data) return null;
  return { id: data.id };
}

export async function collegaSessione(id: string, sessione: string) {
  const db = supabaseAmministratore();
  await db?.from("consulenze").update({ stripe_sessione: sessione }).eq("id", id);
}

export async function liberaOrario(id: string, risultatoId?: string) {
  const db = supabaseAmministratore();
  if (!db || !/^[0-9a-f-]{36}$/.test(id)) return;
  let q = db.from("consulenze").update({ stato: "annullata" }).eq("id", id).eq("stato", "in_attesa");
  if (risultatoId) q = q.eq("risultato_id", risultatoId);
  await q;
}

const stanzaVideo = () => process.env.CONSULENZA_VIDEO?.trim() || `https://meet.jit.si/ChiSaroDaGrande-${randomBytes(6).toString("hex")}`;
const emailOrganizzatore = () => process.env.CONSULENZA_EMAIL ?? process.env.SMTP_USER ?? SITO.email;

const dataIcs = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
function invito(c: RigaConsulenza, video: string) {
  const inizio = new Date(c.inizio);
  const fine = new Date(inizio.getTime() + c.durata * 60000);
  const testo = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Chi Saro Da Grande//Consulenze//IT",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${c.id}@chi-saro-da-grande`,
    `DTSTAMP:${dataIcs(new Date())}`,
    `DTSTART:${dataIcs(inizio)}`,
    `DTEND:${dataIcs(fine)}`,
    `SUMMARY:${testo("Consulenza di orientamento — Chi Sarò Da Grande")}`,
    `DESCRIPTION:${testo(`Videochiamata: ${video}`)}`,
    `LOCATION:${testo(video)}`,
    `URL:${video}`,
    `ORGANIZER;CN=Chi Sarò Da Grande:mailto:${emailOrganizzatore()}`,
    `ATTENDEE;CN=${testo(`${c.nome} ${c.cognome}`)};RSVP=FALSE:mailto:${c.email}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

// Dopo il pagamento: conferma l'orario, crea il link della videochiamata e manda le email con l'invito.
export async function confermaDaSessione(sessione: Stripe.Checkout.Session, sito: string): Promise<RigaConsulenza | null> {
  const db = supabaseAmministratore();
  const id = sessione.metadata?.consulenzaId;
  if (!db || !id || sessione.payment_status !== "paid") return null;
  const { data } = await db.from("consulenze").select("*").eq("id", id).maybeSingle();
  const c = data as RigaConsulenza | null;
  if (!c) return null;
  if (c.risultato_id) await apriProfilo(c.risultato_id);
  if (c.stato === "confermata") return c;
  const video = c.video ?? stanzaVideo();
  const agg = await db
    .from("consulenze")
    .update({ stato: "confermata", video, stripe_sessione: sessione.id, importo: sessione.amount_total ?? null, scadenza: null })
    .eq("id", id)
    .in("stato", ["in_attesa", "scaduta", "annullata"])
    .select("*")
    .maybeSingle();
  const confermata = (agg.data as RigaConsulenza | null) ?? null;
  const { data: profilo } = c.risultato_id ? await db.from("risultati").select("id, chiave").eq("id", c.risultato_id).maybeSingle() : { data: null };

  if (!confermata) {
    // L'orario nel frattempo è stato preso da altri: si avvisa e si sceglie un altro momento insieme.
    await db.from("consulenze").update({ stato: "annullata", stripe_sessione: sessione.id, importo: sessione.amount_total ?? null }).eq("id", id);
    await inviaEmail({
      a: c.email,
      oggetto: "La tua consulenza: scegliamo insieme un nuovo orario",
      ...modello({
        titolo: "Pagamento ricevuto, ma l'orario non è più libero",
        paragrafi: [
          `L'orario che avevi scelto (${quando(c.inizio)}) è stato preso mentre completavi il pagamento.`,
          "Ti scriviamo entro un giorno per fissarne un altro. Se nessun orario ti va bene, ti rimborsiamo per intero.",
        ],
      }),
    });
    await inviaEmail({
      a: emailOrganizzatore(),
      oggetto: `Da riprogrammare: consulenza di ${c.nome} ${c.cognome}`,
      ...modello({ titolo: "Consulenza pagata senza orario", paragrafi: [`${c.nome} ${c.cognome}, ${c.email}, ${c.telefono}. Orario perso: ${quando(c.inizio)}.`] }),
    });
    return null;
  }

  const ics = invito(confermata, video);
  await inviaEmail({
    a: confermata.email,
    oggetto: `Consulenza confermata: ${quando(confermata.inizio)}`,
    ics,
    rispondiA: emailOrganizzatore(),
    ...modello({
      titolo: "La tua consulenza è confermata",
      paragrafi: [
        `Ci vediamo ${quando(confermata.inizio)} (ora italiana), per ${confermata.durata} minuti in videochiamata.`,
        "Basta aprire il link qui sotto qualche minuto prima, dal computer o dal telefono. Tieni a portata di mano il tuo profilo.",
        ...(profilo && profiloInAnteprima() ? [`Il profilo completo è compreso e adesso è aperto: ${linkProfilo(sito, profilo)}`] : []),
        ...(confermata.minorenne ? ["Chi partecipa è minorenne: all'inizio della videochiamata serve che sia presente anche un genitore."] : []),
      ],
      pulsante: { testo: "Apri la videochiamata", url: video },
      nota: [
        "Per spostare o annullare la consulenza rispondi a questa email. Fino a 48 ore prima puoi annullare con il rimborso completo.",
        "",
        "Conferma dell'ordine, da conservare.",
        ...riepilogoOrdine({
          prodotto: `Consulenza di orientamento, ${confermata.durata} minuti su Google Meet, ${quando(confermata.inizio)}`,
          importo: sessione.amount_total ?? 0,
          quando: new Date((sessione.created ?? Date.now() / 1000) * 1000),
          sessione: sessione.id,
          rinuncia:
            "Prima di pagare hai chiesto che la consulenza si svolga nella data scelta anche se cade entro i 14 giorni del recesso: una volta svolta, il diritto di recesso non vale più (art. 59, comma 1, lettera a, del Codice del consumo).",
          sito,
        }),
        AVVERTENZA_CONSULENZA,
        RIFERIMENTO_LEGGE_4,
      ].join("\n"),
    }),
  });
  await inviaEmail({
    a: emailOrganizzatore(),
    oggetto: `Nuova consulenza: ${quando(confermata.inizio)} — ${confermata.nome} ${confermata.cognome}`,
    ics,
    rispondiA: confermata.email,
    ...modello({
      titolo: "Nuova consulenza prenotata",
      paragrafi: [
        `${confermata.nome} ${confermata.cognome} · ${confermata.email} · ${confermata.telefono}`,
        `Quando: ${quando(confermata.inizio)}, ${confermata.durata} minuti.${confermata.minorenne ? " Partecipa un minorenne: serve un genitore all'inizio." : ""}`,
        ...(confermata.note ? [`Note: ${confermata.note}`] : []),
        `Videochiamata: ${video}`,
      ],
      ...(profilo ? { pulsante: { testo: "Apri il profilo", url: linkProfilo(sito, profilo) } } : {}),
    }),
  });
  return confermata;
}
