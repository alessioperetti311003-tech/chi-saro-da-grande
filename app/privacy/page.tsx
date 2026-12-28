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
          <li>Per il questionario ti chiediamo solo l&apos;email, per mandarti il profilo e farti rientrare. Niente nome, foto o posizione.</li>
          <li>Nome, cognome e telefono li chiediamo solo a chi prenota una consulenza.</li>
          <li>Mentre rispondi, le risposte restano sul tuo dispositivo. Arrivano a noi quando finisci: le prime 20, e le altre se prepari la consulenza.</li>
          <li>Niente pubblicità e niente cookie di profilazione. Le statistiche sulle visite, anonime e senza cookie, partono solo se le accetti nel banner.</li>
          <li>Sotto i 14 anni serve che un genitore sia d&apos;accordo. Puoi cancellare tutto quando vuoi.</li>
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
            <strong>Pagamento</strong>, se prenoti la consulenza: email, importo, data e codice della transazione. I dati della carta li
            tratta Stripe e non passano dal sito. Basi giuridiche: contratto e obblighi fiscali (art. 6.1.b e 6.1.c).
          </li>
          <li>
            <strong>Consulenza di orientamento</strong>, se la prenoti: nome, cognome, email, telefono, data e ora, eventuali note e il collegamento
            con il tuo profilo, che chi tiene la consulenza vede per intero, per organizzarla e svolgerla. Base giuridica: contratto (art. 6.1.b). La videochiamata non viene registrata.
          </li>
          <li>
            <strong>Proposte con «Contribuisci»</strong>: solo quello che scrivi, in un archivio privato che vede il team. Base giuridica:
            legittimo interesse a migliorare le schede (art. 6.1.f).
          </li>
          <li>
            <strong>Recesso</strong>, se lo chiedi: nome, email, contratto, riferimento, messaggio, data e ora, per gestirlo e mandarti la
            ricevuta. Base giuridica: obbligo di legge (art. 6.1.c).
          </li>
          <li>
            <strong>Dati tecnici di navigazione</strong> (indirizzo IP, browser, pagine richieste), registrati dal servizio che ospita il sito
            per farlo funzionare e proteggerlo. Per fermare gli invii ripetuti (per esempio troppe email in un&apos;ora) salviamo per un giorno
            solo un&apos;impronta cifrata dell&apos;indirizzo IP o dell&apos;email, che non permette di risalire a chi sei. Base giuridica:
            legittimo interesse alla sicurezza (art. 6.1.f).
          </li>
          <li>
            <strong>Statistiche sulle visite</strong>, solo se le accetti: quali pagine si aprono, da quale tipo di dispositivo e paese, quanto
            è veloce il sito, e alcuni passaggi (questionario iniziato, finito, prenotazione avviata). Usiamo Vercel Web Analytics e Speed Insights,
            che non usano cookie e non riconoscono la stessa persona da un giorno all&apos;altro. Le pagine del profilo, dell&apos;accesso e della
            consulenza sono escluse, e dagli indirizzi togliamo i codici personali. Base giuridica: consenso (art. 6.1.a), che puoi ritirare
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
          genitoriale (art. 2-quinquies del Codice privacy). Per questo, prima di iniziare, chiediamo di confermare di avere almeno 14 anni
          oppure che un genitore sia d&apos;accordo. Il pagamento è riservato ai maggiorenni.
        </p>
      </Parte>

      <Parte titolo="A chi affidiamo i dati">
        <ul>
          <li>Vercel Inc., che ospita il sito e, se le accetti, misura le statistiche sulle visite;</li>
          <li>Supabase Inc., database e accesso con email, con i dati in un centro dati nell&apos;Unione europea;</li>
          <li>Google Ireland Ltd. (Gmail) o Resend, per inviare le email;</li>
          <li>GitHub Inc., archivio privato delle proposte;</li>
          <li>Stripe Payments Europe Ltd., per i pagamenti, come titolare autonomo dei dati di pagamento;</li>
          <li>Google Ireland Ltd. (Google Meet), per le videochiamate delle consulenze.</li>
        </ul>
        <p>
          Alcuni fornitori hanno sede negli Stati Uniti: i trasferimenti si basano sull&apos;EU-U.S. Data Privacy Framework o sulle clausole
          contrattuali standard della Commissione europea. Non vendiamo né cediamo dati.
        </p>
      </Parte>

      <Parte titolo="Per quanto tempo">
        <ul>
          <li>Profili salvati: finché non li cancelli; se non li apri per 24 mesi, li cancelliamo noi.</li>
          <li>Pagamenti: 10 anni, per gli obblighi fiscali (art. 2220 del Codice civile).</li>
          <li>Prenotazioni delle consulenze: 24 mesi dopo la consulenza, salvo i dati di pagamento.</li>
          <li>Dichiarazioni di recesso: 10 anni, per la prescrizione ordinaria (art. 2946 del Codice civile).</li>
          <li>Proposte: finché servono a migliorare le schede. Dati tecnici: pochi giorni, secondo il fornitore di hosting; impronte contro gli abusi: un giorno.</li>
          <li>Scelta sui cookie: 6 mesi, poi te la chiediamo di nuovo.</li>
        </ul>
      </Parte>

      <Parte titolo="I tuoi diritti">
        <p>
          Puoi vedere, correggere, cancellare, limitare, portare con te i tuoi dati, opporti e revocare un consenso (artt. 15-22 GDPR). Scrivi a{" "}
          {mail}: rispondiamo entro un mese. I profili li puoi cancellare anche da solo in <a href="/profilo">Il mio profilo</a>. Puoi fare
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
            <li>
              <strong>Pagamento</strong>: sulle pagine di Stripe valgono i suoi cookie di sicurezza (
              <a href="https://stripe.com/it/legal/cookies-policy">informativa di Stripe</a>).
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
