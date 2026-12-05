import type { Metadata } from "next";
import { PaginaLegale, Parte } from "@/components/legale";
import { ModuloRecesso } from "@/components/modulo-recesso";
import { SITO } from "@/lib/sito";

export const metadata: Metadata = { title: "Recedi dal contratto — Chi Sarò Da Grande" };

export default function Recesso() {
  return (
    <PaginaLegale
      occhiello="Recesso"
      titolo={<>Recedi dal <span className="evidenzia">contratto</span></>}
      intro="Se hai acquistato il percorso e vuoi recedere, puoi farlo da qui. Ti mandiamo subito una conferma via email."
    >
      <Parte titolo="Quando puoi recedere">
        <p>
          Entro 14 giorni dall&apos;acquisto, se il percorso non è ancora iniziato. Se hai chiesto di iniziare subito e il percorso è già
          iniziato, il recesso non vale più (art. 59, lettera o, del Codice del consumo): se però qualcosa non ha funzionato, scrivici lo stesso.
        </p>
      </Parte>
      <Parte titolo="Richiesta di recesso">
        <ModuloRecesso />
        <p className="text-[14px] text-ink-muted">
          In alternativa scrivi a <a href={`mailto:${SITO.email}`}>{SITO.email}</a> con oggetto «Recesso»: la richiesta vale lo stesso.
        </p>
      </Parte>
    </PaginaLegale>
  );
}
