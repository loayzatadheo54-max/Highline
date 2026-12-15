"""Genera el kit de marca HIGHLINE: logos, colores, gráficos, plantillas y el HTML del manual."""
import json, os, struct, sys, shutil
sys.path.insert(0, os.path.dirname(__file__))
from brandlib import *

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = "/home/user/Highline/marca/HIGHLINE-Marca"
shutil.rmtree(KIT, ignore_errors=True)
D = {k: os.path.join(KIT, v) for k, v in {
    "logo_svg": "01-Logo/SVG", "logo_png": "01-Logo/PNG",
    "col": "02-Colores", "tipo": "03-Tipografia", "graf": "04-Graficos", "app": "05-Aplicaciones",
}.items()}
for p in D.values():
    os.makedirs(p, exist_ok=True)

jobs = []  # rasterizar: svg -> png


def save_svg(folder, name, svg, png_w=None, png_folder=None):
    p = os.path.join(folder, name + ".svg")
    open(p, "w").write(svg)
    if png_w:
        jobs.append({"svg": p, "png": os.path.join(png_folder or folder, name + ".png"), "w": png_w})
    return p


# ---------------- 01 Logo ----------------
L = {}
variants = [
    ("highline-logo-firma-blanco", logo_montana(WHITE), 3000),
    ("highline-logo-firma-negro", logo_montana(BLACK), 3000),
    ("highline-logo-blanco", logo_wordmark(WHITE), 3000),
    ("highline-logo-negro", logo_wordmark(BLACK), 3000),
    ("highline-logo-azul", logo_wordmark(COBALT), 3000),
    ("highline-logo-frase-blanco", logo_tagline(WHITE), 3000),
    ("highline-logo-frase-negro", logo_tagline(BLACK), 3000),
    ("highline-isotipo-fondo-negro", isotipo(BLACK, WHITE, COBALT), 1024),
    ("highline-isotipo-fondo-azul", isotipo(COBALT, WHITE, WHITE), 1024),
    ("highline-isotipo-fondo-blanco", isotipo(WHITE, BLACK, COBALT), 1024),
]
for name, (svg, size), w in variants:
    L[name] = save_svg(D["logo_svg"], name, svg, w, D["logo_png"])
    L[name + ":ratio"] = size[1] / size[0]

# ---------------- 02 Colores ----------------
rows = []
for n, h, g, u in COLORS:
    r, gg, b = hex2rgb(h)
    rows.append({"nombre": n, "hex": h, "rgb": [r, gg, b], "cmyk_aprox": list(rgb2cmyk(r, gg, b)),
                 "hsl": list(rgb2hsl(r, gg, b)), "grupo": g, "uso": u})
json.dump({"marca": "HIGHLINE", "colores": rows}, open(os.path.join(D["col"], "highline-colores.json"), "w"),
          ensure_ascii=False, indent=2)
with open(os.path.join(D["col"], "highline-colores.txt"), "w") as f:
    f.write("HIGHLINE - Paleta de colores\n============================\n\n")
    for grp, title in [("principal", "PRINCIPALES"), ("apoyo", "APOYO"), ("neutro", "NEUTROS"), ("estado", "ESTADOS (solo interfaces)")]:
        f.write(title + "\n")
        for r in rows:
            if r["grupo"] == grp:
                f.write("  %-22s HEX %s   RGB %3d %3d %3d   CMYK aprox. %s\n      Uso: %s\n" % (
                    r["nombre"], r["hex"], *r["rgb"], "/".join(map(str, r["cmyk_aprox"])), r["uso"]))
        f.write("\n")
    f.write("Proporción recomendada: 60% negro, 30% blanco, 10% azul cobalto.\n")
    f.write("CMYK: valores aproximados. Para impresión, pedir prueba de color a la imprenta.\n")
    f.write("Negro en piezas impresas grandes: negro enriquecido C60 M40 Y40 K100.\n")
with open(os.path.join(D["col"], "highline-colores.css"), "w") as f:
    f.write(":root {\n")
    for r in rows:
        key = r["nombre"].lower().replace(" ", "-").replace("í", "i").replace("é", "e")
        f.write("  --hl-%s: %s;\n" % (key, r["hex"]))
    f.write("}\n")


def ase(path, cols):
    """Archivo de muestras de Adobe (.ase) para Illustrator, Photoshop e InDesign."""
    blocks = b""
    for name, h in cols:
        r, g, b = hex2rgb(h)
        nm = (name + "\0").encode("utf-16-be")
        body = struct.pack(">H", len(name) + 1) + nm + b"RGB " + struct.pack(">fff", r / 255, g / 255, b / 255) + struct.pack(">H", 0)
        blocks += struct.pack(">HI", 1, len(body)) + body
    open(path, "wb").write(b"ASEF" + struct.pack(">HHI", 1, 0, len(cols)) + blocks)


ase(os.path.join(D["col"], "highline-colores.ase"), [(r["nombre"], r["hex"]) for r in rows])

# paleta como imagen
sw = []
x = 0
main = [r for r in rows if r["grupo"] == "principal"]
for i, r in enumerate(main):
    fg = "#FFFFFF" if luminance(r["hex"]) < 0.4 else "#000000"
    stroke = ' stroke="#E3E3E6" stroke-width="2"' if r["hex"] == "#FFFFFF" else ""
    sw.append('<rect x="%d" y="0" width="640" height="720" fill="%s"%s/>' % (i * 640, r["hex"], stroke))
    sw.append(text_svg(r["nombre"].upper(), 72, fg, extra='x="%d" y="420"' % (i * 640 + 48)).replace('<svg class="t"', '<svg'))
    sw.append(text_svg(r["hex"], 40, fg, key="geist600", extra='x="%d" y="540"' % (i * 640 + 48)).replace('<svg class="t"', '<svg'))
    sw.append(text_svg("RGB %d %d %d" % tuple(r["rgb"]), 28, fg, key="geist600", extra='x="%d" y="600"' % (i * 640 + 48)).replace('<svg class="t"', '<svg'))
