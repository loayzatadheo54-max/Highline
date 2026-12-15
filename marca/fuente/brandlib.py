"""Herramientas para el kit de marca HIGHLINE: texto a curvas, montaña, colores."""
import io, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb

SP = "/tmp/claude-0/s/417273066381/scratchpad/"
SITE = "/home/user/Highline/"
HECTO_PATH = SP + "extenda_zip/Extenda-40-Hecto-trial.ttf"
PETA_PATH = SP + "extenda_zip/Extenda-80-Peta-trial.ttf"
GEIST_PATH = SITE + "assets/fonts/geist-latin-wght-normal.woff2"
BEBAS_PATH = SITE + "assets/fonts/bebas-neue-latin-400-normal.woff2"

# ---------------- colores ----------------
BLACK = "#000000"
WHITE = "#FFFFFF"
COBALT = "#2B3BFF"
COBALT_DARK = "#1F2DE0"

COLORS = [
    # nombre, hex, grupo, uso
    ("Negro HIGHLINE", "#000000", "principal", "Fondos de secciones oscuras, intro, textos sobre blanco."),
    ("Blanco", "#FFFFFF", "principal", "Fondos claros, logo y textos sobre negro."),
    ("Azul cobalto", "#2B3BFF", "principal", "Acento: botones, punto de la cumbre, detalles que resaltan."),
    ("Azul cobalto oscuro", "#1F2DE0", "apoyo", "Estado activo o hover de botones azules."),
    ("Grafito", "#161617", "neutro", "Tarjetas y superficies sobre negro."),
    ("Gris borde oscuro", "#2C2C2E", "neutro", "Líneas y bordes sobre negro."),
    ("Gris texto claro", "#6E6E73", "neutro", "Texto secundario sobre blanco."),
    ("Gris texto oscuro", "#A1A1A6", "neutro", "Texto secundario sobre negro."),
    ("Gris borde claro", "#E3E3E6", "neutro", "Líneas y bordes sobre blanco."),
    ("Niebla", "#F5F5F7", "neutro", "Tarjetas y superficies sobre blanco."),
    ("Verde estado", "#30D158", "estado", "Solo en interfaces: estado correcto (Ok)."),
    ("Rojo estado", "#FF453A", "estado", "Solo en interfaces: alerta."),
]


def hex2rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def rgb2cmyk(r, g, b):
    if (r, g, b) == (0, 0, 0):
        return (0, 0, 0, 100)
    r_, g_, b_ = r / 255, g / 255, b / 255
    k = 1 - max(r_, g_, b_)
    c = (1 - r_ - k) / (1 - k)
    m = (1 - g_ - k) / (1 - k)
    y = (1 - b_ - k) / (1 - k)
    return tuple(round(v * 100) for v in (c, m, y, k))


def rgb2hsl(r, g, b):
    import colorsys
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    return round(h * 360), round(s * 100), round(l * 100)


def luminance(h):
    def ch(c):
        c = c / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = hex2rgb(h)
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def contrast(a, b):
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


