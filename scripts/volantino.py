"""Costruisce i volantini A5 fronte e retro con il QR code verso il sito: medie, superiori, università.

Due stili: «domanda» mette sul fronte la prima domanda vera del questionario e il QR apre /questionario;
«mano» chiede di alzare la mano e il QR apre la home. I dati, con la fonte, sono in VERSIONI.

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


def qr_uri(url):
    buf = io.BytesIO()
    segno.make(url, error="m", micro=False).save(buf, kind="svg", border=4, dark="#1e1b18", light="#ffffff", xmldecl=False, omitsize=True)
    return "data:image/svg+xml;base64," + base64.b64encode(buf.getvalue()).decode()


QUESTIONARIO = INDIRIZZO + "/questionario"
QR, QR_QUESTIONARIO = qr_uri(INDIRIZZO), qr_uri(QUESTIONARIO)

font = "".join(
    f"@font-face{{font-family:Nunito;font-weight:{p};src:url({dati(f'public/fonts/nunito-latin-{p}-normal.woff', 'font/woff')})}}"
    for p in (400, 700, 800)
)

# Omini del fronte: quello base alza la mano (maglietta scura), l'altro tiene le braccia giù.
base = (RADICE / "public/brand/omini/omino-base.svg").read_text()
base = re.sub(r"<ellipse[^>]*/>", "", base)
SU = base.replace('fill="#FFFFFF" stroke="#1E1B18" stroke-width="5"', 'fill="#1E1B18" stroke="#1E1B18" stroke-width="5"')
GIU = re.sub(r'<path d="M104 30[^>]*/>', "", base)
GIU = GIU.replace("M83 68 Q97 60 99 40", "M83 68 Q89 84 84 98").replace('cx="99" cy="40"', 'cx="84" cy="98"')
if len({base, SU, GIU}) != 3 or "M104 30" in GIU or "Q97 60" in GIU:
    sys.exit("omino-base.svg è cambiato: aggiorna SU e GIU")

# I dati si controllano alla fonte prima di ogni ristampa.
VERSIONI = {
    "medie": dict(
        su=4, totale=10, titolo="Alzi la mano chi farebbe un’altra scelta.",
        dato="4 diplomati su 10 cambierebbero<br>scuola o indirizzo.", spinta="Tu sei ancora in tempo.",
        fonte="Fonte: AlmaDiploma, Esiti a distanza dei diplomati, 2026. Diplomati 2024 intervistati a un anno dal diploma: 41,0%.",
        prima="Prima di scegliere le superiori.", genitori=True, errore="Un anno nella scuola sbagliata costa molto di più."),
    "superiori": dict(
        su=1, totale=4, titolo="Alzi la mano chi ha lasciato l’università.",
        dato="1 studente su 4 abbandona<br>gli studi.", problema="1 studente su 4<br>lascia l’università.", spinta="Tu sei ancora in tempo.",
        fonte="Fonte: ANVUR, Rapporto sul sistema della formazione superiore e della ricerca, 2026, p. 25.",
        prima="Prima di scegliere cosa fare dopo il diploma.", genitori=True, errore="Un anno nel corso sbagliato costa molto di più."),
    "universita": dict(
        su=1, totale=4, titolo="Alzi la mano chi farebbe un’altra scelta.",
        dato="1 laureato su 4 cambierebbe<br>corso o ateneo.", spinta="E tu, sai che lavoro ti somiglia?",
        fonte="Fonte: AlmaLaurea, Rapporto 2026 sui percorsi di laurea. Laureati 2025: 24,0%.",
        prima="Prima del prossimo esame, o del primo colloquio.", genitori=False, errore="Un anno nel corso sbagliato costa molto di più."),
}

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Nunito;color:#1e1b18;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.foglio{position:relative;overflow:hidden;background:#fffcf5;break-after:page}
.foglio.fronte{background:#ffd23f}
.foglio:last-child{break-after:auto}
.area{position:absolute;width:148mm;height:210mm;padding:11mm}
a{color:inherit;text-decoration:none}
h1{font-weight:800;font-size:43pt;line-height:1;letter-spacing:-.03em}
.omini{position:absolute;left:9mm;right:9mm;top:61mm;height:63mm;display:grid;justify-items:center;align-items:end}
.omini svg{display:block}
.dieci{grid-template-columns:repeat(5,1fr)}.dieci svg{height:30.5mm}
.quattro{grid-template-columns:repeat(4,1fr)}.quattro svg{height:60mm;margin:0 -8mm}
.dato{position:absolute;left:11mm;right:11mm;top:128mm;font-weight:800;font-size:22pt;line-height:1.12;letter-spacing:-.015em}
.basso{position:absolute;left:11mm;bottom:17mm;width:66mm}
.spinta{font-weight:800;font-size:27pt;line-height:1.05;letter-spacing:-.02em}
.nome{font-weight:700;font-size:12pt;margin-top:4mm}
.qr{position:absolute;right:11mm;bottom:17mm;width:46mm;background:#fff;border-radius:4mm;padding:1mm 1mm 3mm;text-align:center}
.qr img{display:block;width:100%}
.qr b{display:block;font-weight:800;font-size:13pt;line-height:1.1}
.fonte{position:absolute;left:11mm;right:11mm;bottom:8mm;font-size:6.5pt;line-height:1.3}
h2{font-weight:800;font-size:37pt;line-height:1.16;letter-spacing:-.025em}
.evidenzia{position:relative;z-index:0;white-space:nowrap}
.evidenzia::before{content:'';position:absolute;z-index:-1;inset:.2em -.1em .06em;background:#ffd23f;border-radius:.13em}
.prima{font-size:15pt;line-height:1.3;margin-top:4mm}
ol{list-style:none;margin-top:10mm}
li{display:grid;grid-template-columns:13mm 1fr;gap:5mm;align-items:center;font-size:19pt;line-height:1.2;margin-bottom:6mm}
li b{font-weight:800;display:block}
li i{font-style:normal;font-weight:800;font-size:19pt;width:13mm;height:13mm;border:.7mm solid #1e1b18;border-radius:50%;display:flex;align-items:center;justify-content:center}
.prezzo{position:absolute;left:11mm;right:11mm;bottom:40mm;background:#ffd23f;border-radius:4.5mm;padding:5mm 6mm;display:grid;grid-template-columns:auto 1fr;gap:6mm;align-items:center}
.prezzo strong{font-weight:800;font-size:41pt;line-height:1;letter-spacing:-.03em;white-space:nowrap}
.prezzo p{font-size:11.5pt;line-height:1.3}
.piede{position:absolute;left:11mm;right:11mm;bottom:10mm;display:grid;grid-template-columns:1fr 25mm;gap:6mm;align-items:end;font-size:8.2pt;line-height:1.4}
.piede img{width:25mm;display:block}
.piede p+p{margin-top:1.5mm}
"""


