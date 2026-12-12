"""Omini carriera, versione 3: lo stesso stile delle illustrazioni del marchio.

Testa grande e senza volto, maglietta con le maniche, braccia e gambe spesse con le punte arrotondate,
mani piene, scarpe a capsula, ombra chiara sotto i piedi. Inchiostro, bianco e un solo colore di area.
Tavola 120 x 160. Uso: python3 scripts/gen-omini.py public/brand/omini
"""
import sys

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/brand/omini"
INK, BIANCO, OMBRA, GIALLO = "#1E1B18", "#FFFFFF", "#E6DFD3", "#FFD23F"
AREA = {"realistica": "#2E7D4F", "investigativa": "#2563A8", "artistica": "#B8357A", "sociale": "#D9622B",
        "intraprendente": "#6A3FA0", "convenzionale": "#B8860B"}
ARTO = 7  # spessore di braccia e gambe


def linea(d, w=ARTO, c=INK):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'


def forma(d, fill, w=5):
    return f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>'


def cerchio(cx, cy, r, fill, w=0):
    bordo = f' stroke="{INK}" stroke-width="{w}"' if w else ""
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}"{bordo}/>'


def rett(x, y, w, h, fill, rx=3, s=4):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{INK}" stroke-width="{s}" stroke-linejoin="round"/>'


def ombra():
    return f'<ellipse cx="60" cy="153" rx="31" ry="4" fill="{OMBRA}"/>'


def testa(fill=BIANCO):
    return linea("M60 46 V56") + cerchio(60, 31, 16.5, fill, 7)


def mano(x, y, r=5.5):
    return cerchio(x, y, r, INK)


def braccio(da, gomito, a, con_mano=True):
    (x1, y1), (gx, gy), (x2, y2) = da, gomito, a
    return linea(f"M{x1} {y1} Q{gx} {gy} {x2} {y2}") + (mano(x2, y2) if con_mano else "")


SPALLA_SX, SPALLA_DX = (37, 68), (83, 68)


def gambe(posa="ferma"):
    """Gambe con un filo di piega al ginocchio e scarpe a capsula."""
    if posa == "passo":
        return (linea("M54 102 Q47 122 41 143") + linea("M41 147 H32", 9) +
                linea("M66 102 Q72 124 74 143") + linea("M74 147 H83", 9))
    return (linea("M54 102 Q51 124 50 143") + linea("M50 147 H41", 9) +
            linea("M66 102 Q69 124 70 143") + linea("M70 147 H79", 9))


MAGLIA = "M47 54 Q60 59 73 54 L86 64 L80 72 L77 69 L78 103 Q60 106 42 103 L43 69 L40 72 L34 64 Z"
CAMICE = "M47 54 Q60 59 73 54 L87 66 L81 75 L78 72 L79 118 Q60 121 41 118 L42 72 L39 75 L33 66 Z"


def maglia(fill, d=MAGLIA):
    return forma(d, fill)


def scintille(x, y, verso=1):
    """Tre trattini corti, come nelle illustrazioni."""
    return linea(f"M{x} {y} l{6*verso} -6 M{x+2*verso} {y+8} l{8*verso} -1 M{x} {y+16} l{6*verso} 5", 3.5)


def svg(nome, titolo, *parti):
    corpo = "".join(parti)
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" role="img" aria-label="{titolo}">'
         f'<title>{titolo}</title>{corpo}</svg>')
    with open(f"{OUT}/{nome}.svg", "w") as f:
        f.write(s)


# Omino base: saluta con la mano.
svg("omino-base", "Omino che saluta",
    ombra(), gambe(),
    braccio(SPALLA_SX, (31, 84), (36, 98)), braccio(SPALLA_DX, (97, 60), (99, 40)),
    maglia(BIANCO), testa(), scintille(104, 30))

