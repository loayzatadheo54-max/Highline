"""Manual de marca HIGHLINE (HTML para imprimir a PDF, páginas 1920x1080).
Los títulos en Extenda van convertidos a curvas: el PDF no incrusta la fuente."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from brandlib import *

HERE = os.path.dirname(os.path.abspath(__file__))
A = json.load(open(os.path.join(HERE, "assets.json")))
KIT = "/home/user/Highline/marca/HIGHLINE-Marca"
SH = HERE + "/shots/"
LS = KIT + "/01-Logo/SVG/"
GR = KIT + "/04-Graficos/"
AP = KIT + "/05-Aplicaciones/"


def T(text, size, color="#fff", key="hecto", tracking=0.0, cls="t"):
    return text_svg(text, size, color, key=key, tracking=tracking, cls=cls)


def title(lines, size, color):
    return '<div class="title">' + "".join(T(l, size, color) for l in lines) + "</div>"


pages = []
SECTIONS = [
    ("01", "La marca"), ("02", "Concepto"), ("03", "Logo"), ("04", "Color"),
    ("05", "Tipografía"), ("06", "Elementos gráficos"), ("07", "Voz"), ("08", "Aplicaciones"),
]


def page(body, tone="dark", sec=None, cls=""):
    n = len(pages) + 1
    head = ""
    if sec:
        head = ('<header><span>HIGHLINE — Manual de marca</span><span>%s · %s</span></header>' % sec)
    foot = '<footer><span>%02d</span></footer>' % n
    pages.append('<section class="page %s %s">%s<div class="body">%s</div>%s</section>' % (tone, cls, head, body, foot))


def img(path, style=""):
    return '<img src="file://%s" style="%s">' % (path, style)


ex = '<b class="eyebrow">%s</b>'

# ---------- 1. Portada ----------
mtn = open(A["G"]["curvas"]).read()
page(
    '<div class="cover-mtn">%s</div>' % mtn +
    '<div class="cover-logo">%s</div>' % open(LS + "highline-logo-frase-blanco.svg").read() +
    '<div class="cover-meta"><span>Manual de marca</span><span>Versión 1.0 · Diciembre 2026</span><span>La Paz, Bolivia</span></div>',
    "dark", cls="cover")

# ---------- 2. Índice ----------
idx = "".join('<li><span class="num">%s</span>%s</li>' % (n, T(t.upper(), 64, "#000")) for n, t in SECTIONS)
page(title(["CONTENIDO"], 150, "#000") + '<ol class="index">%s</ol>' % idx, "light")

# ---------- 3. La marca ----------
page(
    '<div class="two">'
    '<div>' + ex % "Quiénes somos" + title(["EMPRESA DE", "SOLUCIONES", "DIGITALES."], 130, "#fff") + '</div>'
    '<div class="copy">'
    '<p class="lead">HIGHLINE es una empresa de soluciones digitales de La Paz, Bolivia, fundada por Matheo Gabriel Loayza Fernandez y Mateo Achá Morales.</p>'
    '<p>Ayudamos a que los negocios bolivianos se vean, se vendan y se ordenen, con tres líneas de trabajo:</p>'
    '<div class="services">'
    '<div><b>Se vea</b>' + T("DESARROLLO WEB", 46) + '<p>Páginas propias, gestión de dominio y mantenimiento mensual.</p></div>'
    '<div><b>Se venda</b>' + T("CONTENIDO", 46) + '<p>Videos promocionales, producción audiovisual y marketing.</p></div>'
    '<div><b>Se ordene</b>' + T("PLANTILLAS", 46) + '<p>Herramientas de inventario, organización y gestión.</p></div>'
    '</div></div></div>',
    "dark", SECTIONS[0])

# ---------- 4. Concepto ----------
page(
    '<div class="concept-mtn">%s</div>' % open(A["G"]["curvas_negro"]).read() +
    '<div class="concept">' + ex % "El concepto" + title(["TU NEGOCIO,", "MÁS ALTO."], 150, "#000") +
    '<p class="lead">La marca nace del Illimani, la montaña que cuida La Paz. La ciudad está a <span class="n">3.640</span> m; la cumbre, a <span class="n">6.438</span> m.</p>'
    '<p>Ese recorrido es lo que hacemos con cada negocio: lo llevamos de donde está hasta lo más alto. El <b class="blue">punto azul</b> marca la cima: es el único lugar donde aparece el color de acento en el logo.</p></div>',
    "light", SECTIONS[1])

# ---------- 5. Logo principal ----------
page(
    '<div class="center-logo">%s</div>' % open(LS + "highline-logo-firma-blanco.svg").read() +
    '<div class="caption-row"><div>' + ex % "Logo principal · Firma" +
    '<p>HIGHLINE parado sobre la cumbre del Illimani. Es la versión con más carácter: para portadas, la web, presentaciones y piezas grandes.</p></div>'
    '<div><b class="eyebrow">Construcción</b><p>Logotipo en Extenda 40 Hecto, en mayúsculas. La línea es la silueta real del Illimani visto desde La Paz, con sus tres picos. El punto azul marca la cumbre (Pico Sur).</p></div></div>',
    "dark", SECTIONS[2])

# ---------- 6. Versiones ----------
cards = [
    ("Logotipo", "highline-logo-blanco.svg", "Uso general: menú de la web, firmas, piezas pequeñas.", "dark"),
    ("Logotipo con frase", "highline-logo-frase-blanco.svg", "Cuando hay que explicar qué hacemos: tarjetas, presentaciones.", "dark"),
    ("Isotipo", "highline-isotipo-fondo-negro.svg", "Foto de perfil, ícono de la web y espacios cuadrados.", "iso"),
]
html = '<div class="cards3">'
for t, f, u, k in cards:
    html += '<div class="vcard %s"><div class="vimg">%s</div><b>%s</b><p>%s</p></div>' % (k, open(LS + f).read(), t, u)
page(ex % "Versiones del logo" + title(["UNA MARCA, TRES FORMAS."], 110, "#fff") + html + "</div>", "dark", SECTIONS[2])

# ---------- 7. Color del logo ----------
bgs = [
    ("Sobre negro", "#000", "highline-logo-firma-blanco.svg", "#2C2C2E"),
    ("Sobre blanco", "#fff", "highline-logo-firma-negro.svg", "#E3E3E6"),
    ("Sobre azul cobalto", COBALT, "highline-logo-blanco.svg", COBALT),
    ("Sobre fotografía oscura", "url(file://%s) center/cover" % (GR + "fondo-illimani-1920x1080.png"), "highline-logo-blanco.svg", "#000"),
]
html = '<div class="grid4">'
for t, bg, f, bd in bgs:
    html += '<div class="bgcard"><div class="bgbox" style="background:%s;border-color:%s">%s</div><p>%s</p></div>' % (bg, bd, open(LS + f).read(), t)
page(ex % "Versiones de color" + title(["COLOR DEL LOGO"], 110, "#000") + html + "</div>" +
     '<p class="note">Sobre azul cobalto el logo va siempre en blanco y el punto de la cumbre también en blanco (ver isotipo sobre azul).</p>',
     "light", SECTIONS[2])

# ---------- 8. Área de seguridad y tamaño mínimo ----------
wm = open(LS + "highline-logo-blanco.svg").read()
page(
    '<div class="two">'
    '<div>' + ex % "Área de seguridad" + title(["AIRE ALREDEDOR"], 100, "#fff") +
    '<div class="clear"><div class="clear-in">%s</div><i class="x t">x</i><i class="x r">x</i><i class="x b">x</i><i class="x l">x</i></div>' % wm +
    '<p>Deja libre alrededor del logo un espacio igual a la mitad de su alto (<b>x</b>). Ningún texto, borde o imagen entra en ese espacio.</p></div>'
    '<div>' + ex % "Tamaño mínimo" + title(["QUE SIEMPRE SE LEA"], 100, "#fff") +
    '<div class="mins">'
    '<div><div style="width:120px">%s</div><p><b>Logotipo</b><br>120 px en pantalla · 30 mm impreso</p></div>' % wm +
    '<div><div style="width:240px">%s</div><p><b>Firma</b><br>240 px en pantalla · 50 mm impreso</p></div>' % open(LS + "highline-logo-firma-blanco.svg").read() +
    '<div><div style="width:32px">%s</div><p><b>Isotipo</b><br>32 px en pantalla · 10 mm impreso</p></div>' % open(LS + "highline-isotipo-fondo-negro.svg").read() +
    '</div></div></div>',
    "dark", SECTIONS[2])

# ---------- 9. Usos incorrectos ----------
wm_b = open(LS + "highline-logo-negro.svg").read()
firma_b = open(LS + "highline-logo-firma-negro.svg").read()
bad = [
    ("No deformar", wm_b, "transform:scaleX(1.45)", "#fff"),
    ("No rotar", wm_b, "transform:rotate(-10deg)", "#fff"),
    ("No cambiar los colores", wm_b.replace('fill="#000000"', 'fill="#E91E63"'), "", "#fff"),
    ("No agregar sombras ni efectos", wm_b, "filter:drop-shadow(10px 10px 0 #2B3BFF)", "#fff"),
    ("No usar solo el contorno", wm_b.replace('fill="#000000"', 'fill="none" stroke="#000" stroke-width="14"'), "", "#fff"),
    ("No usar sobre fondos sin contraste", wm_b.replace('fill="#000000"', 'fill="#3A3A3C"'), "", "#2C2C2E"),
    ("No mover el punto de la cumbre", firma_b.replace('cx="962" cy="150"', 'cx="700" cy="232"'), "", "#fff"),
    ("No cambiar la tipografía", '<span class="fakefont">HIGHLINE</span>', "", "#fff"),
]
html = '<div class="grid4 bad">'
for t, svg, st, bg in bad:
    html += '<div class="bgcard"><div class="bgbox" style="background:%s"><div class="bad-in" style="%s">%s</div><i class="nope">✕</i></div><p>%s</p></div>' % (bg, st, svg, t)
page(ex % "Usos incorrectos" + title(["ASÍ NO"], 110, "#000") + html + "</div>", "light", SECTIONS[2])

# ---------- 10. Colores principales ----------
main = [c for c in COLORS if c[2] == "principal"]
html = '<div class="swatches">'
for n, h, g, u in main:
    r, gg, b = hex2rgb(h)
    c = rgb2cmyk(r, gg, b)
    fg = "#fff" if luminance(h) < 0.4 else "#000"
    html += ('<div class="sw" style="background:%s;color:%s">%s<dl><dt>HEX</dt><dd>%s</dd><dt>RGB</dt><dd>%d · %d · %d</dd>'
             '<dt>CMYK</dt><dd>%d · %d · %d · %d</dd></dl><p>%s</p></div>' % (h, fg, T(n.upper(), 70, fg), h, r, gg, b, *c, u))
html += "</div>"
html += ('<div class="ratio"><div style="flex:60;background:#000;color:#fff">60%% Negro</div>'
         '<div style="flex:30;background:#fff;color:#000">30%% Blanco</div>'
         '<div style="flex:10;background:%s;color:#fff">10%% Azul</div></div>' % COBALT)
page(ex % "Colores principales" + title(["NEGRO, BLANCO Y COBALTO"], 100, "#000") + html +
     '<p class="note">CMYK aproximado: para impresión pedir prueba de color. En piezas impresas grandes usar negro enriquecido C60 M40 Y40 K100.</p>',
     "light", SECTIONS[3])

# ---------- 11. Neutros, apoyo y contraste ----------
neu = [c for c in COLORS if c[2] in ("apoyo", "neutro", "estado")]
html = '<div class="neutros">'
for n, h, g, u in neu:
    html += '<div><i style="background:%s"></i><b>%s</b><code>%s</code><p>%s</p></div>' % (h, n, h, u)
html += "</div>"
combos = [("#FFFFFF", "#000000"), ("#000000", "#FFFFFF"), ("#FFFFFF", COBALT), (COBALT, "#FFFFFF"),
          ("#A1A1A6", "#000000"), ("#6E6E73", "#FFFFFF"), (COBALT, "#000000")]
cc = '<div class="combos">'
for fg, bg in combos:
    r = contrast(fg, bg)
    ok = "AA" if r >= 4.5 else ("AA grande" if r >= 3 else "No usar en texto")
    cc += '<div style="background:%s;color:%s"><span class="n">%.1f</span>:1<small>%s</small></div>' % (bg, fg, r, ok)
cc += "</div>"
page(ex % "Neutros, apoyo y contraste" + title(["LOS QUE ACOMPAÑAN"], 100, "#fff") + html +
     '<b class="eyebrow" style="margin-top:36px">Contraste de texto (WCAG)</b>' + cc, "dark", SECTIONS[3])

# ---------- 12. Tipografía ----------
alpha = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"
page(
    ex % "Tipografía" + title(["CUATRO VOCES, UNA MARCA"], 100, "#000") +
    '<div class="types">'
    '<div class="ty big"><small>Titulares y logo</small>' + T("EXTENDA HECTO", 92, "#000") + T(alpha, 52, "#000") +
    '<p>Variante 40 Hecto. Siempre en mayúsculas: logo, títulos y frases cortas. Los números de los títulos van en Bebas Neue. Zetafonts (licencia comercial).</p></div>'
    '<div class="ty"><small>Acentos</small>' + T("EXTENDA PETA", 60, "#000", key="peta") +
    '<p>Variante 80 Peta. Ancha y pesada: solo frases muy cortas o la franja de servicios.</p></div>'
    '<div class="ty"><small>Textos</small><div class="geist" style="font-size:60px;font-weight:600">Geist</div>'
    '<div class="geist" style="font-size:26px">Regular 400 · <b style="font-weight:600">Semibold 600</b> · <b>Bold 700</b></div>'
    '<p>Párrafos, menú, botones y datos. Gratis (Vercel / Google Fonts).</p></div>'
    '<div class="ty"><small>Números en titulares</small><div class="bebas" style="font-size:96px;line-height:.9">0123456789%</div>'
    '<p>Bebas Neue: cifras grandes, precios y pasos. Gratis (Google Fonts).</p></div>'
    '</div>',
    "light", SECTIONS[4])

# ---------- 13. Jerarquía ----------
page(
    '<div class="two">'
    '<div class="hier">'
    '<b class="eyebrow">Se vea</b>' + T("PÁGINAS WEB", 120) +
    '<p class="geist" style="font-size:30px;color:#fff;max-width:640px;margin-top:28px">Tu negocio con una página propia, rápida y lista para el celular.</p>'
    '<p class="geist" style="font-size:22px;color:#A1A1A6;max-width:640px">Nos encargamos también del dominio y de mantenerla al día cada mes.</p>'
    '<span class="btn">Cotizar mi página</span><span class="bignum bebas">-20%</span></div>'
    '<div class="specs"><table>'
    '<tr><td>Etiqueta</td><td>Geist 600 · 16–18 px · gris</td></tr>'
    '<tr><td>Título</td><td>Extenda 40 Hecto · mayúsculas · 64–200 px · interlineado 0.9</td></tr>'
    '<tr><td>Bajada</td><td>Geist 400 · 22–30 px · blanco o negro</td></tr>'
    '<tr><td>Texto</td><td>Geist 400 · 16–20 px · gris de texto · interlineado 1.5</td></tr>'
    '<tr><td>Botón</td><td>Geist 600 · 16 px · fondo azul cobalto · bordes redondos</td></tr>'
    '<tr><td>Números</td><td>Bebas Neue · mismo tamaño que el título</td></tr>'
    '</table></div></div>',
    "dark", SECTIONS[4])

# ---------- 14. Elementos gráficos ----------
els = [
    ("La línea del Illimani", open(A["G"]["linea"]).read(), "Silueta real con sus tres picos. Se dibuja con una línea fina, nunca rellena."),
    ("Curvas de nivel", open(A["G"]["curvas_solas"]).read(), "Líneas paralelas que dan profundidad. En fondos, siempre suaves."),
    ("El punto de la cumbre", open(A["G"]["punto"]).read(), "Azul cobalto con ondas. Marca la meta, un logro o un dato clave."),
    ("Luces de La Paz", '<svg viewBox="0 0 400 120">' + "".join(
        '<circle cx="%d" cy="%d" r="%.1f" fill="%s" opacity="%.2f"/>' % (
            (i * 53) % 400, 30 + (i * 37) % 80, 1.5 + (i % 3), COBALT if i % 7 == 0 else "#fff", 0.3 + (i % 5) / 8) for i in range(80)) + "</svg>",
     "Puntos de luz que titilan: la ciudad de noche. Algunos en azul."),
    ("La barra de servicios", '<div class="marq">' + T("WEB", 70) + '<i>/</i>' + T("REELS", 70, "transparent").replace('fill="transparent"', 'fill="none" stroke="#fff" stroke-width="1.6"') + '<i>/</i>' + T("MARKETING", 70) + "</div>",
     "Palabras en Extenda separadas por una barra azul. Algunas solo en contorno."),
    ("Negro y blanco alternado", '<div class="alt"><i></i><i></i><i></i><i></i></div>', "Las secciones alternan fondo negro y blanco, como en la web."),
]
html = '<div class="els">'
for t, art, d in els:
    html += '<div><div class="art">%s</div><b>%s</b><p>%s</p></div>' % (art, t, d)
page(ex % "Elementos gráficos" + title(["EL MUNDO HIGHLINE"], 100, "#fff") + html + "</div>", "dark", SECTIONS[5])

# ---------- 15. Voz ----------
page(
    ex % "Cómo hablamos" + title(["DIRECTO, CERCANO, PACEÑO."], 100, "#000") +
    '<div class="voice">'
    '<div><b>Directo</b><p>Frases cortas. Decimos qué hacemos y cuánto tiempo toma.</p></div>'
    '<div><b>Cercano</b><p>Tuteamos. Hablamos como socios, no como una agencia lejana.</p></div>'
    '<div><b>Moderno</b><p>Pocas palabras, mucho espacio y buena tipografía.</p></div>'
    '<div><b>Paceño</b><p>Orgullosos de La Paz y de los negocios bolivianos.</p></div>'
    '</div>'
    '<div class="dodont"><div class="do"><b>Sí</b><p>“Hacemos que tu negocio se vea, se venda y se ordene.”</p><p>“Escríbenos por WhatsApp, respondemos el mismo día.”</p></div>'
    '<div class="dont"><b>No</b><p>“Somos líderes en soluciones integrales de transformación digital 360°.”</p><p>“Estimado cliente, le informamos que…”</p></div></div>',
    "light", SECTIONS[6])

# ---------- 16. Aplicación web ----------
page(
    ex % "Aplicaciones · Página web" + title(["LA WEB"], 100, "#fff") +
    '<div class="webshots">' + img(SH + "web-intro.png", "") + img(SH + "web-cumbre.png", "") + img(SH + "web-statement.png", "") +
    '<div class="phones">' + img(SH + "movil-intro.png") + img(SH + "movil-web.png") + "</div></div>",
    "dark", SECTIONS[7])

# ---------- 17. Aplicación web 2 ----------
page(
    ex % "Aplicaciones · Página web" + title(["SERVICIOS"], 100, "#000") +
    '<div class="webshots2">' + img(SH + "web-paginas.png") + img(SH + "web-contenido.png") + img(SH + "web-plantillas.png") + img(SH + "web-contacto.png") + "</div>",
    "light", SECTIONS[7])

# ---------- 18. Redes ----------
page(
    ex % "Aplicaciones · Redes sociales" + title(["REDES"], 100, "#fff") +
    '<div class="social">'
    '<div><div class="sbox">' + img(AP + "foto-de-perfil-1080x1080.png", "border-radius:50%") + '</div><p>Foto de perfil<br><small>Isotipo sobre negro</small></p></div>'
    '<div><div class="sbox">' + img(AP + "plantilla-post-1080x1080.png") + '</div><p>Post 1080×1080</p></div>'
    '<div><div class="sbox tall">' + img(AP + "plantilla-historia-1080x1920.png") + '</div><p>Historia 1080×1920</p></div>'
    '</div>',
    "dark", SECTIONS[7])

# ---------- 19. Cierre ----------
page(
    '<div class="cover-mtn">%s</div>' % mtn +
    '<div class="close">%s' % open(LS + "highline-logo-blanco.svg").read() +
    '<div class="contacts"><div><b>WhatsApp</b><p>Matheo Loayza · +591 772 36875<br>Mateo Achá · +591 758 18912</p></div>'
    '<div><b>Agenda</b><p>calendly.com/highline-bo/cotizacion-highline</p></div>'
    '<div><b>Base</b><p>La Paz, Bolivia · 3.640 m</p></div></div></div>',
    "dark", cls="cover")

CSS = open(os.path.join(HERE, "manual.css")).read().replace("%SITE%", "/home/user/Highline/")
html = ('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>HIGHLINE · Manual de marca</title><style>%s</style></head><body>%s</body></html>'
        % (CSS, "".join(pages)))
open(os.path.join(HERE, "manual.html"), "w").write(html)
print("páginas:", len(pages))