# Stile «domanda»: la prima domanda e le risposte si leggono dal questionario, così restano uguali al sito.
domande = json.loads((RADICE / "data/percorso/domande.json").read_text())
PRIMA = domande["domande"][domande["comuni"][0]["domande"][0]]
SCELTE = ["spo", "cuc", "ani", "art", "asc", "cos"]
testi = {o["id"]: o["testo"] for o in PRIMA["opzioni"]}

# I primi tre lavori e i perché del profilo di esempio (/profilo/esempio): da ricontrollare se cambia il questionario.
ESEMPIO = [
    ("Medico", "medico", "Per te conta aiutare gli altri."),
    ("Psicologo", "psicologo", "Ascolti un amico che sta male."),
    ("Psicoterapeuta", None, "Ti vedi in ospedale o in ambulatorio."),
]

CSS_DOMANDA = """
.fila{display:flex;justify-content:space-between;margin:-3mm -3mm 0}
.fila svg{display:block;height:19mm}
.fila.poche{justify-content:flex-start;gap:3mm}.fila.poche svg{height:22mm}
.problema{font-weight:800;font-size:23pt;line-height:1.08;letter-spacing:-.025em;margin-top:2mm}
.scheda{background:#fff;border-radius:4.5mm;padding:4mm 6mm 5mm;margin-top:5mm}
.scheda small{display:block;font-weight:700;font-size:10.5pt}
.scheda h1{font-size:25pt;line-height:1.08;letter-spacing:-.02em;margin:.5mm 0 3.5mm}
.scelte{display:grid;grid-template-columns:1fr 1fr;gap:3mm 5mm}
.scelte span{display:grid;grid-template-columns:5.5mm 1fr;gap:2.5mm;align-items:start;font-size:11pt;line-height:1.22}
.scelte span::before{content:'';width:5.5mm;height:5.5mm;border:.6mm solid #1e1b18;border-radius:1.3mm}
.domanda .qr{width:44mm}
.domanda .qr b{font-size:12pt}
.domanda .spinta{font-size:31pt}
.domanda .sotto{font-weight:700;font-size:13pt;margin-top:2.5mm}
.domanda .nome{margin-top:3mm}
.retro h2{font-size:34pt}
.esempio{border:.7mm solid #1e1b18;border-radius:4.5mm;background:#fff;margin-top:6mm;padding:0 6mm 2.5mm}
.voce{display:grid;grid-template-columns:11mm 1fr 19mm;gap:4mm;align-items:center;height:24.5mm;border-bottom:.3mm solid #e6dfd3}
.voce i{font-style:normal;font-weight:800;font-size:16pt;width:11mm;height:11mm;border-radius:50%;background:#1e1b18;color:#fff;display:flex;align-items:center;justify-content:center}
.voce b{display:block;font-weight:800;font-size:19pt;line-height:1.15}
.voce p{font-size:11pt;line-height:1.3}
.voce img{height:22mm;justify-self:end}
.nota{font-size:8.5pt;margin-top:2.5mm;color:#5e5850}
"""


