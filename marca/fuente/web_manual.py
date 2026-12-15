"""Manual de marca HIGHLINE como página web animada (un solo HTML autocontenido).
Respeta textos y tipografías del boceto: Extenda 30 Deca (títulos, en curvas extraídas del PDF),
Arimo (textos), Anton (Misión/Visión), Public Sans Bold (texto de misión), Bebas Neue (índice y frase)."""
import base64, io, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from brandlib import *
from PIL import Image

SP = "/tmp/claude-0/s/417273066381/scratchpad/"
HERE = SP + "marca/"
OUT = "/home/user/Highline/manual-de-marca/"
os.makedirs(OUT, exist_ok=True)
FONTS = SP + "mfonts/"
SITE = "/home/user/Highline/"

# ---------------- Extenda 30 Deca (curvas del boceto) ----------------
DJ = json.load(open(SP + "deca/deca_glyphs.json"))
DG = DJ["glyphs"]
CAP = 1360
# F a partir de la E (sin el brazo inferior) e Í con la tilde de la Ó
DG["F"] = {"d": "M26 0V1360H366V1219H228V730H337V620H228V0Z", "adv": 360, "b": [26, 0, 366, 1360]}
DG["Í"] = {"d": "M26 0V1360H225V0ZM17.5 1419 65.5 1717 233.5 1715 157.5 1419Z", "adv": 251, "b": [17, 0, 234, 1717]}


def deca(text, cap, cls="", color="currentColor", rise=True, extra=""):
    """Título en Extenda 30 Deca como SVG; cada letra en su <g class="ch"> para animarla."""
    x = 0
    parts = []
    top = CAP
    for ch in text:
        if ch == " ":
            x += DG[" "]["adv"] if " " in DG else 300
            continue
        g = DG[ch]
        top = max(top, g["b"][3])
        parts.append('<g transform="translate(%d 0)"><g class="ch"><path transform="scale(1 -1)" d="%s"/></g></g>' % (x, g["d"]))
        x += g["adv"]
    pad = 24
    vb_h = top + pad + 20
    w = x * cap / CAP
    return ('<svg class="deca %s" viewBox="0 %d %d %d" style="--w:%.1f;--h:%.1f" fill="%s" %s %s aria-label="%s">%s</svg>'
            % (cls, -(top + pad), x, vb_h, w, vb_h * cap / CAP, color, 'data-rise' if rise else "", extra, text, "".join(parts)))


# ---------------- serpentina (la cuerda HIGHLINE) ----------------
def serp_iso(color, cls="iso"):
    """Isotipo: una línea continua que sube y baja (como en la paleta del boceto)."""
    H, sw, sp, r = 284, 44, 60, 30
    xs = [22 + i * sp for i in range(5)]
    d = "M%d 0 V%d" % (xs[0], H - 52)
    for i in range(4):
        x1 = xs[i + 1]
        if i % 2 == 0:
            d += " A%d %d 0 0 0 %d %d V52" % (r, r, x1, H - 52)
        else:
            d += " A%d %d 0 0 1 %d 52 V%d" % (r, r, x1, H - 52)
    d += " V%d" % H
    return ('<svg class="%s" viewBox="0 0 284 284"><path d="%s" fill="none" stroke="%s" stroke-width="%d" '
            'stroke-linecap="butt" pathLength="1"/></svg>' % (cls, d, color, sw))


def serp_cover():
    """Portada: bandas horizontales que entran por la derecha con vueltas redondas a la izquierda."""
    sw = 167
    ys = [45, 311, 577, 843, 1109]
    xl, xr = 1380, 2300
    r = (ys[1] - ys[0]) / 2
    d = "M1180 %d H%d" % (ys[0], xr)
    d += " A%.1f %.1f 0 0 1 %d %d H%d" % (r, r, xr, ys[1], xl)
    d += " A%.1f %.1f 0 0 0 %d %d H%d" % (r, r, xl, ys[2], xr)
    d += " A%.1f %.1f 0 0 1 %d %d H%d" % (r, r, xr, ys[3], xl)
    d += " A%.1f %.1f 0 0 0 %d %d H%d" % (r, r, xl, ys[4], xr)
    return ('<svg class="serp serp--cover" viewBox="0 0 2000 1125" preserveAspectRatio="xMaxYMid slice">'
            '<path d="%s" fill="none" stroke="#2B3BFF" stroke-width="%d" pathLength="1"/></svg>' % (d, sw))