# Medico: camice lungo, stetoscopio, cartella clinica.
C = AREA["investigativa"]
svg("omino-medico", "Medico: camice, stetoscopio e cartella clinica",
    ombra(), gambe(),
    braccio((36, 72), (31, 90), (37, 104)),
    maglia(BIANCO, CAMICE),
    forma("M52 56 L60 70 L68 56 Q60 59 52 56 Z", C, 3),
    linea("M52 57 L58 76 V117 M68 57 L62 76", 3.5),
    linea("M53 59 C45 82 57 94 64 89", 4, C), cerchio(65, 89, 4.5, C, 2.5),
    rett(68, 98, 9, 8, BIANCO, 2, 3),
    braccio((84, 72), (96, 92), (84, 92), False),
    rett(80, 64, 24, 32, BIANCO, 3, 4), rett(86, 59, 12, 8, C, 2, 3),
    linea("M85 74 H99 M85 81 H99 M85 88 H94", 3),
    mano(83, 91), testa())

# Poliziotto: berretto con visiera, divisa, distintivo, mano alzata per fermare il traffico.
C = AREA["realistica"]
svg("omino-poliziotto", "Poliziotto: berretto, divisa e distintivo",
    ombra(), gambe(),
    braccio(SPALLA_SX, (25, 84), (43, 95)), braccio(SPALLA_DX, (98, 62), (99, 42)),
    maglia(C), linea("M42 95 H78", 5),
    '<path d="M51 71 L53 75.5 L58 76 L54.3 79.3 L55.4 84 L51 81.5 L46.6 84 L47.7 79.3 L44 76 L49 75.5 Z" fill="#FFFFFF" stroke="#1E1B18" stroke-width="2.2" stroke-linejoin="round"/>',
    mano(99, 42, 6.5), scintille(106, 32),
    testa(),
    forma("M43 24 Q42 8 60 7 Q78 8 77 24 Z", C, 4), linea("M39 25 H83", 6), cerchio(60, 16, 3.5, BIANCO, 2))

# Designer: basco, maglia a righe, matita gigante e tavolozza.
C = AREA["artistica"]
svg("omino-designer", "Designer: basco, matita e tavolozza",
    ombra(), gambe("passo"),
    braccio(SPALLA_SX, (28, 80), (30, 90), False),
    maglia(C), linea("M44 80 H76 M44 91 H76", 3.5, BIANCO),
    forma("M12 86 C10 72 30 68 39 77 C43 81 39 85 35 85 C31 85 31 91 35 93 C29 102 14 99 12 86 Z", BIANCO, 4),
    cerchio(20, 83, 3.4, C), cerchio(28, 78, 3.4, C), cerchio(19, 91, 3.4, INK), mano(31, 90),
    braccio(SPALLA_DX, (96, 64), (92, 46)),
    '<g transform="translate(92 46) rotate(-58)"><rect x="-4" y="-5.5" width="32" height="11" rx="2.5" fill="#B8357A" stroke="#1E1B18" stroke-width="4"/>'
    '<path d="M28 -5.5 L39 0 L28 5.5 Z" fill="#FFFFFF" stroke="#1E1B18" stroke-width="3.5" stroke-linejoin="round"/><path d="M35.5 -1.7 L39 0 L35.5 1.7 Z" fill="#1E1B18"/></g>',
    mano(92, 46),
    testa(),
    f'<ellipse cx="56" cy="17" rx="19" ry="7" fill="{C}" stroke="{INK}" stroke-width="4" transform="rotate(-12 56 17)"/>',
    linea("M51 11 L50 5", 4))

# Insegnante: piccola lavagna con un conto, bacchetta, libro aperto.
C = AREA["sociale"]
svg("omino-insegnante", "Insegnante: lavagna, libro aperto e bacchetta",
    ombra(), gambe(),
    rett(84, 18, 32, 26, INK, 3, 3), linea("M90 27 H96 M93 24 V30 M100 27 H106 M90 37 H104", 2.5, BIANCO),
    braccio(SPALLA_SX, (30, 90), (46, 92), False),
    maglia(C), linea("M60 58 V104", 3.5),
    rett(36, 72, 20, 28, BIANCO, 3, 4), linea("M41 72 V100", 3), linea("M45 80 H52 M45 86 H52", 2.5),
    mano(46, 92),
    braccio(SPALLA_DX, (92, 70), (86, 52)), linea("M86 52 L98 38", 3.5),
    testa())

