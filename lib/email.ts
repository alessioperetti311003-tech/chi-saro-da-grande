// Invio di email tramite Resend (https://resend.com), senza librerie: una sola chiamata HTTP.
// Variabili: RESEND_API_KEY e EMAIL_MITTENTE. Se mancano, le funzioni non inviano nulla e lo dicono.
import { emailAttive } from "@/lib/servizi";

export async function inviaEmail(x: { a: string; oggetto: string; testo: string; html: string; rispondiA?: string }) {
  if (!emailAttive()) return { ok: false, motivo: "email non configurate" };
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_MITTENTE,
      to: [x.a],
      subject: x.oggetto,
      text: x.testo,
      html: x.html,
      ...(x.rispondiA ? { reply_to: x.rispondiA } : {}),
    }),
  });
  return { ok: r.ok, motivo: r.ok ? "" : `Resend ${r.status}` };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// Un'email semplice con i colori del sito: titolo, paragrafi, un pulsante.
export function modello(x: { titolo: string; paragrafi: string[]; pulsante?: { testo: string; url: string }; elenco?: string[] }) {
  const html = `<!doctype html><html lang="it"><body style="margin:0;background:#FFFCF5;font-family:Nunito,Arial,sans-serif;color:#1E1B18">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-weight:800;font-size:16px;margin:0 0 24px">Chi Sarò <span style="background:#FFD23F;border-radius:6px;padding:0 4px">Da Grande</span></p>
<h1 style="font-size:26px;line-height:32px;margin:0 0 16px">${esc(x.titolo)}</h1>
${x.paragrafi.map((p) => `<p style="font-size:16px;line-height:24px;color:#5E5850;margin:0 0 14px">${esc(p)}</p>`).join("")}
${x.elenco ? `<ol style="font-size:16px;line-height:26px;padding-left:20px;margin:0 0 18px">${x.elenco.map((e) => `<li><strong>${esc(e)}</strong></li>`).join("")}</ol>` : ""}
${x.pulsante ? `<p style="margin:24px 0"><a href="${esc(x.pulsante.url)}" style="display:inline-block;background:#FFD23F;color:#1E1B18;border:2px solid #1E1B18;border-radius:999px;padding:12px 22px;font-weight:800;text-decoration:none">${esc(x.pulsante.testo)}</a></p>` : ""}
<p style="font-size:13px;line-height:20px;color:#5E5850;border-top:1px dashed #1E1B18;padding-top:14px;margin-top:28px">Chi Sarò Da Grande · Parti dalla fine. Hai ricevuto questa email perché l'hai chiesta tu sul sito.</p>
</div></body></html>`;
  const testo = [x.titolo, "", ...x.paragrafi, ...(x.elenco ?? []).map((e, i) => `${i + 1}. ${e}`), ...(x.pulsante ? ["", `${x.pulsante.testo}: ${x.pulsante.url}`] : [])].join("\n");
  return { html, testo };
}
