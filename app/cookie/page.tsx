import type { Metadata } from "next";
import { PaginaLegale, Parte } from "@/components/legale";

export const metadata: Metadata = { title: "Cookie — Chi Sarò Da Grande" };

export default function Cookie() {
  return (
    <PaginaLegale
      occhiello="Cookie"
      titolo={<>Cookie e <span className="evidenzia">memoria</span> del browser</>}
      intro="Usiamo solo quello che serve a far funzionare il sito. Niente cookie di profilazione, niente pubblicità, niente statistiche che ti seguono. Per questo non vedi un banner dei cookie."
    >
      <Parte titolo="Cosa salviamo sul tuo dispositivo">
        <ul>
          <li>
            <strong>Le risposte al percorso</strong>, nella memoria locale del browser (localStorage), così puoi fermarti e riprendere. Restano
            lì finché non premi «Ricomincia da capo» o cancelli i dati del sito dal browser.
          </li>
          <li>
            <strong>L&apos;accesso al tuo account</strong>, se entri con la tua email: cookie tecnici di sessione del servizio Supabase, che ti
            tengono dentro finché non esci.
          </li>
        </ul>
        <p>
          Sono strumenti tecnici, necessari al servizio che chiedi: secondo le Linee guida del Garante privacy del 10 giugno 2021 non serve il
          consenso, basta questa informazione.
        </p>
      </Parte>
      <Parte titolo="Pagamenti">
        <p>
          Il pagamento avviene sulle pagine di Stripe, che usa i propri cookie per la sicurezza delle transazioni e per prevenire le frodi. Li
          trovi descritti nell&apos;informativa di Stripe: <a href="https://stripe.com/it/legal/cookies-policy">stripe.com/it/legal/cookies-policy</a>.
        </p>
      </Parte>
      <Parte titolo="Come cancellarli">
        <p>
          Dalle impostazioni del browser puoi cancellare cookie e dati dei siti in qualsiasi momento. Se cancelli i dati di questo sito, perdi le
          risposte non salvate e devi rientrare nell&apos;account.
        </p>
      </Parte>
      <Parte titolo="Se cambia qualcosa">
        <p>
          Se un giorno useremo strumenti diversi, per esempio statistiche anonime senza cookie o altro, lo scriveremo qui prima di
          attivarli e, se servirà il consenso, lo chiederemo.
        </p>
      </Parte>
    </PaginaLegale>
  );
}