def serp_index():
    """Índice: la misma cuerda, entrando por la izquierda con vueltas a la derecha."""
    sw = 150
    ys = [87, 325, 562, 800, 1037]
    xr, xl = 690, -300
    r = (ys[1] - ys[0]) / 2
    d = "M%d %d H%d" % (xl, ys[0], xr)
    d += " A%.1f %.1f 0 0 1 %d %d H%d" % (r, r, xr, ys[1], xl)
    d += " A%.1f %.1f 0 0 0 %d %d H%d" % (r, r, xl, ys[2], xr)
    d += " A%.1f %.1f 0 0 1 %d %d H%d" % (r, r, xr, ys[3], xl)
    d += " A%.1f %.1f 0 0 0 %d %d H865" % (r, r, xl, ys[4])
    return ('<svg class="serp serp--index" viewBox="0 0 900 1125" preserveAspectRatio="xMinYMid slice">'
            '<path d="%s" fill="none" stroke="#2B3BFF" stroke-width="%d" pathLength="1"/></svg>' % (d, sw))


# ---------------- logo (como en el boceto: Extenda + frase en Bebas) ----------------
def logo_svg(fill, cls="logo"):
    d, (x0, y0, x1, y1) = wordmark_geom()
    W, H = x1 - x0, y1 - y0
    tag = "EMPRESA DE SOLUCIONES DIGITALES"
    f = font("bebas")
    s = H * 0.15
    _, w0, _ = f.outline(tag, s, 0)
    tr = (W - w0) / (s * (len(tag) - 1))
    td, tadv, (tx0, ty0, tx1, ty1) = f.outline(tag, s, tr)
    gap = H * 0.06
    ty = y1 + gap - ty0
    total_h = (ty + ty1) - y0
    return ('<svg class="%s" viewBox="%.1f %.1f %.1f %.1f"><path class="lw" d="%s" fill="%s"/>'
            '<path class="lt" d="%s" fill="%s" transform="translate(%.1f %.1f)"/></svg>'
            % (cls, x0, y0, W, total_h, d, fill, td, fill, x0 - tx0, ty))


def word_svg(fill, cls="word"):
    d, (x0, y0, x1, y1) = wordmark_geom()
    return '<svg class="%s" viewBox="%.1f %.1f %.1f %.1f"><path d="%s" fill="%s"/></svg>' % (cls, x0, y0, x1 - x0, y1 - y0, d, fill)


def mountain(stroke, dot=COBALT, cls="mtn", contours_on=True, snow=True, ridge_w=2.4):
    parts = []
    if snow:
        parts.append('<defs><linearGradient id="sg-%s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s" stop-opacity=".45"/>'
                     '<stop offset=".6" stop-color="%s" stop-opacity=".12"/><stop offset="1" stop-color="%s" stop-opacity="0"/></linearGradient></defs>'
                     % (cls.split()[-1], stroke, stroke, stroke))
        parts.append('<path class="m-snow" d="%s" fill="url(#sg-%s)"/>' % (snow_d(), cls.split()[-1]))
    if contours_on:
        for d, op in contours():
            parts.append('<path class="m-cont" d="%s" fill="none" stroke="%s" stroke-opacity="%s" stroke-width="1.2" pathLength="1" vector-effect="non-scaling-stroke"/>' % (d, stroke, op))
    parts.append('<path class="m-ridge" d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="round" pathLength="1" vector-effect="non-scaling-stroke"/>' % (path_d(RIDGE), stroke, ridge_w))
    parts.append('<g class="m-sum" transform="translate(%d %d)"><circle class="m-ring" r="7" fill="none" stroke="%s" stroke-width="2" vector-effect="non-scaling-stroke"/><circle class="m-dot" r="7" fill="%s"/></g>' % (SUMMIT[0], SUMMIT[1], dot, dot))
    return '<svg class="%s" viewBox="0 100 1600 500" preserveAspectRatio="xMidYMax meet">%s</svg>' % (cls, "".join(parts))


def b64(path, mime):
    return "data:%s;base64,%s" % (mime, base64.b64encode(open(path, "rb").read()).decode())


