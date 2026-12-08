// Invio delle email: SMTP (per esempio l'indirizzo Gmail del sito con una «password per le app») oppure Resend.
// Variabili SMTP: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS; facoltativa EMAIL_MITTENTE.
// Variabili Resend: RESEND_API_KEY e EMAIL_MITTENTE. Se non c'è nulla, le funzioni non inviano e lo dicono.
import nodemailer from "nodemailer";
import { smtpAttivo } from "@/lib/servizi";

const mittente = () => process.env.EMAIL_MITTENTE ?? `Chi Sarò Da Grande <${process.env.SMTP_USER ?? ""}>`;

export async function inviaEmail(x: { a: string; oggetto: string; testo: string; html: string; rispondiA?: string; ics?: string }) {
  try {
    if (smtpAttivo()) {
      const porta = Number(process.env.SMTP_PORT ?? 465);
      const posta = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: porta,
        secure: porta === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await posta.sendMail({
        from: mittente(),
        to: x.a,
        subject: x.oggetto,
        text: x.testo,
        html: x.html,
        replyTo: x.rispondiA,
        ...(x.ics ? { icalEvent: { method: "REQUEST", filename: "consulenza.ics", content: x.ics } } : {}),
      });
      return { ok: true, motivo: "" };
    }
    if (process.env.RESEND_API_KEY) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: mittente(),
          to: [x.a],
          subject: x.oggetto,
          text: x.testo,
          html: x.html,
          ...(x.rispondiA ? { reply_to: x.rispondiA } : {}),
          ...(x.ics ? { attachments: [{ filename: "consulenza.ics", content: Buffer.from(x.ics).toString("base64") }] } : {}),
        }),
      });
      return { ok: r.ok, motivo: r.ok ? "" : `Resend ${r.status}` };
    }
    return { ok: false, motivo: "email non configurate" };
  } catch (e) {
    console.error("Invio email non riuscito", e);
    return { ok: false, motivo: "invio non riuscito" };
  }
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// Un'email semplice con i colori del sito: titolo, paragrafi, un elenco, un pulsante.
export function modello(x: { titolo: string; paragrafi: string[]; pulsante?: { testo: string; url: string }; elenco?: string[]; nota?: string }) {
  const html = `<!doctype html><html lang="it"><body style="margin:0;background:#FFFCF5;font-family:Nunito,Arial,sans-serif;color:#1E1B18">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-weight:800;font-size:16px;margin:0 0 24px">Chi Sarò <span style="background:#FFD23F;border-radius:6px;padding:0 4px">Da Grande</span></p>
<h1 style="font-size:26px;line-height:32px;margin:0 0 16px">${esc(x.titolo)}</h1>
${x.paragrafi.map((p) => `<p style="font-size:16px;line-height:24px;color:#5E5850;margin:0 0 14px">${esc(p)}</p>`).join("")}
${x.elenco ? `<ol style="font-size:16px;line-height:26px;padding-left:20px;margin:0 0 18px">${x.elenco.map((e) => `<li><strong>${esc(e)}</strong></li>`).join("")}</ol>` : ""}
${x.pulsante ? `<p style="margin:24px 0"><a href="${esc(x.pulsante.url)}" style="display:inline-block;background:#FFD23F;color:#1E1B18;border:2px solid #1E1B18;border-radius:999px;padding:12px 22px;font-weight:800;text-decoration:none">${esc(x.pulsante.testo)}</a></p>` : ""}
${x.nota ? `<p style="font-size:14px;line-height:21px;color:#5E5850;margin:0 0 14px;border-top:1px solid #E6DFD3;padding-top:12px">${esc(x.nota).replace(/\n/g, "<br>")}</p>` : ""}
<p style="font-size:13px;line-height:20px;color:#5E5850;border-top:1px dashed #1E1B18;padding-top:14px;margin-top:28px">Chi Sarò Da Grande · orientamento dalle medie al lavoro. Hai ricevuto questa email perché hai usato il sito con questo indirizzo.</p>
</div></body></html>`;
  const testo = [x.titolo, "", ...x.paragrafi, ...(x.elenco ?? []).map((e, i) => `${i + 1}. ${e}`), ...(x.pulsante ? ["", `${x.pulsante.testo}: ${x.pulsante.url}`] : []), ...(x.nota ? ["", x.nota] : [])].join("\n");
  return { html, testo };
}