def html_domanda(v, b):
    alzati = (1, 3, 5, 9) if v["totale"] == 10 else (2,)
    omini = "".join(SU if i in alzati else GIU for i in range(v["totale"]))
    scelte = "".join(f"<span>{testi[i]}</span>" for i in SCELTE)
    voci = "".join(
        f'<div class="voce"><i>{n}</i><div><b>{nome}</b><p>{perche}</p></div>'
        + (f'<img src="{dati(f"public/brand/omini/omino-{omino}.svg", "image/svg+xml")}" alt="">' if omino else "") + "</div>"
        for n, (nome, omino, perche) in enumerate(ESEMPIO, 1))
    minori = "Da 14 anni si risponde da soli, prima serve l’accordo di un genitore. " if v["genitori"] else ""
    return f"""<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Volantino Chi Sarò Da Grande</title><style>{font}
@page{{size:{L + 2 * b}mm {A + 2 * b}mm;margin:0}}{CSS}{CSS_DOMANDA}
.foglio{{width:{L + 2 * b}mm;height:{A + 2 * b}mm}}.area{{left:{b}mm;top:{b}mm}}</style></head><body>
<section class="foglio fronte domanda"><div class="area">
<div class="fila {'' if v['totale'] == 10 else 'poche'}">{omini}</div>
<p class="problema">{v.get('problema', v['dato'])}</p>
<div class="scheda"><small>Domanda 1 di 100</small><h1>{PRIMA['testo']}</h1><div class="scelte">{scelte}</div></div>
<div class="basso"><p class="spinta">Le altre 99<br>sono qui.</p><p class="sotto">Rispondere è gratis.</p><p class="nome">Chi Sarò Da Grande</p></div>
<a class="qr" href="{QUESTIONARIO}"><img src="{QR_QUESTIONARIO}" alt="QR code verso il questionario"><b>Inquadra e continua</b></a>
<p class="fonte">{v['fonte']}<br>Il profilo con i risultati costa 9,99 €. {minori}</p>
</div></section>
<section class="foglio retro"><div class="area">
<h2>Alla fine vedi i lavori che <span class="evidenzia">ti somigliano.</span></h2>
<div class="esempio">{voci}<p class="nota">Dal profilo di Luca, persona inventata. Il tuo parte dalle tue risposte, tra {LAVORI} lavori.</p></div>
<div class="prezzo"><strong>9,99 €</strong><p>{'<b>Per i genitori.</b> ' if v['genitori'] else ''}Il profilo con i risultati si paga una volta sola, quanto una pizza e una bibita. {v['errore']}</p></div>
<div class="piede"><div><p>{minori}Paga solo un adulto. Il questionario non è un test psicologico e non è offerto da uno psicologo.</p>
<p><b>Alessio Peretti, Genova</b> · <a href="mailto:{EMAIL}">{EMAIL}</a><br><a href="{INDIRIZZO}"><b>{VISIBILE}</b></a></p></div>
<a href="{QUESTIONARIO}"><img src="{QR_QUESTIONARIO}" alt="QR code verso il questionario"></a></div>
</div></section></body></html>"""


