"""Costruisce il volantino A5 fronte e retro con il QR code verso il sito.

L'indirizzo viene da lib/sito.ts: se cambia il dominio, si aggiorna lì e si rilancia lo script.
Scrive in volantino/: PDF per email e schermo, PDF per la tipografia (3 mm di abbondanza), QR da solo in SVG e PNG.
Uso: pip install segno pypdf, poi python3 scripts/volantino.py [cartella] (serve Chromium o Chrome; CHROME=percorso se non lo trova)
"""
import base64, io, json, os, pathlib, re, shutil, subprocess, sys, tempfile

import segno
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject

RADICE = pathlib.Path(__file__).resolve().parent.parent
USCITA = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else RADICE / "volantino"
MM = 72 / 25.4
L, A, ABBONDANZA = 148, 210, 3

sito = (RADICE / "lib/sito.ts").read_text()
INDIRIZZO = re.search(r'indirizzo: "([^"]+)"', sito).group(1)
EMAIL = re.search(r'email: "([^"]+)"', sito).group(1)
VISIBILE = INDIRIZZO.removeprefix("https://")
carriere = json.loads((RADICE / "data/carriere.json").read_text())
LAVORI, SETTORI = len(carriere), len({c["settore"] for c in carriere})


def dati(percorso, tipo):
    return f"data:{tipo};base64," + base64.b64encode((RADICE / percorso).read_bytes()).decode()


def svg(nome):
    return dati(f"public/brand/{nome}.svg", "image/svg+xml")


qr = segno.make(INDIRIZZO, error="q", micro=False)
buf = io.BytesIO()
qr.save(buf, kind="svg", border=4, dark="#1e1b18", light="#ffffff", xmldecl=False, omitsize=True)
QR = "data:image/svg+xml;base64," + base64.b64encode(buf.getvalue()).decode()

