"""Costruisce i volantini A5 fronte e retro con il QR code verso il sito: medie, superiori, università e uno per tutti.

Parlano sempre allo studente (13-25 anni). Per l'università c'è anche la locandina A3 da appendere.

Il fronte parte dal problema (dato con fonte), il retro mette una pizza e una bibita accanto a quello che si ha gratis.
Lo leggono anche minori: l'invito è a rispondere gratis, il prezzo è un'informazione. Mai «compra» o «fattelo pagare»
(Codice del consumo, art. 26, lett. e), mai promesse di risultato.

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
    segno.make(url, error="q", micro=False).save(buf, kind="svg", border=4, dark="#1e1b18", light="#ffffff", xmldecl=False, omitsize=True)
    return "data:image/svg+xml;base64," + base64.b64encode(buf.getvalue()).decode()


QR = qr_uri(INDIRIZZO)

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
MEDIE = dict(
    su=(1, 3, 5, 9), totale=10, titolo="Alzi la mano chi farebbe un’altra scelta.",
    dato="4 diplomati su 10 cambierebbero<br>scuola o indirizzo.", spinta="Tu sei ancora in tempo.",
    fonte="Fonte: AlmaDiploma, Esiti a distanza dei diplomati, 2026. Diplomati 2024 intervistati a un anno dal diploma: 41,0%.",
    bivi=["Che superiori scelgo?"], minori=True)
VERSIONI = {
    "medie": MEDIE,
    "superiori": dict(
        su=(2,), totale=4, titolo="Alzi la mano chi ha lasciato l’università.",
        dato="1 studente su 4 abbandona<br>gli studi.", spinta="Tu sei ancora in tempo.",
        fonte="Fonte: ANVUR, Rapporto sul sistema della formazione superiore e della ricerca, 2026, p. 25.",
        bivi=["Che faccio dopo il diploma?"], minori=True),
    "universita": dict(
        su=(2,), totale=4, titolo="Alzi la mano chi farebbe un’altra scelta.",
        dato="1 laureato su 4 cambierebbe<br>corso o ateneo.", spinta="E tu, sai che lavoro ti somiglia?",
        fonte="Fonte: AlmaLaurea, Rapporto 2026 sui percorsi di laurea. Laureati 2025: 24,0%.",
        bivi=["E dopo, che lavoro faccio?"], minori=False),
    "studenti": MEDIE | dict(bivi=["Che superiori scelgo?", "Che università faccio?", "Che lavoro faccio?"]),
}

# L'offerta, dal 28 dicembre 2026: 20 domande e anteprima gratis, altre 80 domande dopo la prenotazione, profilo completo compreso nella consulenza.
# «gratis» è la riserva se il commercialista non conferma: OFFERTA=gratis python3 scripts/volantino.py
OFFERTE = {
    "consulenza": dict(
        riquadro="Un’anteprima<br>del tuo profilo",
        testo="<b>Parti da 20 domande, gratis.</b><br>Il profilo completo è nella consulenza di 45 minuti, 29,99 €.",
        fronte="Le prime 20 domande e l’anteprima sono gratis. Il profilo completo è compreso nella consulenza, 29,99 €."),
    "gratis": dict(
        riquadro="I lavori che ti somigliano<br>e come arrivarci",
        testo="<b>Parti da 100 domande, gratis.</b><br>La consulenza di 45 minuti è facoltativa, 29,99 €.",
        fronte="Questionario e profilo sono gratis. La consulenza è facoltativa, 29,99 €."),
}
OFFERTA = OFFERTE[os.environ.get("OFFERTA", "consulenza")]
AVVERTENZA = re.search(r'AVVERTENZA_BREVE =\s*"([^"]+)"', (RADICE / "lib/avvertenza.ts").read_text()).group(1)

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
.fonte{position:absolute;left:11mm;right:11mm;bottom:5.5mm;font-size:6.5pt;line-height:1.3}
h2{font-weight:800;font-size:32pt;line-height:1.08;letter-spacing:-.025em}
h2+h2{margin-top:4mm}
.evidenzia{position:relative;z-index:0;white-space:nowrap}
.evidenzia::before{content:'';position:absolute;z-index:-1;inset:.12em -.1em 0;background:#ffd23f;border-radius:.13em}
.confronto{position:absolute;left:11mm;right:11mm;top:76mm;height:62mm;display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.confronto div{border:.7mm solid #1e1b18;border-radius:4.5mm;background:#fff;padding:4mm 3mm;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
.confronto .futuro{background:#ffd23f}
.confronto svg,.confronto img{height:29mm;display:block}
.confronto p{font-weight:700;font-size:12pt;line-height:1.2}
.confronto strong{font-weight:800;font-size:31pt;line-height:1;letter-spacing:-.03em;white-space:nowrap}
.bivi{position:absolute;left:11mm;right:11mm;top:144mm;display:flex;justify-content:space-between}
.bivi span{border:.5mm solid #1e1b18;border-radius:99mm;padding:1.6mm 3.2mm;font-weight:700;font-size:10pt;white-space:nowrap}
.bivi.uno{display:block;font-weight:800;font-size:23pt;line-height:1.1;letter-spacing:-.02em;top:145mm}
.dentro{position:absolute;left:11mm;right:11mm;top:158mm;font-size:12.5pt;line-height:1.35}
.piede{position:absolute;left:11mm;right:11mm;bottom:10mm;display:grid;grid-template-columns:1fr 25mm;gap:6mm;align-items:end;font-size:8.2pt;line-height:1.4}
.piede img{width:25mm;display:block}
.piede p+p{margin-top:1.5mm}
"""


