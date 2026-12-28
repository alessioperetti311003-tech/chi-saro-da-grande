import type { Metadata } from "next";
import { PaginaLegale, Parte, Riquadro } from "@/components/legale";
import { SITO } from "@/lib/sito";
import { PreferenzeCookie } from "@/components/cookie";

export const metadata: Metadata = { title: "Privacy e cookie — Chi Sarò Da Grande" };

export default function Privacy() {
  const mail = <a href={`mailto:${SITO.email}`}>{SITO.email}</a>;
  return (
    <PaginaLegale
      occhiello="Privacy e cookie"
      titolo={<>Privacy e <span className="evidenzia">cookie</span></>}
      intro="Quali dati usiamo, perché e per quanto tempo, secondo il Regolamento (UE) 2016/679 (GDPR) e il Codice privacy (d.lgs. 196/2003)."
    >
      <Riquadro titolo="In breve">
        <ul>
          <li>Per il questionario ti chiediamo solo l&apos;email, per mandarti il profilo e farti rientrare. Se preferisci, continui senza email. Niente nome, foto o posizione.</li>
          <li>Mentre rispondi, le risposte restano sul tuo dispositivo. Se hai lasciato l&apos;email, arrivano a noi alla fine, per calcolare e salvare il profilo. Senza email non ci arrivano.</li>
          <li>Niente pubblicità e niente cookie di profilazione. Le statistiche sulle visite, anonime e senza cookie, partono solo se le accetti nel banner.</li>
          <li>Sotto i 14 anni il questionario si fa senza email. Puoi cancellare tutto da solo, quando vuoi.</li>
        </ul>
      </Riquadro>

      <Parte titolo="Chi tratta i dati">
        <p>
          Il titolare è {SITO.titolare}, {SITO.citta}, che cura Chi Sarò Da Grande. Per qualsiasi richiesta: {mail}.
        </p>
      </Parte>

      <Parte titolo="Quali dati e perché">
        <ul>
          <li>
            <strong>Email, risposte e profilo calcolato</strong>, per salvare il profilo, mandartelo via email e mostrartelo quando rientri.
            Base giuridica: il servizio che chiedi (art. 6.1.b GDPR).
          </li>
          <li>
            <strong>Email che ci scrivi</strong>: indirizzo e messaggio, per risponderti. Base giuridica: legittimo interesse a rispondere (art. 6.1.f).
          </li>
          <li>
            <strong>Dati tecnici di navigazione</strong> (indirizzo IP, browser, pagine richieste), registrati dal servizio che ospita il sito
            per farlo funzionare e proteggerlo. Per fermare gli invii ripetuti (per esempio troppe email in un&apos;ora) salviamo per un giorno
            solo un&apos;impronta cifrata dell&apos;indirizzo IP o dell&apos;email, che non permette di risalire a chi sei. Base giuridica:
            legittimo interesse alla sicurezza (art. 6.1.f).
          </li>
          <li>
            <strong>Statistiche sulle visite</strong>, solo se le accetti: quali pagine si aprono, da quale tipo di dispositivo e paese, quanto
            è veloce il sito, e alcuni passaggi (questionario iniziato e finito). Usiamo Vercel Web Analytics e Speed Insights,
            che non usano cookie e non riconoscono la stessa persona da un giorno all&apos;altro. Le pagine del profilo e dell&apos;accesso sono escluse, e dagli indirizzi togliamo i codici personali. Base giuridica: consenso (art. 6.1.a), che puoi ritirare
            quando vuoi.
          </li>
        </ul>
        <p>
          Il profilo nasce dalle tue risposte con regole fisse, spiegate nella pagina <a href="/termini#calcolo">Condizioni e trasparenza</a>. È
          una profilazione che chiedi tu, serve solo a mostrarti il risultato e non produce decisioni con effetti giuridici su di te. Per
          migliorare il calcolo possiamo usare le risposte in forma aggregata e anonima, senza email.
        </p>
      </Parte>

      <Parte titolo="Minori">
        <p>
          In Italia chi ha almeno 14 anni può acconsentire da sé ai servizi online; sotto i 14 anni serve chi esercita la responsabilità
          genitoriale (art. 2-quinquies del Codice privacy). Per questo l&apos;email la chiediamo solo a chi
          conferma di avere almeno 14 anni. Chi ne ha meno sceglie «Continua senza email»: risposte e profilo restano sul suo dispositivo e non ci
          arriva nessun dato. Se scopri che un minore di 14 anni ha lasciato la sua email, entrando con quella email in{" "}
          <a href="/profilo">Il mio profilo</a> si cancella tutto subito. Anche le statistiche, sotto i 14 anni, vanno rifiutate.
        </p>
      </Parte>

      <Parte titolo="A chi affidiamo i dati">
        <ul>
          <li>Vercel Inc., che ospita il sito e, se le accetti, misura le statistiche sulle visite;</li>
          <li>Supabase Inc., database e accesso con email, con i dati in un centro dati nell&apos;Unione europea;</li>
          <li>Google Ireland Ltd. (Gmail) o Resend, per inviare le email.</li>
        </ul>
        <p>
          Alcuni fornitori hanno sede negli Stati Uniti: i trasferimenti si basano sull&apos;EU-U.S. Data Privacy Framework o sulle clausole
          contrattuali standard della Commissione europea. Non vendiamo né cediamo dati.
        </p>
      </Parte>

      <Parte titolo="Per quanto tempo">
        <ul>
          <li>Profili salvati: finché non li cancelli; dopo 24 mesi senza aprirli si cancellano da soli.</li>
          <li>Account: finché non lo cancelli; dopo 24 mesi senza entrare si cancella da solo. Se chiedi il link e non entri mai, dopo 30 giorni.</li>
          <li>Email che ci scrivi: finché servono a risponderti.</li>
          <li>Dati tecnici: pochi giorni, secondo il fornitore di hosting; impronte contro gli abusi: un giorno.</li>
          <li>Scelta sui cookie: 6 mesi, poi te la chiediamo di nuovo.</li>
        </ul>
      </Parte>

      <Parte titolo="I tuoi diritti">
        <p>
          Puoi vedere, correggere, cancellare, limitare, portare con te i tuoi dati, opporti e revocare un consenso (artt. 15-22 GDPR). Scrivi a{" "}
          {mail}: rispondiamo entro un mese. Profili e account li cancelli da solo, subito, entrando con la tua email in <a href="/profilo">Il mio profilo</a>. Puoi fare
          reclamo al Garante per la protezione dei dati personali: <a href="https://www.garanteprivacy.it">garanteprivacy.it</a>.
        </p>
      </Parte>

      <section id="cookie" className="scroll-mt-24">
        <Parte titolo="Cookie e memoria del browser">
          <ul>
            <li>
              <strong>Risposte in corso</strong>, nella memoria locale del browser, per fermarti e riprendere. Si cancellano con «Ricomincia da
              capo» o dalle impostazioni del browser.
            </li>
            <li>
              <strong>Profili aperti</strong>, nella memoria locale del browser: il link ai profili che apri (al massimo dieci), per ritrovarli in
              «Il mio profilo». Restano solo su questo dispositivo; li togli con «Togli da questo dispositivo» o dalle impostazioni del browser.
            </li>
            <li>
              <strong>Accesso</strong>: cookie tecnici di sessione, se entri con la tua email, finché non esci.
            </li>
            <li>
              <strong>La tua scelta sui cookie</strong>, nella memoria locale del browser, per non chiedertela a ogni pagina. Dura 6 mesi.
            </li>
            <li>
              <strong>Statistiche</strong> (Vercel Web Analytics e Speed Insights), solo con il tuo consenso: non salvano cookie sul dispositivo e
              contano le visite in forma aggregata.
            </li>
            <li>
              <strong>Pubblicità e marketing</strong>: non li usiamo. Se un giorno li aggiungeremo, te lo chiederemo prima con una scelta a
              parte, e non useremo mai pubblicità basata sul profilo per chi è minorenne.
            </li>
          </ul>
          <p>
            Gli strumenti tecnici non chiedono consenso; le statistiche sì. Al primo accesso il banner ti fa scegliere tra «Accetta», «Rifiuta»
            e «Personalizza», con lo stesso peso; chiudendolo con la × rifiuti (Linee guida del Garante del 10 giugno 2021). Puoi cambiare
            idea quando vuoi da qui o dal fondo di ogni pagina:
          </p>
          <p>
            <PreferenzeCookie
              className="rounded-pill border-2 border-ink bg-surface-raised px-5 py-2 text-[16px] font-extrabold"
              testo="Cambia le preferenze sui cookie"
            />
          </p>
        </Parte>
      </section>
    </PaginaLegale>
  );
}
