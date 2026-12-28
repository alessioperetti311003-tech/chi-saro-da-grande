// Il link personale: le risposte stanno dentro l'indirizzo, dopo il cancelletto (#). Il browser non manda mai quella parte
// al server, quindi il profilo si apre su un altro dispositivo senza che il sito riceva o salvi niente.
import { finito, risposteValide, type Domande, type Risposte } from "@/lib/percorso";

const LUNGHEZZA_MASSIMA = 12_000; // caratteri del link
const PESO_MASSIMO = 40_000; // byte delle risposte una volta aperte

const inTesto = (b: Uint8Array) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const inByte = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function passa(dati: Uint8Array, filtro: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const lettore = new Blob([dati as BlobPart]).stream().pipeThrough(filtro as ReadableWritablePair<Uint8Array, Uint8Array>).getReader();
  const pezzi: number[] = [];
  for (;;) {
    const { done, value } = await lettore.read();
    if (done) return Uint8Array.from(pezzi);
    if (pezzi.length + value.length > PESO_MASSIMO) {
      await lettore.cancel();
      throw new Error("Link troppo grande");
    }
    for (const b of value) pezzi.push(b);
  }
}

// «z» davanti alle risposte compresse, «j» se il browser è troppo vecchio per comprimere.
export async function linkProfilo(risposte: Risposte): Promise<string> {
  const byte = new TextEncoder().encode(JSON.stringify(risposte));
  const dati = typeof CompressionStream === "undefined" ? `j${inTesto(byte)}` : `z${inTesto(await passa(byte, new CompressionStream("deflate-raw")))}`;
  return `${window.location.origin}/profilo/aperto#r=${dati}`;
}

// Le risposte scritte nel link, oppure null se il link è incompleto, rovinato o di una versione precedente.
export async function risposteDaLink(cancelletto: string, d: Domande): Promise<Risposte | null> {
  const dati = /^#r=([zj][\w-]+)$/.exec(cancelletto)?.[1];
  if (!dati || dati.length > LUNGHEZZA_MASSIMA) return null;
  try {
    const byte = inByte(dati.slice(1));
    const testo = new TextDecoder().decode(dati[0] === "z" ? await passa(byte, new DecompressionStream("deflate-raw")) : byte);
    const r: unknown = JSON.parse(testo);
    return risposteValide(d, r) && finito(d, r, "breve") ? r : null;
  } catch {
    return null;
  }
}
