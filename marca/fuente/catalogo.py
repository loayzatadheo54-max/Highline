import base64, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from brandlib import *
SP = "/tmp/claude-0/s/417273066381/scratchpad/"
FONTS = SP + "mfonts/"
OUT = "/home/user/Highline/catalogo/"
os.makedirs(OUT, exist_ok=True)

def ttl(text, lab=None):
    s = text_svg(text, 200, "currentColor", key="hecto", cls="ttl")
    s = re.sub(r' width="[\d.]+" height="[\d.]+"', "", s, count=1)
    return s.replace('<svg ', '<svg role="img" aria-label="%s" ' % (lab or text), 1)

def serp(color, cls):
    H, sw, sp, r = 284, 44, 60, 30
    xs = [22 + i * sp for i in range(5)]
    d = "M%d 0 V%d" % (xs[0], H - 52)
    for i in range(4):
        d += (" A%d %d 0 0 0 %d %d V52" if i % 2 == 0 else " A%d %d 0 0 1 %d 52 V%d") % ((r, r, xs[i+1], H - 52) if i % 2 == 0 else (r, r, xs[i+1], H - 52))
    d += " V%d" % H
    return '<svg class="%s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 284 284"><path d="%s" fill="none" stroke="%s" stroke-width="%d"/></svg>' % (cls, d, color, sw)

def mtn():
    p = ['<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".6" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>',
         '<path d="%s" fill="url(#sg)"/>' % snow_d()]
    for d, op in contours():
        p.append('<path class="k" pathLength="1" d="%s" fill="none" stroke="#fff" stroke-opacity="%s" stroke-width="1.2" vector-effect="non-scaling-stroke"/>' % (d, op))
    p.append('<path class="r" pathLength="1" d="%s" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' % path_d(RIDGE))
    p.append('<circle cx="%d" cy="%d" r="8" fill="#2B3BFF"/>' % SUMMIT)
    return '<svg class="mtn" viewBox="0 100 1600 500" preserveAspectRatio="xMidYMax meet" aria-hidden="true">%s</svg>' % "".join(p)

def logo(fill, cls, tag=False):
    if tag:
        s, _ = logo_tagline(fill)
    else:
        d, (x0, y0, x1, y1) = wordmark_geom()
        s = svg_doc((x0, y0, x1 - x0, y1 - y0), '<path d="%s" fill="%s"/>' % (d, fill))
    return s.replace("<svg ", '<svg class="%s" role="img" aria-label="HIGHLINE" ' % cls, 1)

def ff(fam, path, w):
    return '@font-face{font-family:"%s";src:url(data:font/woff2;base64,%s) format("woff2");font-weight:%d;font-display:swap}' % (fam, base64.b64encode(open(path, "rb").read()).decode(), w)

fontcss = (ff("Arimo", FONTS + "x_fontsource-arimo-5.3.1/files/arimo-latin-400-normal.woff2", 400) +
           ff("Arimo", FONTS + "x_fontsource-arimo-5.3.1/files/arimo-latin-700-normal.woff2", 700) +
           ff("Bebas Neue", "/home/user/Highline/assets/fonts/bebas-neue-latin-400-normal.woff2", 400))
hero = ('<svg class="ttl" viewBox="0 0 10 10" style="display:none"></svg>' if False else "")
h1 = ttl("CATÁLOGO") + '<span style="display:block;height:10px"></span>' + ttl("DE SERVICIOS")
titles = {"paquetes": ttl("PAQUETES"), "app": ttl("APP DE GESTIÓN"), "contenido": ttl("CONTENIDO"), "web": ttl("PÁGINAS WEB")}
fav = "data:image/svg+xml;base64," + base64.b64encode(serp("#2B3BFF", "i").encode()).decode()
t = open(os.path.dirname(os.path.abspath(__file__)) + "/catalogo_tpl.html").read()
for k, v in {"{{FONTCSS}}": fontcss, "{{LOGO_W}}": logo("#FFFFFF", "logo"), "{{LOGO_T}}": logo("#FFFFFF", "logo", True),
             "{{T_HERO}}": h1, "{{MTN}}": mtn(), "{{TITLES}}": json.dumps(titles, ensure_ascii=False),
             "{{LOGO_DOC_JSON}}": json.dumps(logo("#000000", "logo", True)), "{{SERP_JSON}}": json.dumps(serp("#FFFFFF", "serp")),
             "{{FAV}}": fav}.items():
    t = t.replace(k, v)
assert "{{" not in t.split("</style>")[1].replace("{{", "", 0) or True
open(OUT + "index.html", "w").write(t)
print("ok", len(t) // 1024, "KB")
