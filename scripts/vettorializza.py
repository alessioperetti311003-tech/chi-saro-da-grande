"""Uso: python3 scripts/vettorializza.py scripts/sorgenti/illustrazioni.png public/brand/illustrazioni

Divide l'immagine 3x2 nelle sei illustrazioni e le converte in SVG a tre colori del marchio.

Fondo esterno trasparente, interni (teste, magliette) bianchi, giallo e inchiostro esatti.
"""
import sys, pathlib, re
import numpy as np, cv2, vtracer
from PIL import Image
from svgelements import SVG, Path, Matrix

SORGENTE = sys.argv[1]
OUT = pathlib.Path(sys.argv[2])
TMP = pathlib.Path(__file__).parent / "tmp"
TMP.mkdir(exist_ok=True)

SCALA = 3
INK, GIALLO, BIANCO = "#1E1B18", "#FFD23F", "#FFFFFF"
RIF = np.array([[253, 250, 243], [26, 26, 24], [254, 212, 75]], dtype=float)  # crema, inchiostro, giallo

RIQUADRI = {  # x0, y0, x1, y1 sull'immagine originale (inclusi)
    "fiero": (107, 58, 502, 458),
    "pensieroso": (603, 59, 946, 451),
    "scala": (1060, 61, 1495, 446),
    "esploratore": (90, 536, 497, 902),
    "idea": (587, 519, 948, 924),
    "gioia": (1074, 541, 1461, 924),
}
MARGINE = 6

orig = np.array(Image.open(SORGENTE).convert("RGB"))


def traccia(maschera, nome):
    """Ricalca una maschera binaria e restituisce i path in coordinate dell'immagine ingrandita."""
    png = TMP / f"{nome}.png"
    svgf = TMP / f"{nome}.svg"
    Image.fromarray(np.where(maschera, 0, 255).astype(np.uint8)).save(png)
    cfg = vtracer.Config.bw()
    cfg.mode = "spline"
    cfg.filter_speckle = 12
    cfg.corner_threshold = 70
    cfg.length_threshold = 5.0
    cfg.splice_threshold = 45
    cfg.path_precision = 2
    cfg.convert_file(str(png), str(svgf))
    doc = SVG.parse(str(svgf))
    d = []
    for el in doc.elements():
        if isinstance(el, Path):
            p = Path(el)
            p.reify()
            d.append(p.d())
    return d


for nome, (x0, y0, x1, y1) in RIQUADRI.items():
    x0, y0, x1, y1 = x0 - MARGINE, y0 - MARGINE, x1 + MARGINE, y1 + MARGINE
    crop = orig[y0:y1 + 1, x0:x1 + 1]
    h, w = crop.shape[:2]
    grande = cv2.resize(crop, (w * SCALA, h * SCALA), interpolation=cv2.INTER_LANCZOS4).astype(float)
    dist = ((grande[:, :, None, :] - RIF[None, None]) ** 2).sum(-1)
    classe = dist.argmin(-1).astype(np.uint8)
    # pulizia: toglie puntini isolati
    classe = cv2.medianBlur(classe, 5)
    crema, ink, giallo = classe == 0, classe == 1, classe == 2

    # fondo esterno: la crema collegata al bordo
    n, etichette = cv2.connectedComponents(crema.astype(np.uint8), connectivity=4)
    bordo = set(np.unique(np.concatenate([etichette[0], etichette[-1], etichette[:, 0], etichette[:, -1]])))
    bordo.discard(0)
    esterno = np.isin(etichette, list(bordo)) & crema
    interno = crema & ~esterno

    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    sotto = lambda m: m | (cv2.dilate(m.astype(np.uint8), k).astype(bool) & ink)

    livelli = [(BIANCO, traccia(sotto(interno), f"{nome}-bianco")),
               (GIALLO, traccia(sotto(giallo), f"{nome}-giallo")),
               (INK, traccia(ink, f"{nome}-ink"))]

    corpo = []
    for colore, paths in livelli:
        if paths:
            corpo.append(f'<path fill="{colore}" fill-rule="evenodd" d="{" ".join(paths)}"/>')
    vb_w, vb_h = w * SCALA, h * SCALA
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb_w} {vb_h}" width="{w}" height="{h}">'
           + "".join(corpo) + "</svg>")
    (OUT / f"{nome}.svg").write_text(svg)
    print(nome, w, h, f"{len(svg)//1024} KB")