font = "".join(
    f"@font-face{{font-family:Nunito;font-weight:{p};src:url({dati(f'public/fonts/nunito-latin-{p}-normal.woff', 'font/woff')})}}"
    for p in (400, 700, 800)
)
CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Nunito;color:#1e1b18;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.foglio{position:relative;overflow:hidden;background:#fffcf5;break-after:page}
.foglio:last-child{break-after:auto}
.area{position:absolute;width:148mm;height:210mm;padding:11mm}
.evidenzia{position:relative;z-index:0;white-space:nowrap}
.evidenzia::before{content:'';position:absolute;z-index:-1;inset:.2em -.1em .08em;background:#ffd23f;border-radius:.13em}
a{color:inherit;text-decoration:none}
.nome{font-weight:800;font-size:15pt;line-height:1.05;letter-spacing:-.01em}
h1{font-weight:800;font-size:56pt;line-height:1.02;letter-spacing:-.025em;margin-top:7mm}
.sotto{font-size:14pt;line-height:1.35;margin-top:5mm;max-width:112mm}
.prezzo{font-size:10.5pt;margin-top:3mm;color:#5e5850}
.fiero{position:absolute;left:9mm;bottom:12mm;width:66mm}
.qr{position:absolute;right:11mm;bottom:11mm;width:53mm;background:#fff;border:.7mm solid #1e1b18;border-radius:4.5mm;padding:2mm 2mm 3.5mm;text-align:center}
.qr img{display:block;width:100%}
.qr b{display:block;font-weight:800;font-size:13pt;line-height:1.2}
.qr span{display:block;font-weight:700;font-size:7.6pt;margin-top:1mm}
.testa{display:flex;justify-content:space-between;align-items:flex-end;gap:5mm}
.testa img{height:30mm;margin-bottom:-1mm}
h2{font-weight:800;font-size:25pt;line-height:1.08;letter-spacing:-.015em}
.intro{font-size:10.5pt;line-height:1.42;margin-top:4mm}
.passi{list-style:none;margin-top:6mm;border-top:.5mm solid #1e1b18}
.passi li{display:grid;grid-template-columns:40mm 1fr;gap:4mm;padding:2.6mm 0;border-bottom:.3mm solid #e6dfd3}
h3{font-weight:800;font-size:11pt;line-height:1.3}
p,.passi p{font-size:9.6pt;line-height:1.42}
.contatti{position:absolute;left:11mm;right:11mm;bottom:11mm;display:grid;grid-template-columns:1fr 25mm;gap:5mm;align-items:center;background:#fff3c4;border-radius:4.5mm;padding:4mm 4mm 4mm 5mm}
.contatti img{width:25mm;display:block;border-radius:2mm}
.contatti p{margin-top:.8mm}
"""


def html(b):
    return f"""<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Volantino Chi Sarò Da Grande</title><style>{font}
@page{{size:{L + 2 * b}mm {A + 2 * b}mm;margin:0}}{CSS}
.foglio{{width:{L + 2 * b}mm;height:{A + 2 * b}mm}}.area{{left:{b}mm;top:{b}mm}}</style></head><body>
<section class="foglio"><div class="area">
<p class="nome">Chi Sarò Da Grande</p>
<h1>Trova il<br>lavoro che<br>ti <span class="evidenzia">somiglia.</span></h1>
<p class="sotto">Rispondi a 100 domande su cosa ti piace fare e su come vuoi lavorare. Oppure sfoglia {LAVORI} lavori e scopri come ci si arriva.</p>
<p class="prezzo">Rispondere è gratis. Il profilo con i risultati costa 9,99 €.</p>
<img class="fiero" src="{svg('illustrazioni/fiero')}" alt="">
<a class="qr" href="{INDIRIZZO}"><img src="{QR}" alt="QR code verso {VISIBILE}"><b>Inquadra e inizia</b><span>{VISIBILE}</span></a>
</div></section>
<section class="foglio"><div class="area">
<div class="testa"><h2>Per docenti<br>e famiglie</h2><img src="{svg('illustrazioni/esploratore')}" alt=""></div>
<p class="intro">Chi Sarò Da Grande è un sito di orientamento per ragazzi dai 13 ai 25 anni: aiuta a scegliere le superiori, l’università o il primo lavoro.</p>
<ul class="passi">
<li><h3>Il catalogo</h3><p>{LAVORI} lavori in {SETTORI} settori: cosa si fa, come ci si arriva, quanto si guadagna. Ogni scheda cita fonti ufficiali. Gratuito, si può usare anche in classe.</p></li>
<li><h3>Il questionario</h3><p>100 domande in quattro parti, su interessi e modo di lavorare. Rispondere è gratuito e ci si può fermare e riprendere.</p></li>
<li><h3>Cosa si paga</h3><p>Il profilo di orientamento con i risultati costa 9,99 €, una volta sola. La consulenza di 45 minuti in videochiamata è facoltativa e costa 29,99 €. Paga solo un adulto.</p></li>
<li><h3>Età e dati</h3><p>Da 14 anni si risponde da soli, prima serve l’accordo di un genitore. Chiediamo solo l’email, senza pubblicità. Il profilo si può cancellare quando si vuole.</p></li>
<li><h3>Cosa non è</h3><p>Non è una valutazione psicologica e non decide al posto dei ragazzi: è un punto di partenza per parlarne.</p></li>
</ul>
<div class="contatti"><div><h3>Vuoi parlarne nella tua scuola?</h3><p>Scrivi ad Alessio Peretti, Genova<br><a href="mailto:{EMAIL}"><strong>{EMAIL}</strong></a><br><a href="{INDIRIZZO}">{VISIBILE}</a></p></div>
<a href="{INDIRIZZO}"><img src="{QR}" alt="QR code verso {VISIBILE}"></a></div>
</div></section></body></html>"""


def chrome():
    for c in (os.environ.get("CHROME"), "google-chrome", "chromium", "/opt/pw-browsers/chromium",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"):
        if c and (trovato := shutil.which(c)):
            return trovato
    sys.exit("Chrome non trovato: indica il percorso con CHROME=...")


def pdf(nome, b):
    with tempfile.TemporaryDirectory() as t:
        pagina, grezzo = pathlib.Path(t, "v.html"), pathlib.Path(t, "v.pdf")
        pagina.write_text(html(b))
        subprocess.run([chrome(), "--headless", "--no-sandbox", "--no-pdf-header-footer", f"--print-to-pdf={grezzo}", pagina.as_uri()],
                       check=True, capture_output=True)
        w = PdfWriter(clone_from=PdfReader(grezzo))
    if len(w.pages) != 2:
        sys.exit(f"{nome}: {len(w.pages)} pagine invece di 2")
    for p in w.pages:
        alto = float(p.mediabox.height)
        p.bleedbox = p.mediabox
        p.trimbox = RectangleObject((b * MM, alto - (b + A) * MM, (b + L) * MM, alto - b * MM))
    w.add_metadata({"/Title": "Volantino Chi Sarò Da Grande", "/Author": "Chi Sarò Da Grande"})
    w.write(USCITA / nome)


USCITA.mkdir(parents=True, exist_ok=True)
pdf("volantino-a5-email.pdf", 0)
pdf("volantino-a5-tipografia.pdf", ABBONDANZA)
qr.save(str(USCITA / "qr-sito.svg"), border=4, dark="#1e1b18", light="#ffffff")
qr.save(str(USCITA / "qr-sito.png"), scale=40, border=4, dark="#1e1b18", light="#ffffff")
print("volantino con QR verso", INDIRIZZO)
