"""Costruisce il marchio dall'illustrazione «fiero»: il suo cerchio giallo, ritagliato a cerchio.

Scrive public/brand/marchio.svg, app/icon.svg (favicon) e components/percorso/marchio-pdf.ts (PDF).
Uso: python3 scripts/marchio.py
"""
import json, pathlib, re

RADICE = pathlib.Path(__file__).resolve().parent.parent
NOME = "fiero"
CX, CY, R = 610.5, 613.5, 592.5  # il cerchio giallo, nelle coordinate dell'SVG dell'illustrazione

src = (RADICE / f"public/brand/illustrazioni/{NOME}.svg").read_text()
vb = re.search(r'viewBox="([^"]+)"', src).group(1)
paths = re.findall(r"<path[^>]*/>", src)
x0, y0, lato = CX - R, CY - R, 2 * R

marchio = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {lato} {lato}" role="img" aria-label="Chi Sarò Da Grande">'
    f'<title>Chi Sarò Da Grande</title><defs><clipPath id="c"><circle cx="{CX}" cy="{CY}" r="{R}"/></clipPath></defs>'
    f'<circle cx="{CX}" cy="{CY}" r="{R}" fill="#FFD23F"/><g clip-path="url(#c)">' + "".join(paths) + "</g></svg>"
)
(RADICE / "public/brand/marchio.svg").write_text(marchio)
(RADICE / "app/icon.svg").write_text(marchio)

voci = [{"d": re.search(r' d="([^"]+)"', p).group(1), "fill": re.search(r'fill="([^"]+)"', p).group(1)} for p in paths]
(RADICE / "components/percorso/marchio-pdf.ts").write_text(
    f"// L'illustrazione del marchio («{NOME}») per il PDF, in tracciati: si rigenera con scripts/marchio.py.\n"
    f"export const MARCHIO_PDF = {{ viewBox: \"{vb}\", tracciati: {json.dumps(voci)} }} as const;\n"
)
print("marchio da", NOME)