def html(v, b):
    omini = SU * v["su"] + GIU * (v["totale"] - v["su"])
    if v["totale"] == 10:  # mani alzate sparse, come in una classe
        omini = "".join(SU if i in (1, 3, 5, 9) else GIU for i in range(10))
    elif v["totale"] == 4:
        omini = GIU + GIU + SU + GIU
    minori = "Da 14 anni si risponde da soli, prima serve l’accordo di un genitore. " if v["genitori"] else ""
    return f"""<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Volantino Chi Sarò Da Grande</title><style>{font}
@page{{size:{L + 2 * b}mm {A + 2 * b}mm;margin:0}}{CSS}
.foglio{{width:{L + 2 * b}mm;height:{A + 2 * b}mm}}.area{{left:{b}mm;top:{b}mm}}</style></head><body>
<section class="foglio fronte"><div class="area">
<h1>{v['titolo']}</h1>
<div class="omini {'dieci' if v['totale'] == 10 else 'quattro'}">{omini}</div>
<p class="dato">{v['dato']}</p>
<div class="basso"><p class="spinta">{v['spinta']}</p><p class="nome">Chi Sarò Da Grande</p></div>
<a class="qr" href="{INDIRIZZO}"><img src="{QR}" alt="QR code verso {VISIBILE}"><b>Inquadra e inizia</b></a>
<p class="fonte">{v['fonte']}</p>
</div></section>
<section class="foglio"><div class="area">
<h2>Scopri quali lavori <span class="evidenzia">ti somigliano.</span></h2>
<p class="prima">{v['prima']}</p>
<ol>
<li><i>1</i><span><b>Rispondi a 100 domande.</b> È gratis.</span></li>
<li><i>2</i><span><b>Vedi i lavori più vicini a te</b> Tra {LAVORI}, con il perché.</span></li>
<li><i>3</i><span><b>Scopri come arrivarci</b> Da dove sei oggi.</span></li>
</ol>
<div class="prezzo"><strong>9,99 €</strong><p>{'<b>Per i genitori.</b> ' if v['genitori'] else ''}Il profilo con i risultati si paga una volta sola, quanto una pizza e una bibita. {v['errore']}</p></div>
<div class="piede"><div><p>{minori}Paga solo un adulto. Il questionario non è un test psicologico e non è offerto da uno psicologo.</p>
<p><b>Alessio Peretti, Genova</b> · <a href="mailto:{EMAIL}">{EMAIL}</a><br><a href="{INDIRIZZO}"><b>{VISIBILE}</b></a></p></div>
<a href="{INDIRIZZO}"><img src="{QR}" alt="QR code verso {VISIBILE}"></a></div>
</div></section></body></html>"""


def chrome():
    for c in (os.environ.get("CHROME"), "google-chrome", "chromium", "/opt/pw-browsers/chromium",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"):
        if c and (trovato := shutil.which(c)):
            return trovato
    sys.exit("Chrome non trovato: indica il percorso con CHROME=...")


def pdf(nome, v, b, pagina_html):
    with tempfile.TemporaryDirectory() as t:
        pagina, grezzo = pathlib.Path(t, "v.html"), pathlib.Path(t, "v.pdf")
        pagina.write_text(pagina_html(v, b))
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
for stile, pagina_html in (("domanda", html_domanda), ("mano", html)):
    for nome, v in VERSIONI.items():
        pdf(f"{stile}-{nome}-email.pdf", v, 0, pagina_html)
        pdf(f"{stile}-{nome}-tipografia.pdf", v, ABBONDANZA, pagina_html)
for nome, url in (("qr-sito", INDIRIZZO), ("qr-questionario", QUESTIONARIO)):
    q = segno.make(url, error="m", micro=False)
    q.save(str(USCITA / f"{nome}.svg"), border=4, dark="#1e1b18", light="#ffffff")
    q.save(str(USCITA / f"{nome}.png"), scale=40, border=4, dark="#1e1b18", light="#ffffff")
print("volantini con QR verso", INDIRIZZO, "e", QUESTIONARIO)