neu = [r for r in rows if r["grupo"] in ("apoyo", "neutro")]
for i, r in enumerate(neu):
    w = 1920 / len(neu)
    fg = "#FFFFFF" if luminance(r["hex"]) < 0.4 else "#000000"
    sw.append('<rect x="%.1f" y="720" width="%.1f" height="360" fill="%s"/>' % (i * w, w, r["hex"]))
    sw.append(text_svg(r["hex"], 26, fg, key="geist600", extra='x="%.1f" y="990"' % (i * w + 28)).replace('<svg class="t"', '<svg'))
save_svg(D["col"], "highline-paleta", svg_doc((0, 0, 1920, 1080), "".join(sw)), 1920)

# ---------------- 04 Gráficos ----------------
G = {}
G["linea"] = save_svg(D["graf"], "illimani-linea-blanca", illimani_graphic(with_contours=False, with_snow=False, ridge_w=3), 3200)
G["linea_negra"] = save_svg(D["graf"], "illimani-linea-negra", illimani_graphic(stroke=BLACK, with_contours=False, with_snow=False, ridge_w=3), 3200)
G["curvas"] = save_svg(D["graf"], "illimani-curvas-de-nivel", illimani_graphic(), 3200)
G["curvas_negro"] = save_svg(D["graf"], "illimani-curvas-de-nivel-negro", illimani_graphic(stroke=BLACK), 3200)
G["curvas_solas"] = save_svg(D["graf"], "curvas-de-nivel-patron", illimani_graphic(with_snow=False, dot=None, ridge_w=1.2), 3200)
punto = svg_doc((-60, -60, 120, 120),
                '<circle r="44" fill="none" stroke="%s" stroke-width="3" opacity=".45"/>'
                '<circle r="26" fill="none" stroke="%s" stroke-width="3" opacity=".8"/><circle r="12" fill="%s"/>' % (COBALT, COBALT, COBALT))
G["punto"] = save_svg(D["graf"], "punto-cumbre", punto, 600)

# ---------------- 05 Aplicaciones (plantillas de redes) ----------------
def social(W, H, title_lines, sub, name):
    parts = ['<rect width="%d" height="%d" fill="#000"/>' % (W, H)]
    # estrellas
    import random
    rnd = random.Random(7)
    for _ in range(int(W * H / 9000)):
        x, y = rnd.random() * W, rnd.random() * H * 0.45
        parts.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#fff" opacity="%.2f"/>' % (x, y, 0.8 + rnd.random() * 1.6, 0.15 + rnd.random() * 0.45))
    # montaña: ancho completo, abajo
    mh = W * 500 / 1600
    my = H - mh - H * 0.05
    inner = illimani_graphic().split(">", 1)[1].rsplit("</svg>", 1)[0]
    parts.append('<svg x="0" y="%.1f" width="%d" height="%.1f" viewBox="0 100 1600 500">%s</svg>' % (my, W, mh, inner))
    # logo parado en la cumbre
    d, (x0, y0, x1, y1) = wordmark_geom()
    k = (W * 0.2) / (x1 - x0)
    sx = SUMMIT[0] / 1600 * W
    sy = my + (SUMMIT[1] - 100) / 500 * mh
    parts.append('<path d="%s" fill="#fff" transform="translate(%.1f %.1f) scale(%.5f)"/>' % (d, sx - (x0 + (x1 - x0) / 2) * k, sy - 14 - y1 * k, k))
    # titular
    y = H * (0.14 if H > W else 0.12)
    size = W * (0.16 if H > W else 0.13)
    for line in title_lines:
        dd, adv, b = font("hecto").outline(line, size)
        parts.append('<path d="%s" fill="#fff" transform="translate(%.1f %.1f)"/>' % (dd, W * 0.07, y - b[1]))
        y += (b[3] - b[1]) + size * 0.08
    dd, adv, b = font("geist600").outline(sub, W * 0.032)
    parts.append('<path d="%s" fill="%s" transform="translate(%.1f %.1f)"/>' % (dd, "#A1A1A6", W * 0.07, y + W * 0.05 - b[1]))
    parts.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (W * 0.07 + W * 0.012, H * 0.06, W * 0.012, COBALT))
    dd, adv, b = font("geist600").outline("La Paz, Bolivia", W * 0.026)
    parts.append('<path d="%s" fill="#fff" transform="translate(%.1f %.1f)"/>' % (dd, W * 0.07 + W * 0.04, H * 0.06 - (b[1] + b[3]) / 2))
    return save_svg(D["app"], name, svg_doc((0, 0, W, H), "".join(parts)), W)


A = {}
A["post"] = social(1080, 1080, ["TU NEGOCIO,", "MÁS ALTO."], "Páginas web · Contenido · Plantillas", "plantilla-post-1080x1080")
A["story"] = social(1080, 1920, ["TU NEGOCIO,", "MÁS ALTO."], "Páginas web · Contenido · Plantillas", "plantilla-historia-1080x1920")
A["perfil"] = save_svg(D["app"], "foto-de-perfil-1080x1080", isotipo(BLACK, WHITE, COBALT, 1080)[0], 1080)

json.dump({"jobs": jobs, "L": L, "G": G, "A": A}, open(os.path.join(HERE, "assets.json"), "w"), indent=1)
print("svgs:", len(jobs))
