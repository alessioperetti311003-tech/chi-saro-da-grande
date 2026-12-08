// Conferma d'ordine su supporto durevole (art. 51, comma 7, del Codice del consumo): chi vende, cosa, a quanto,
// quando, il codice dell'ordine, la conferma della richiesta di esecuzione immediata e dove recedere.
import { SITO } from "@/lib/sito";

export const codiceOrdine = (sessioneStripe: string) => `CSDG-${sessioneStripe.slice(-8)}`;

const euro = (centesimi: number) => (centesimi / 100).toLocaleString("it-IT", { style: "currency", currency: "EUR" });

export function venditore() {
  return [SITO.titolare, SITO.sede || SITO.citta, SITO.partitaIva ? `partita IVA ${SITO.partitaIva}` : "", SITO.email].filter(Boolean).join(", ");
}

export function riepilogoOrdine(x: { prodotto: string; importo: number; quando: Date; sessione: string; rinuncia: string; sito: string }) {
  return [
    `Codice dell'ordine: ${codiceOrdine(x.sessione)}`,
    `Data: ${x.quando.toLocaleString("it-IT", { timeZone: "Europe/Rome", dateStyle: "long", timeStyle: "short" })}`,
    `Acquisto: ${x.prodotto}`,
    `Totale pagato: ${euro(x.importo)}, IVA inclusa se dovuta`,
    `Venditore: ${venditore()}`,
    x.rinuncia,
    `Condizioni di vendita: ${x.sito}/termini`,
    `Per recedere o segnalare un problema: ${x.sito}/termini#recesso`,
  ];
}