T = 'stroke="#1e1b18" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"'
PIZZA = (
    f'<svg viewBox="0 0 200 124"><circle cx="62" cy="62" r="56" fill="#fff" {T}/><circle cx="62" cy="62" r="41" fill="#ffd23f" stroke="#1e1b18" stroke-width="4"/>'
    '<path d="M62 21V103M26.500 41.500L97.500 82.500M26.500 82.500L97.500 41.500" stroke="#1e1b18" stroke-width="4" stroke-linecap="round"/>'
    '<g fill="#1e1b18"><circle cx="48" cy="38" r="5"/><circle cx="77" cy="38" r="5"/><circle cx="90" cy="62" r="5"/><circle cx="76" cy="87" r="5"/><circle cx="47" cy="87" r="5"/><circle cx="34" cy="62" r="5"/></g>'
    f'<path d="M166 34L176 5H190" fill="none" {T}/><path d="M140 34H194L186 118H148Z" fill="#fff" {T}/><path d="M145.500 62H188.500L184 114.500H151Z" fill="#ffd23f"/><path d="M140 34H194L186 118H148Z" fill="none" {T}/></svg>'
)


def html(v, b):
    omini = "".join(SU if i in v["su"] else GIU for i in range(v["totale"]))
    bivi = "".join(f"<span>{x}</span>" for x in v["bivi"]) if len(v["bivi"]) > 1 else v["bivi"][0]
    minori = "Se hai meno di 14 anni serve l’accordo di un genitore. Prenota e paga solo un adulto. " if v["minori"] else ""
    return f"""<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Volantino Chi Sarò Da Grande</title><style>{font}
@page{{size:{L + 2 * b}mm {A + 2 * b}mm;margin:0}}{CSS}
.foglio{{width:{L + 2 * b}mm;height:{A + 2 * b}mm}}.area{{left:{b}mm;top:{b}mm}}</style></head><body>
<section class="foglio fronte"><div class="area">
<h1>{v['titolo']}</h1>
<div class="omini {'dieci' if v['totale'] == 10 else 'quattro'}">{omini}</div>
<p class="dato">{v['dato']}</p>
<div class="basso"><p class="spinta">{v['spinta']}</p><p class="nome">Chi Sarò Da Grande</p></div>
<a class="qr" href="{INDIRIZZO}"><img src="{QR}" alt="QR code verso {VISIBILE}"><b>Inquadra e inizia</b></a>
<p class="fonte">{v['fonte']}<br>{OFFERTA['fronte']}<br>{AVVERTENZA}</p>
</div></section>
<section class="foglio"><div class="area">
<h2>Una pizza e una bibita finiscono stasera.</h2>
<h2>Quello che farai nella tua vita, <span class="evidenzia">no.</span></h2>
<div class="confronto"><div>{PIZZA}<p>Una pizza e una bibita</p><strong>circa 12 €</strong></div>
<div class="futuro"><img src="{dati('public/brand/illustrazioni/fiero.svg', 'image/svg+xml')}" alt=""><p>{OFFERTA['riquadro']}</p><strong>Gratis</strong></div></div>
<div class="bivi {'uno' if len(v['bivi']) == 1 else ''}">{bivi}</div>
<p class="dentro">{OFFERTA['testo']}</p>
<div class="piede"><div><p>{minori}{AVVERTENZA} Pizza e bibita: media di 30 città, Altroconsumo su dati Mimit, 2026.</p>
<p><b>Alessio Peretti, Genova</b> · <a href="mailto:{EMAIL}">{EMAIL}</a><br><a href="{INDIRIZZO}"><b>{VISIBILE}</b></a></p></div>
<a href="{INDIRIZZO}"><img src="{QR}" alt="QR code verso {VISIBILE}"></a></div>
</div></section></body></html>"""


def chrome():
    for c in (os.environ.get("CHROME"), "google-chrome", "chromium", "/opt/pw-browsers/chromium",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"):
        if c and (trovato := shutil.which(c)):
            return trovato
    sys.exit("Chrome non trovato: indica il percorso con CHROME=...")


def pdf(nome, v, b):
    with tempfile.TemporaryDirectory() as t:
        pagina, grezzo = pathlib.Path(t, "v.html"), pathlib.Path(t, "v.pdf")
        pagina.write_text(html(v, b))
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
for nome, v in VERSIONI.items():
    pdf(f"volantino-{nome}-schermo.pdf", v, 0)
    pdf(f"volantino-{nome}-tipografia.pdf", v, ABBONDANZA)
# Locandina: il fronte per l'università, da solo e in A3 (stesse proporzioni dell'A5).
w = PdfWriter()
w.add_page(PdfReader(USCITA / "volantino-universita-schermo.pdf").pages[0])
w.pages[0].scale_to(297 * MM, 420 * MM)
w.write(USCITA / "locandina-universita-a3.pdf")
q = segno.make(INDIRIZZO, error="q", micro=False)
q.save(str(USCITA / "qr-sito.svg"), border=4, dark="#1e1b18", light="#ffffff")
q.save(str(USCITA / "qr-sito.png"), scale=40, border=4, dark="#1e1b18", light="#ffffff")
print("volantini con QR verso", INDIRIZZO)
