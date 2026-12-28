import type { Metadata } from "next";
import { PaginaLegale, Parte, Riquadro } from "@/components/legale";
import { SITO } from "@/lib/sito";
import { PreferenzeCookie } from "@/components/cookie";

export const metadata: Metadata = { title: "Privacy e cookie — Chi Sarò Da Grande", alternates: { canonical: "/privacy" } };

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
          <li>Non serve registrarsi. Per il questionario non chiediamo nome, email o altri dati che dicano chi sei.</li>
          <li>Le risposte e il profilo restano nel tuo browser: non arrivano a noi e non li possiamo vedere.</li>
          <li>Niente pubblicità e niente cookie di profilazione. Le statistiche sulle visite, anonime e senza cookie, partono solo se le accetti nel banner.</li>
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
            <strong>Risposte e profilo</strong>: li usa solo il tuo browser, per calcolare e mostrarti il risultato. Il sito non li riceve e non li salva.
          </li>
          <li>
            <strong>Proposte con «Contribuisci»</strong>: solo quello che scrivi, in un archivio privato che vede il team. Base giuridica:
            legittimo interesse a migliorare le schede (art. 6.1.f).
          </li>
          <li>
            <strong>Email che ci scrivi</strong>: indirizzo e messaggio, per risponderti. Base giuridica: la tua richiesta e il legittimo interesse a
            rispondere (art. 6.1.f).
          </li>
          <li>
            <strong>Dati tecnici di navigazione</strong> (indirizzo IP, browser, pagine richieste), registrati dal servizio che ospita il sito
            per farlo funzionare e proteggerlo. Quando invii una proposta, l&apos;indirizzo IP serve per qualche minuto a fermare gli invii ripetuti: non lo
            salviamo. Base giuridica: legittimo interesse alla sicurezza (art. 6.1.f).
          </li>
          <li>
            <strong>Statistiche sulle visite</strong>, solo se le accetti: quali pagine si aprono, da quale tipo di dispositivo e paese, quanto
            è veloce il sito, e alcuni passaggi (questionario iniziato e finito, con la fascia scelta: medie, superiori, università o lavoro). Usiamo Vercel Web Analytics e Speed Insights,
            che non usano cookie e non riconoscono la stessa persona da un giorno all&apos;altro. Le pagine dei profili sono escluse. Base giuridica:
            consenso (art. 6.1.a), che puoi ritirare quando vuoi.
          </li>
        </ul>
        <p>
          Il profilo nasce dalle tue risposte con regole fisse, spiegate nella pagina <a href="/termini#calcolo">Condizioni e trasparenza</a>. Serve solo a
          mostrarti il risultato: nessuno lo usa per decidere qualcosa su di te.
        </p>
      </Parte>

      <Parte titolo="Il link personale">
        <p>
          Se copi il link al tuo profilo, le risposte sono scritte dentro il link, nella parte dopo il simbolo #, che il browser non manda al sito. Il link lo
          hai solo tu: chi lo riceve può vedere il profilo. Se lo mandi con una chat o un&apos;email, passa da quel servizio.
        </p>
      </Parte>

      <Parte titolo="Minori">
        <p>
          Il sito si usa senza darci dati personali, a qualsiasi età. Le statistiche si possono accettare da soli dai 14 anni in su; sotto i 14 anni serve chi
          esercita la responsabilità genitoriale (art. 2-quinquies del Codice privacy). In dubbio, scegli «Rifiuta»: il sito funziona allo stesso modo.
        </p>
      </Parte>

      <Parte titolo="A chi affidiamo i dati">
        <ul>
          <li>Vercel Inc., che ospita il sito e, se le accetti, misura le statistiche sulle visite;</li>
          <li>GitHub Inc., archivio privato delle proposte;</li>
          <li>Google Ireland Ltd. (Gmail), per le email che ci scrivi.</li>
        </ul>
        <p>
          Alcuni fornitori hanno sede negli Stati Uniti: i trasferimenti si basano sull&apos;EU-U.S. Data Privacy Framework o sulle clausole
          contrattuali standard della Commissione europea. Non vendiamo né cediamo dati.
        </p>
      </Parte>

      <Parte titolo="Per quanto tempo">
        <ul>
          <li>Risposte e profili: restano sul tuo dispositivo finché non li cancelli tu o il browser.</li>
          <li>Email che ci scrivi: finché servono a risponderti. Proposte: finché servono a migliorare le schede.</li>
          <li>Dati tecnici: pochi giorni, secondo il fornitore di hosting.</li>
          <li>Scelta sui cookie: 6 mesi, poi te la chiediamo di nuovo.</li>
        </ul>
      </Parte>

      <Parte titolo="I tuoi diritti">
        <p>
          Puoi vedere, correggere, cancellare, limitare, portare con te i tuoi dati, opporti e revocare un consenso (artt. 15-22 GDPR). Scrivi a{" "}
          {mail}: rispondiamo entro un mese. I profili non li abbiamo noi: li cancelli tu in <a href="/profilo">Il mio profilo</a>. Puoi fare
          reclamo al Garante per la protezione dei dati personali: <a href="https://www.garanteprivacy.it">garanteprivacy.it</a>.
        </p>
      </Parte>

      <section id="cookie" className="scroll-mt-24">
        <Parte titolo="Cookie e memoria del browser">
          <ul>
            <li>
              <strong>Risposte in corso</strong>, nella memoria locale del browser, per fermarti e riprendere. Si cancellano da sole
              quando finisci, oppure dalle impostazioni del browser.
            </li>
            <li>
              <strong>Profili salvati</strong>, nella memoria locale del browser: risposte e risultato (al massimo dieci profili), per ritrovarli in «Il mio
              profilo». Restano solo su questo dispositivo; li togli con «Cancella» o dalle impostazioni del browser.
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