# ---------------- texto a curvas ----------------
class Font:
    def __init__(self, path, wght=None):
        tt = TTFont(path)
        tt.flavor = None
        buf = io.BytesIO()
        tt.save(buf)
        data = buf.getvalue()
        self.tt = TTFont(io.BytesIO(data))
        self.upem = self.tt["head"].unitsPerEm
        self.hbfont = hb.Font(hb.Face(data))
        loc = None
        if wght is not None and "fvar" in self.tt:
            loc = {"wght": wght}
            self.hbfont.set_variations(loc)
        self.gs = self.tt.getGlyphSet(location=loc) if loc else self.tt.getGlyphSet()
        self.order = self.tt.getGlyphOrder()
        self.cap = self.tt["OS/2"].sCapHeight

    def outline(self, text, size, tracking=0.0):
        """Devuelve (d, advance, bounds) en px; línea base en y=0."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hbfont, buf, {"kern": True, "liga": False})
        sc = size / self.upem
        pen = SVGPathPen(self.gs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
        bpen = BoundsPen(self.gs)
        x = 0.0
        infos, poss = buf.glyph_infos, buf.glyph_positions
        for i, (info, pos) in enumerate(zip(infos, poss)):
            name = self.order[info.codepoint]
            ox = x + pos.x_offset
            oy = pos.y_offset
            t = (sc, 0, 0, -sc, ox * sc, -oy * sc)
            self.gs[name].draw(TransformPen(pen, t))
            self.gs[name].draw(TransformPen(bpen, t))
            x += pos.x_advance
            if i < len(infos) - 1:
                x += tracking * self.upem
        return pen.getCommands(), x * sc, bpen.bounds

    def capheight(self, size):
        return self.cap * size / self.upem


_fonts = {}


def font(key):
    if key not in _fonts:
        _fonts[key] = {
            "hecto": lambda: Font(HECTO_PATH),
            "peta": lambda: Font(PETA_PATH),
            "geist700": lambda: Font(GEIST_PATH, 700),
            "geist600": lambda: Font(GEIST_PATH, 600),
            "bebas": lambda: Font(BEBAS_PATH),
        }[key]()
    return _fonts[key]


def text_svg(text, size, fill, key="hecto", tracking=0.0, cls="t", extra=""):
    """SVG en línea con el texto convertido a curvas (sin depender de la fuente)."""
    d, adv, b = font(key).outline(text, size, tracking)
    x0, y0, x1, y1 = b
    pad = size * 0.02
    vb = (min(0, x0) - pad, y0 - pad, max(adv, x1) - min(0, x0) + 2 * pad, y1 - y0 + 2 * pad)
    return ('<svg class="%s" xmlns="http://www.w3.org/2000/svg" width="%.1f" height="%.1f" '
            'viewBox="%.2f %.2f %.2f %.2f" %s><path d="%s" fill="%s"/></svg>'
            % (cls, vb[2], vb[3], *vb, extra, d, fill))


# ---------------- el Illimani ----------------
RIDGE = [
    (0, 528), (140, 516), (260, 498), (350, 474), (420, 440), (470, 402), (510, 352),
    (540, 304), (562, 268), (580, 246), (598, 226), (612, 214), (626, 224), (642, 238),
    (662, 232), (690, 230), (716, 220), (742, 206), (766, 196), (788, 188), (804, 194),
    (822, 206), (842, 202), (866, 192), (892, 180), (918, 168), (942, 158), (962, 150),
    (980, 158), (1000, 170), (1024, 190), (1050, 214), (1078, 246), (1110, 286),
    (1150, 330), (1205, 372), (1280, 414), (1370, 452), (1480, 482), (1600, 500),
]
SUMMIT = (962, 150)


def ridge_y(x):
    for (x0, y0), (x1, y1) in zip(RIDGE, RIDGE[1:]):
        if x0 <= x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return 600


def ridge_crop(xa, xb):
    pts = [(xa, ridge_y(xa))] + [p for p in RIDGE if xa < p[0] < xb] + [(xb, ridge_y(xb))]
    return pts


def path_d(pts):
    return " ".join(("M" if i == 0 else "L") + "%.1f %.1f" % p for i, p in enumerate(pts))


def contours(n=7):
    out = []
    for i in range(1, n + 1):
        k = 1 - i * 0.1
        pts = [(x + math.sin(x / 150 + i) * 5, 600 - (600 - y) * k + i * 9) for x, y in RIDGE]
        out.append((path_d(pts), round(0.42 - i * 0.045, 3)))
    return out


def snow_d():
    top = [p for p in RIDGE if 520 <= p[0] <= 1100]
    bottom = []
    x = 1100
    while x >= 520:
        edge = min(1, (x - 520) / 90, (1100 - x) / 90)
        depth = (70 + math.sin(x / 41) * 16 + math.sin(x / 13) * 7) * max(0.35, edge)
        bottom.append((x, min(ridge_y(x) + depth, 470)))
        x -= 20
    return path_d(top + bottom) + " Z"


# ---------------- logos ----------------
def wordmark_geom(size=1000):
    d, adv, b = font("hecto").outline("HIGHLINE", size)
    return d, b  # bounds tight


def svg_doc(vb, body, w=None, h=None, bg=None):
    x, y, W, H = vb
    rect = '<rect x="%.2f" y="%.2f" width="%.2f" height="%.2f" fill="%s"/>' % (x, y, W, H, bg) if bg else ""
    size = ' width="%s" height="%s"' % (w, h) if w else ""
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%.2f %.2f %.2f %.2f"%s>%s%s</svg>'
            % (x, y, W, H, size, rect, body))


def logo_wordmark(fill, bg=None):
    d, (x0, y0, x1, y1) = wordmark_geom()
    return svg_doc((x0, y0, x1 - x0, y1 - y0), '<path d="%s" fill="%s"/>' % (d, fill), bg=bg), (x1 - x0, y1 - y0)


def logo_tagline(fill, bg=None):
    d, (x0, y0, x1, y1) = wordmark_geom()
    W, H = x1 - x0, y1 - y0
    tag = "EMPRESA DE SOLUCIONES DIGITALES"
    f = font("geist700")
    s = H * 0.115
    _, w0, _ = f.outline(tag, s, 0)
    tr = (W - w0) / (s * (len(tag) - 1)) / 1.0
    td, tadv, (tx0, ty0, tx1, ty1) = f.outline(tag, s, tr / 1)
    gap = H * 0.17
    ty = y1 + gap - ty0  # mover la frase debajo
    body = ('<path d="%s" fill="%s"/>' % (d, fill) +
            '<path d="%s" fill="%s" transform="translate(%.2f %.2f)"/>' % (td, fill, x0 - tx0 + (W - (tx1 - tx0)) / 2, ty))
    total_h = (ty + ty1) - y0
    return svg_doc((x0, y0, W, total_h), body, bg=bg), (W, total_h)


def logo_montana(line, dot=COBALT, bg=None, word_fill=None):
    """Firma: HIGHLINE parado sobre la cumbre del Illimani."""
    word_fill = word_fill or line
    d, (x0, y0, x1, y1) = wordmark_geom()
    W, H = x1 - x0, y1 - y0
    target_w = 430.0
    k = target_w / W
    hw = H * k
    sx, sy = SUMMIT
    gap = 22
    tx = sx - (x0 + W / 2) * k
    ty = sy - gap - y1 * k
    xa, xb = 330, 1594
    pts = ridge_crop(xa, xb)
    sw = 5.5
    r = 10
    body = ('<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="round" stroke-linecap="round"/>'
            % (path_d(pts), line, sw) +
            '<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (sx, sy, r, dot) +
            '<path d="%s" fill="%s" transform="translate(%.2f %.2f) scale(%.5f)"/>' % (d, word_fill, tx, ty, k))
    top = sy - gap - hw
    bottom = max(p[1] for p in pts) + sw
    pad = 4
    vb = (xa - sw, top - pad, (xb - xa) + 2 * sw, bottom - top + 2 * pad)
    return svg_doc(vb, body, bg=bg), (vb[2], vb[3])


def isotipo(bg, line, dot, size=512):
    """Isotipo cuadrado: la línea del Illimani y el punto de la cumbre."""
    k = size / 900.0
    cx = size / 2
    cy = size * 0.44
    pts = ridge_crop(SUMMIT[0] - 450, SUMMIT[0] + 450)
    tp = [((x - SUMMIT[0]) * k + cx, (y - SUMMIT[1]) * k + cy) for x, y in pts]
    sw = size * 0.034
    r = size * 0.04
    body = ('<path d="%s" fill="none" stroke="%s" stroke-width="%.2f" stroke-linejoin="round" stroke-linecap="round"/>'
            % (path_d(tp), line, sw) +
            '<circle cx="%.2f" cy="%.2f" r="%.2f" fill="%s"/>' % (cx, cy, r, dot))
    return svg_doc((0, 0, size, size), body, bg=bg), (size, size)


def illimani_graphic(stroke="#FFFFFF", dot=COBALT, with_contours=True, with_snow=True, bg=None,
                     ridge_w=2.2, contour_w=1.2):
    parts = []
    if with_snow:
        parts.append('<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">'
                     '<stop offset="0" stop-color="%s" stop-opacity=".5"/>'
                     '<stop offset=".55" stop-color="%s" stop-opacity=".16"/>'
                     '<stop offset="1" stop-color="%s" stop-opacity="0"/></linearGradient></defs>' % (stroke, stroke, stroke))
        parts.append('<path d="%s" fill="url(#sg)"/>' % snow_d())
    if with_contours:
        for d, op in contours():
            parts.append('<path d="%s" fill="none" stroke="%s" stroke-opacity="%s" stroke-width="%s" stroke-linejoin="round"/>'
                         % (d, stroke, op, contour_w))
    parts.append('<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="round" stroke-linecap="round"/>'
                 % (path_d(RIDGE), stroke, ridge_w))
    if dot:
        parts.append('<circle cx="%s" cy="%s" r="7" fill="%s"/>' % (SUMMIT[0], SUMMIT[1], dot))
    return svg_doc((0, 100, 1600, 500), "".join(parts), bg=bg)
