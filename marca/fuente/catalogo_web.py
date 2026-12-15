"""Versión del catálogo para la página completa: assets/js/catalogo.js (+ sección #precios en index.html).
Se arma desde el mismo catalogo/index.html, así los dos quedan iguales."""
import json, re
SITE = "/home/user/Highline/"
std = open(SITE + "catalogo/index.html").read()
tpl = open(__import__("os").path.dirname(__file__) + "/catalogo_tpl.html").read()

data_js = std.split("<script>", 1)[1].split("</script>", 1)[0].strip()
css = tpl.split("{{FONTCSS}}\n", 1)[1].split("</style>", 1)[0]
consts = std.split("<script>\nconst TITLES", 1)[1].split("</script>", 1)[0]
consts = "const TITLES" + consts
logic = std.rsplit("<script>\n(function () {", 1)[1].split("</script>", 1)[0]
logic = "(function () {" + logic
body = std.split("</header>", 1)[1].split("<footer>", 1)[0]
toast = '<div class="toast" id="toast" role="status"></div>'

# ---- CSS del contenedor aislado ----
pi = css.index("/* ---------- impresión / PDF")
print_css, css = css[pi:], css[:pi]
R = [(":root{", ":host{"),
     ("html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}\n", ""),
     ("body{font-family:var(--arimo);background:#fff;color:#000;-webkit-font-smoothing:antialiased;line-height:1.45}",
      ":host{all:initial;display:block;font-family:var(--arimo);background:#fff;color:#000;-webkit-font-smoothing:antialiased;line-height:1.45;font-size:16px}"),
     ("  body{padding-bottom:96px}\n", ""),
     ("#doc{display:none}\n", ""),
     (".sum{position:sticky;top:84px;", ".sum{position:sticky;top:calc(var(--nav-h,72px) + 16px);"),
     ("max-height:calc(100vh - 104px)}", "max-height:calc(100vh - var(--nav-h,72px) - 32px)}"),
     ("scroll-margin-top:60px", "scroll-margin-top:calc(var(--nav-h,72px) + 10px)"),
     ]
for a, b in R:
    assert a in css, a
    css = css.replace(a, b)
css = re.sub(r"\n\s*\n", "\n", css)
# ---- CSS del documento: fuentes y PDF ----
print_css = (print_css.replace("body>*:not(#doc)", "body.hlc-print>*:not(#hl-cat-doc)")
             .replace("  body{padding:0;background:#fff}", "  body.hlc-print{padding:0;background:#fff}")
             .replace("#doc", "#hl-cat-doc"))
doc_css = ('@font-face{font-family:"Arimo";src:url(assets/fonts/arimo-latin-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}'
           '@font-face{font-family:"Arimo";src:url(assets/fonts/arimo-latin-700-normal.woff2) format("woff2");font-weight:700;font-display:swap}'
           '#hl-cat-doc{display:none;--bebas:"Bebas Neue",Impact,sans-serif;font-family:"Arimo",Arial,sans-serif}\n' + print_css)

out = ("/* =====================================================================\n"
       "   HIGHLINE · Catálogo y cotizador (sección #precios de la página)\n"
       "   Edita precios y opciones en DATA, justo debajo. Es la misma lista que\n"
       "   está al inicio de catalogo/index.html: si cambias algo, cámbialo en los dos.\n"
       "   ===================================================================== */\n"
       + data_js.split("*/", 1)[1].strip() + "\n\n"
       + consts.strip() + "\n"
       "const HL_SHADOW_CSS = " + json.dumps(css, ensure_ascii=False) + ";\n"
       "const HL_DOC_CSS = " + json.dumps(doc_css, ensure_ascii=False) + ";\n"
       "const HL_MARKUP = " + json.dumps(body.strip() + toast, ensure_ascii=False) + ";\n"
       "(function () {\n"
       "  var host = document.getElementById(\"hl-catalogo\");\n"
       "  if (!host || !host.attachShadow) return;\n"
       "  var st = document.createElement(\"style\"); st.textContent = HL_DOC_CSS; document.head.appendChild(st);\n"
       "  var doc = document.createElement(\"div\"); doc.id = \"hl-cat-doc\"; document.body.appendChild(doc);\n"
       "  var root = host.attachShadow({ mode: \"open\" });\n"
       "  root.innerHTML = \"<style>\" + HL_SHADOW_CSS + \"</style>\" + HL_MARKUP;\n"
       "  window.__HLROOT = root; window.__HLDOC = doc;\n"
       "})();\n"
       "if (window.__HLROOT) " + logic.strip() + "\n")
open(SITE + "assets/js/catalogo.js", "w").write(out)

# ---- index.html ----
ix = open(SITE + "index.html").read()
if 'id="precios"' not in ix:
    a = '    <section class="proof tone-dark" aria-labelledby="proof-title">'
    assert a in ix
    ix = ix.replace(a, '    <section class="precios tone-light" id="precios" aria-label="Precios y cotizador">\n'
                       '      <div id="hl-catalogo"><noscript><p style="padding:80px 24px;text-align:center">Activa JavaScript para ver precios y cotizar.</p></noscript></div>\n'
                       '    </section>\n\n' + a, 1)
    a = '      <a href="#nosotros">Nosotros</a>'
    ix = ix.replace(a, '      <a href="#precios">Precios</a>\n' + a, 1)
    for wa, go, lbl in (("web", "web", "Ver precios"), ("contenido", "contenido", "Ver precios"), ("plantillas", "app", "Ver precios")):
        m = re.search(r'(            <a class="btn btn--solid" data-wa="%s" href="#contacto">.*?</a>\n)' % wa, ix, re.S)
        ix = ix.replace(m.group(1), m.group(1) + '            <a class="btn btn--line" href="#precios" data-cat-go="%s">%s</a>\n' % (go, lbl), 1)
    a = '  <script src="assets/js/main.js" defer></script>'
    ix = ix.replace(a, '  <script src="assets/js/catalogo.js" defer></script>\n' + a, 1)
    open(SITE + "index.html", "w").write(ix)
print("ok", len(out) // 1024, "KB")