# Manager: giacca, cravatta, un grafico che sale.
C = AREA["intraprendente"]
svg("omino-manager", "Manager: giacca, cravatta e un grafico che sale",
    ombra(), gambe(),
    braccio(SPALLA_SX, (26, 84), (43, 96)),
    maglia(C), forma("M51 56 L60 66 L69 56 Q60 59 51 56 Z", BIANCO, 3),
    forma("M58 62 L62 62 L64 84 L60 89 L56 84 Z", INK, 2), linea("M52 57 L59 76 M68 57 L61 76", 3),
    braccio(SPALLA_DX, (98, 78), (90, 60), False),
    rett(84, 22, 30, 34, BIANCO, 3, 4), linea("M89 49 L96 41 L101 45 L109 31", 4, C), linea("M103 30 L109 30 L109 36", 4, C),
    mano(90, 58), testa())

# Founder di startup: felpa con cappuccio, laptop, lampadina accesa.
C = AREA["intraprendente"]
svg("omino-startupper", "Founder di startup: felpa, laptop e una lampadina accesa",
    ombra(), gambe("passo"),
    braccio(SPALLA_DX, (99, 64), (95, 44)),
    maglia(C), linea("M55 59 L56 72 M65 59 L64 72", 3, BIANCO), forma("M48 88 H72 V100 H48 Z", C, 3),
    braccio(SPALLA_SX, (28, 82), (30, 98), False),
    rett(14, 70, 32, 24, BIANCO, 4, 4), cerchio(30, 82, 3.5, C), linea("M14 97 H46", 5),
    mano(30, 97),
    testa(),
    forma("M97 22 C97 12 113 12 113 22 C113 27 109 29 109 33 H101 C101 29 97 27 97 22 Z", BIANCO, 3.5),
    linea("M102 37 H108", 3.5), linea("M105 4 V8 M93 10 L96 13 M117 10 L114 13", 3, C))

# Commercialista: calcolatrice e faldone.
C = AREA["convenzionale"]
svg("omino-commercialista", "Commercialista: calcolatrice e faldone",
    ombra(), gambe(),
    rett(12, 66, 22, 34, C, 3, 4), linea("M23 72 V94", 3), cerchio(23, 88, 3, BIANCO, 2),
    braccio(SPALLA_SX, (30, 82), (33, 86)),
    maglia(BIANCO), forma("M43 69 L48 69 L48 103 Q45 103.5 42 103 Z M77 69 L72 69 L72 103 Q75 103.5 78 103 Z", C, 3),
    linea("M60 58 V104", 3), cerchio(60, 78, 2, INK), cerchio(60, 90, 2, INK),
    braccio(SPALLA_DX, (96, 86), (86, 84), False),
    rett(82, 58, 26, 36, BIANCO, 4, 4), rett(87, 63, 16, 8, C, 1.5, 2.5),
    cerchio(90, 78, 2.6, INK), cerchio(98, 78, 2.6, INK), cerchio(90, 86, 2.6, INK), cerchio(98, 86, 2.6, C),
    mano(85, 84), testa())

# Psicologo: quaderno, penna, due nuvolette di dialogo.
C = AREA["sociale"]
svg("omino-psicologo", "Psicologo: quaderno, penna e due nuvolette di dialogo",
    ombra(), gambe(),
    forma("M6 12 H34 Q38 12 38 16 V28 Q38 32 34 32 H18 L11 38 L12 32 H6 Q2 32 2 28 V16 Q2 12 6 12 Z", C, 3.5),
    forma("M86 6 H112 Q116 6 116 10 V22 Q116 26 112 26 H106 L107 32 L100 26 H86 Q82 26 82 22 V10 Q82 6 86 6 Z", BIANCO, 3.5),
    linea("M88 13 H110 M88 19 H102", 3), linea("M9 19 H31 M9 25 H24", 3, BIANCO),
    braccio(SPALLA_SX, (30, 90), (46, 90), False),
    maglia(C), forma("M51 56 L60 64 L69 56 Q60 59 51 56 Z", BIANCO, 3),
    rett(38, 76, 22, 28, BIANCO, 3, 4), linea("M43 84 H55 M43 90 H55 M43 96 H51", 2.5),
    mano(44, 92),
    braccio(SPALLA_DX, (88, 90), (68, 86), False), linea("M68 86 L58 78", 4), mano(68, 86),
    testa())

