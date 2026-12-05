// Riceve una proposta di modifica e la apre come issue in un repository GitHub privato.
// Lì il founder la legge, la discute e la approva o la chiude: niente va online da solo.
//
// Variabili d'ambiente (da impostare su Vercel, mai nel codice):
//   GITHUB_TOKEN   token a grana fine con permesso Issues: lettura e scrittura, solo sul repository delle proposte
//   PROPOSTE_REPO  "proprietario/nome" del repository privato, per esempio "alessio/chi-saro-da-grande-proposte"
//
// Dati raccolti: solo quelli scritti nel modulo. Niente email, niente indirizzo IP salvato.
import { NextResponse } from "next/server";
import { CARRIERE } from "@/lib/carriere";
import { LIMITI, RUOLI, SCHEDA_NUOVA, SEZIONI_SCHEDA, TIPI_PROPOSTA, linkValido, pulisci } from "@/lib/proposte";

export const runtime = "nodejs";

// Limite semplice contro gli invii a raffica: vale per singola istanza del server, non è un archivio.
const finestra = 10 * 60 * 1000;
const massimoPerFinestra = 5;
const recenti = new Map<string, number[]>();

function troppiInvii(chiave: string) {
  const ora = Date.now();
  const lista = (recenti.get(chiave) ?? []).filter((t) => ora - t < finestra);
  lista.push(ora);
  recenti.set(chiave, lista);
  if (recenti.size > 5000) recenti.clear();
  return lista.length > massimoPerFinestra;
}

const errore = (stato: number, messaggio: string) => NextResponse.json({ ok: false, errore: messaggio }, { status: stato });

// Il testo degli utenti va in un blocco di codice: niente menzioni, immagini o link attivi nella issue.
const blocco = (t: string) => "~~~text\n" + t.replace(/~~~/g, "~ ~ ~") + "\n~~~";

export async function POST(req: Request) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.PROPOSTE_REPO;
  if (!token || !repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    return errore(503, "Le proposte non sono ancora attive. Riprova tra qualche giorno.");
  }

  let dati: Record<string, unknown>;
  try {
    dati = await req.json();
  } catch {
    return errore(400, "Richiesta non valida.");
  }

  // Campo trappola compilato o invio troppo rapido: rispondiamo come se fosse andata bene, senza salvare nulla.
  const aperto = Number(dati.aperto);
  if (pulisci(dati.sitoweb, 200) || !Number.isFinite(aperto) || Date.now() - aperto < 3000) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const chiave = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sconosciuto";
  if (troppiInvii(chiave)) return errore(429, "Hai inviato molte proposte in poco tempo. Riprova tra qualche minuto.");

  const scheda = pulisci(dati.scheda, 80);
  const tipo = TIPI_PROPOSTA.find((t) => t.id === dati.tipo);
  const carriera = CARRIERE.find((c) => c.slug === scheda);
  const sezione = pulisci(dati.sezione, 60);
  const testo = pulisci(dati.testo, LIMITI.testoMax);
  const link = pulisci(dati.link, LIMITI.linkMax);
  const ruolo = pulisci(dati.ruolo, 80);
  const nome = pulisci(dati.nome, LIMITI.nomeMax);

  if (!tipo) return errore(400, "Scegli che tipo di proposta vuoi fare.");
  if (!carriera && scheda !== SCHEDA_NUOVA) return errore(400, "Scegli la carriera a cui si riferisce la proposta.");
  if (scheda === SCHEDA_NUOVA && tipo.id !== "nuova-carriera") return errore(400, "Scegli la carriera a cui si riferisce la proposta.");
  if (testo.length < LIMITI.testoMin) return errore(400, `Scrivi almeno ${LIMITI.testoMin} caratteri.`);
  if (tipo.id === "link" && !link) return errore(400, "Inserisci il link che vuoi proporre.");
  if (!linkValido(link)) return errore(400, "Il link non sembra valido: deve iniziare con https://");
  if (sezione && !(SEZIONI_SCHEDA as readonly string[]).includes(sezione)) return errore(400, "Sezione non valida.");
  if (ruolo && !(RUOLI as readonly string[]).includes(ruolo)) return errore(400, "Scelta non valida.");
  if (dati.consenso !== true) return errore(400, "Per inviare la proposta devi accettare le condizioni.");

  const nomeScheda = carriera ? carriera.nome : "Nuova carriera";
  const titolo = `[${carriera ? carriera.slug : SCHEDA_NUOVA}] ${tipo.nome}`.slice(0, 120);
  const corpo = [
    `**Scheda:** ${nomeScheda}${carriera ? ` — https://chi-saro-da-grande.vercel.app/carriere/${carriera.slug}` : ""}`,
    `**Tipo:** ${tipo.nome}`,
    `**Sezione:** ${sezione || "non indicata"}`,
    `**Chi scrive:** ${ruolo || "non indicato"}`,
    `**Nome per i ringraziamenti:** ${nome ? "`" + nome.replace(/`/g, "'") + "`" : "nessuno"}`,
    "",
    "**Proposta**",
    blocco(testo),
    ...(link ? ["", "**Link proposto** (da aprire con attenzione)", blocco(link)] : []),
    "",
    "---",
    "Da verificare prima di pubblicare: fonte ufficiale per requisiti, date e numeri; link gratuito, adatto a ragazzi, senza pubblicità nascosta; niente dati personali.",
  ].join("\n");

  const risposta = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "chi-saro-da-grande",
    },
    body: JSON.stringify({ title: titolo, body: corpo, labels: ["proposta", tipo.id] }),
  }).catch(() => null);

  if (!risposta || !risposta.ok) {
    console.error("Proposta non salvata", risposta?.status);
    return errore(502, "Non siamo riusciti a salvare la proposta. Riprova tra qualche minuto.");
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