def jpg_b64(img, w, q=80):
    if img.width > w:
        img = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
    buf = io.BytesIO()
    img.convert("RGB").save(buf, "JPEG", quality=q, optimize=True, progressive=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()


def stitch(files):
    ims = [Image.open(f) for f in files]
    w = ims[0].width
    out = Image.new("RGB", (w, sum(i.height for i in ims)))
    y = 0
    for i in ims:
        out.paste(i, (0, y))
        y += i.height
    return out


SH = HERE + "shots/"
web_long = jpg_b64(stitch([SH + f for f in ["web-intro.png", "web-statement.png", "web-paginas.png", "web-contenido.png", "web-plantillas.png", "web-contacto.png"]]), 1280, 72)
mob_long = jpg_b64(stitch([SH + f for f in ["movil-intro.png", "movil-web.png", "movil-contacto.png"]]), 540, 75)
AP = "/home/user/Highline/marca/HIGHLINE-Marca/05-Aplicaciones/"
post = jpg_b64(Image.open(AP + "plantilla-post-1080x1080.png"), 900)
story = jpg_b64(Image.open(AP + "plantilla-historia-1080x1920.png"), 600)

# ---------------- secciones ----------------
V = '<span class="vlabel">MANUAL DE MARCA</span>'
S = []


def sec(id_, tone, name, body, cls=""):
    S.append('<section id="%s" class="pg %s %s" data-tone="%s" data-name="%s">%s</section>' % (id_, tone, cls, tone, name, body))


sec("portada", "dark", "Portada",
    serp_cover() +
    '<div class="cover-t">' + deca("MANUAL", 420, "t-cover") + deca("DE MARCA", 420, "t-cover") + '</div>'
    '<a class="scroll-cue" href="#indice"><span>Desliza</span><i></i></a>')

idx_items = [("INTRODUCCIÓN", "introduccion"), ("HISTORIA", "sobre-nosotros"), ("NAMING", "naming"),
             ("VISIÓN Y MISIÓN", "mision-vision"), ("VALORES DE MARCA", "valores"), ("LOGOTIPO", "logotipo"),
             ("COLORES", "paleta"), ("ESCALA DE GRISES", "grises"), ("TIPOGRAFÍAS", "tipografias"), ("APLICACIONES", "aplicaciones")]
sec("indice", "dark", "Índice",
    serp_index() +
    '<div class="idx">' + deca("ÍNDICE", 330, "t-idx") +
    '<ol class="idx-list" data-stagger>' + "".join('<li><a href="#%s"><i></i>%s</a></li>' % (h, t) for t, h in idx_items) + "</ol></div>" + V)

sec("introduccion", "light", "Introducción",
    '<div class="intro-mtn">' + mountain("#000000", cls="mtn mtn--intro") +
    '<div class="alt"><span>La Paz</span><b class="alt-n" data-from="3640" data-to="6438">3.640</b><span>m s. n. m.</span></div></div>'
    '<div class="intro">' + deca("INTRODUCCIÓN", 330, "t-big") +
    '<p class="body" data-fade>Este manual reúne la esencia de Highline: quiénes somos, qué creemos y cómo nos comunicamos. '
    'Está pensado para nuestro equipo, clientes y proveedores, con un propósito: que cada mensaje, diseño y trato de Highline '
    'sea coherente, claro y fiel a lo que somos.</p></div>' + V)

sec("sobre-nosotros", "light", "Sobre nosotros",
    '<svg class="contours-bg" viewBox="0 100 1600 500" preserveAspectRatio="xMidYMid slice">' +
    "".join('<path d="%s" fill="none" stroke="#000" stroke-opacity="%s" stroke-width="1" vector-effect="non-scaling-stroke"/>' % (d, op * .35) for d, op in contours()) +
    '</svg><div class="about">' + '<div class="about-t">' + deca("SOBRE", 330, "t-big") + deca("NOSOTROS", 330, "t-big") + '</div>'
    '<p class="body" data-fade>Highline es una empresa de soluciones digitales que ayuda a negocios de Bolivia a crecer con tecnología. '
    'La formamos dos socios que nos encargamos de todo por igual. Nacimos al ver en la tecnología una oportunidad para escalar negocios: '
    'aumentar su interacción, dar a conocer su marca, atraer tráfico y ventas, y automatizar su flujo de trabajo para que inviertan '
    'su tiempo en lo que de verdad lo necesita.</p></div>' + V)

sec("naming", "blue", "Naming",
    '<div class="naming">' + deca("NAMING", 330, "t-big") +
    '<p class="body" data-fade>Highline significa "línea alta": una línea que sube, que crece y lleva a cada negocio a un nivel más alto. '
    'Altura, porque creemos en elevar su presencia y su forma de trabajar; línea, porque ese crecimiento es un camino que se recorre '
    'con dirección y constancia.</p></div>'
    '<div class="naming-art">' + mountain("#FFFFFF", dot="#FFFFFF", cls="mtn mtn--naming", contours_on=True, snow=False) +
    '<div class="naming-lab"><span>HIGH</span><span>LINE</span></div></div>' + V)

sec("mision-vision", "split", "Misión y visión",
    '<div class="mv mv--m"><h2 class="anton" data-rise-text>MISIÓN</h2>'
    '<p class="pubsans" data-fade>Highline vende tiempo. Lo recuperamos y lo devolvemos a los dueños de negocio: automatizamos lo que los frena, '
    'creamos el contenido y las herramientas digitales que los hacen crecer, y así su tiempo, que es lo más valioso que tienen, '
    'vuelve a las decisiones y procesos que realmente hacen avanzar su empresa.</p></div>'
    '<div class="mv mv--v"><h2 class="anton" data-rise-text>VISIÓN</h2>'
    '<p class="arimo-b" data-fade>Posicionarnos como una marca referente en Bolivia para el 2029, reconocida por convertir la tecnología en '
    'resultados reales para los negocios: más clientes, más ventas y más tiempo para lo que importa.</p></div>')

vals = [("HONESTIDAD", "Actuamos con transparencia en cada proyecto, comunicando de manera sincera lo que podemos ofrecer, estableciendo expectativas reales y evitando promesas que no podemos cumplir.", "k"),
        ("CLARIDAD", "Nos aseguramos de que cada cliente conozca los alcances, tiempos y condiciones de nuestro trabajo, manteniendo una comunicación directa y acuerdos bien definidos desde el inicio.", "w"),
        ("INNOVACIÓN", "Buscamos constantemente nuevas ideas, herramientas y tecnologías que nos permitan desarrollar soluciones diferentes y eficientes para impulsar el crecimiento de cada negocio.", "k")]
sec("valores", "blue", "Valores de marca",
    '<div class="vals">' + deca("VALORES DE MARCA", 330, "t-big t-center") +
    '<div class="vcards" data-stagger>' + "".join(
        '<article class="vcard vcard--%s">%s<p>%s</p></article>' % (k, deca(t, 78, "t-card", rise=False), p) for t, p, k in vals) +
    "</div></div>")

sec("logotipo", "light", "Logotipo",
    '<div class="logo-mtn">' + mountain("#000000", cls="mtn mtn--logo", snow=False) + '</div>'
    '<div class="logo-main">' + logo_svg("#000000", "logo logo--main") + '</div>' + V)

sec("versiones", "white", "Versiones",
    '<div class="vers" data-stagger>'
    '<div class="ver ver--blue">' + logo_svg("#FFFFFF") + '</div>'
    '<div class="ver ver--white">' + logo_svg("#000000") + '</div>'
    '<div class="ver ver--black">' + logo_svg("#FFFFFF") + '</div></div>')

sec("paleta", "light", "Paleta de color",
    '<div class="pal">' + deca("PALETA DE COLOR", 330, "t-big t-center") +
    '<div class="pcards" data-stagger>'
    '<button class="pcard" data-hex="#2B3BFF">' + serp_iso("#2B3BFF") + '<span>#2B3BFF</span></button>'
    '<button class="pcard" data-hex="#000000">' + serp_iso("#000000") + '<span>#000000</span></button>'
    '<button class="pcard pcard--dark" data-hex="#FFFFFF">' + serp_iso("#FFFFFF") + '<span>#FFFFFF</span></button>'
    '</div><p class="hint">Toca un color para copiar su código.</p></div>')

sec("grises", "light", "Escala de grises",
    '<div class="pal">' + deca("ESCALA DE GRISES", 330, "t-big t-center") +
    '<div class="gcards" data-stagger>'
    '<div class="gcard">' + logo_svg("#000000", "logo g-k") + '</div>'
    '<div class="gcard">' + logo_svg("#000000", "logo g-grey") + '</div>'
    '<div class="gcard gcard--dark">' + logo_svg("#FFFFFF", "logo g-grey") + '</div>'
    '</div></div>')

types = [
    ("Títulos", "Extenda 30 Deca", deca("HIGHLINE", 120, "spec-deca", rise=False), "Títulos de cada sección, siempre en mayúsculas."),
    ("Misión y visión", "Anton", '<div class="anton spec">MISIÓN VISIÓN</div>', "Títulos de misión y visión."),
    ("Índice y frase del logo", "Bebas Neue", '<div class="bebas spec">EMPRESA DE SOLUCIONES DIGITALES</div>', "Listas, frase del logo y números."),
    ("Textos", "Arimo", '<div class="arimo spec spec--txt">Aa Bb Cc 0123456789</div>', "Párrafos y textos de apoyo. Regular y Bold."),
    ("Destacados", "Public Sans Bold", '<div class="pubsans spec spec--txt">Aa Bb Cc 0123456789</div>', "Textos destacados, como la misión."),
]
sec("tipografias", "dark", "Tipografías",
    '<div class="typo">' + deca("TIPOGRAFÍAS", 330, "t-big") +
    '<div class="tlist" data-stagger>' + "".join(
        '<div class="trow"><small>%s</small><b>%s</b><div class="tspec">%s</div><p>%s</p></div>' % (a, b, c, d) for a, b, c, d in types) +
    '</div></div>' + V)

sec("aplicaciones", "light", "Aplicaciones",
    '<div class="apps">' + deca("APLICACIONES", 330, "t-big") +
    '<div class="app-grid" data-stagger>'
    '<figure class="browser"><div class="bbar"><i></i><i></i><i></i><span>highline.bo</span></div>'
    '<div class="bscreen" style="background-image:url(%s)"></div><figcaption>Página web</figcaption></figure>' % web_long +
    '<figure class="phone"><div class="pscreen" style="background-image:url(%s)"></div><figcaption>Celular</figcaption></figure>' % mob_long +
    '<figure class="social"><img src="%s" alt="Post"><figcaption>Post 1080×1080</figcaption></figure>' % post +
    '<figure class="social social--story"><img src="%s" alt="Historia"><figcaption>Historia</figcaption></figure>' % story +
    '<figure class="avatar"><div class="av">' + serp_iso("#FFFFFF", "iso iso--av") + '</div><figcaption>Foto de perfil</figcaption></figure>'
    '</div></div>' + V)

sec("cierre", "dark", "Cierre",
    '<div class="climb">' + mountain("#FFFFFF", cls="mtn mtn--climb") +
    '<div class="climb-word">' + word_svg("#FFFFFF", "word") + '</div>'
    '<div class="climb-foot"><span>La Paz, Bolivia</span><span class="alt2"><b>3.640</b> m s. n. m.</span></div></div>', "pin")

# ---------------- ensamblar ----------------
def ff(family, path, weight=400, extra=""):
    return '@font-face{font-family:"%s";src:url(%s) format("woff2");font-weight:%d;font-display:swap;%s}' % (family, b64(path, "font/woff2"), weight, extra)


fontcss = (ff("Arimo", FONTS + "x_fontsource-arimo-5.3.1/files/arimo-latin-400-normal.woff2", 400) +
           ff("Arimo", FONTS + "x_fontsource-arimo-5.3.1/files/arimo-latin-700-normal.woff2", 700) +
           ff("Anton", FONTS + "x_fontsource-anton-5.3.1/files/anton-latin-400-normal.woff2", 400) +
           ff("Public Sans", FONTS + "x_fontsource-public-sans-5.3.1/files/public-sans-latin-700-normal.woff2", 700) +
           ff("Bebas Neue", SITE + "assets/fonts/bebas-neue-latin-400-normal.woff2", 400))
css = open(HERE + "web_manual.css").read()
js = open(HERE + "web_manual.js").read()
gsap = open(SITE + "assets/js/vendor/gsap.min.js").read() + "\n" + open(SITE + "assets/js/vendor/ScrollTrigger.min.js").read()
nav = ('<header class="top"><a href="#portada" class="top-logo" aria-label="Inicio">%s</a>'
       '<div class="top-r"><span class="top-name">Portada</span><span class="top-n"><b>01</b> / %02d</span></div>'
       '<i class="top-bar"></i></header>' % (word_svg("currentColor", "top-word"), len(S)))
dots = '<nav class="dots" aria-label="Secciones">' + "".join(
    '<a href="#%s" title="%s"></a>' % (s.split('id="')[1].split('"')[0], s.split('data-name="')[1].split('"')[0]) for s in S) + "</nav>"
fav = "data:image/svg+xml;base64," + base64.b64encode(
    serp_iso("#2B3BFF").replace('<svg class="iso"', '<svg xmlns="http://www.w3.org/2000/svg"').encode()).decode()
html = ('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>HIGHLINE · Manual de marca</title><link rel="icon" href="%s"><style>%s%s</style>'
        '<script>document.documentElement.classList.add("js");if("scrollRestoration"in history)history.scrollRestoration="manual";</script></head>'
        '<body>%s%s<main>%s</main><div class="toast" role="status"></div><script>%s</script><script>%s</script></body></html>'
        % (fav, fontcss, css, nav, dots, "".join(S), gsap, js))
open(OUT + "index.html", "w").write(html)
print("ok", len(html) // 1024, "KB,", len(S), "secciones")