# Sviluppatore software: cuffie, maglietta con il simbolo del codice, laptop.
C = AREA["investigativa"]
svg("omino-sviluppatore", "Sviluppatore software: cuffie, maglietta con il simbolo del codice e laptop",
    ombra(), gambe(),
    braccio(SPALLA_SX, (30, 80), (42, 66)),
    maglia(C), linea("M50 77 L45 82 L50 87 M70 77 L75 82 L70 87 M62 74 L58 90", 3.5, BIANCO),
    braccio(SPALLA_DX, (96, 92), (80, 98), False),
    rett(60, 74, 38, 26, BIANCO, 4, 4), cerchio(79, 87, 3.5, C), linea("M58 103 H100", 5),
    mano(80, 101),
    testa(),
    linea("M41 30 Q41 4 60 4 Q79 4 79 30", 4.5),
    rett(35, 24, 11, 17, C, 4, 3.5), rett(74, 24, 11, 17, C, 4, 3.5))

# Avvocato: giacca, codice, bilancia della giustizia.
C = AREA["intraprendente"]
svg("omino-avvocato", "Avvocato: giacca, codice e bilancia della giustizia",
    ombra(), gambe(),
    braccio(SPALLA_SX, (28, 84), (37, 92), False),
    rett(16, 80, 20, 26, C, 3, 4), linea("M21 80 V106", 3), linea("M25 89 H32", 3, BIANCO), mano(36, 92),
    braccio(SPALLA_DX, (98, 70), (96, 50)),
    maglia(C), forma("M51 56 L60 66 L69 56 Q60 59 51 56 Z", BIANCO, 3),
    forma("M58 62 L62 62 L64 84 L60 89 L56 84 Z", INK, 2), linea("M52 57 L59 76 M68 57 L61 76", 3),
    linea("M96 50 V18", 4), linea("M80 24 H112", 4), cerchio(96, 16, 3.5, INK),
    linea("M80 24 L74 40 M80 24 L86 40 M112 24 L106 40 M112 24 L118 40", 2.5),
    forma("M72 40 H88 Q88 47 80 47 Q72 47 72 40 Z", BIANCO, 3), forma("M104 40 H120 Q120 47 112 47 Q104 47 104 40 Z", BIANCO, 3),
    mano(96, 52), testa())

# Cuoco: cappello alto, grembiule, padella con il vapore.
C = AREA["realistica"]
svg("omino-cuoco", "Cuoco: cappello, giacca da cuoco e padella",
    ombra(), gambe(),
    braccio(SPALLA_SX, (28, 84), (38, 98)),
    maglia(BIANCO), forma("M46 78 H74 L76 103 Q60 106 44 103 Z", C, 3.5), linea("M46 78 L50 68 M74 78 L70 68", 3),
    cerchio(56, 62, 2, INK), cerchio(64, 62, 2, INK),
    braccio(SPALLA_DX, (96, 80), (92, 66), False),
    linea("M92 66 L103 60", 6), forma("M100 56 Q102 68 114 66 Q120 64 118 54 Z", INK, 3),
    linea("M104 46 Q101 41 104 36 M111 46 Q108 41 111 36", 3, C),
    mano(92, 66),
    testa(),
    forma("M45 22 C36 20 38 6 48 9 C50 0 70 0 72 9 C82 6 84 20 75 22 L74 28 Q60 25 46 28 Z", BIANCO, 4))

# Chi propone una modifica: un foglio e una matita.
svg("omino-contribuisce", "Omino con un foglio e una matita: propone una modifica",
    ombra(), gambe(),
    braccio(SPALLA_SX, (26, 90), (30, 96), False),
    maglia(BIANCO),
    rett(26, 66, 32, 40, BIANCO, 3, 4), linea("M32 76 H52 M32 83 H52 M32 90 H44", 3),
    mano(30, 96),
    '<g transform="translate(46 96) rotate(-50)"><path d="M0 0 L9 -5 L9 5 Z" fill="#FFFFFF" stroke="#1E1B18" stroke-width="3" stroke-linejoin="round"/>'
    '<rect x="9" y="-5" width="28" height="10" rx="2" fill="#FFD23F" stroke="#1E1B18" stroke-width="3.5"/><path d="M0 0 L3.5 -2 L3.5 2 Z" fill="#1E1B18"/></g>',
    braccio(SPALLA_DX, (92, 96), (60, 84)), testa())

print("omini scritti in", OUT)
