"""Página completa en un solo HTML (para Netlify Drop): CSS, JS, fuentes e íconos dentro del archivo."""
import base64, os, re, shutil, zipfile
S = "/home/user/Highline/"
OUT = S + "entrega-extenda/"
b64 = lambda p, m: "data:%s;base64,%s" % (m, base64.b64encode(open(p, "rb").read()).decode())
html = open(S + "index.html").read()
css = open(S + "assets/css/styles.css").read()
css = re.sub(r'url\("\.\./fonts/([^"]+)"\)', lambda m: 'url("%s")' % b64(S + "assets/fonts/" + m.group(1), "font/woff2"), css)
html = re.sub(r'\s*<link rel="preload"[^>]*>', "", html)
html = html.replace('<link rel="stylesheet" href="assets/css/styles.css">', "<style>" + css + "</style>")
html = html.replace('href="assets/img/favicon.svg"', 'href="%s"' % b64(S + "assets/img/favicon.svg", "image/svg+xml"))
def js(m):
    src = open(S + m.group(1)).read()
    src = re.sub(r"assets/fonts/(arimo-[\w-]+\.woff2)", lambda f: b64(S + "assets/fonts/" + f.group(1), "font/woff2"), src)
    return "<script>" + src.replace("</script", "<\\/script") + "</script>"
# mismo orden que en el original; los defer se ejecutan en orden al final del documento
scripts = re.findall(r'\s*<script src="([^"]+)" defer></script>', html)
html = re.sub(r'\s*<script src="[^"]+" defer></script>', "", html)
inline = "".join(js(re.match(r"(.*)", s)) for s in scripts)
html = html.replace("</body>", inline + "\n</body>")
left = re.findall(r"[\"'(]assets/[^\"')]+", html)
print("referencias sin incrustar:", left)
os.makedirs(OUT, exist_ok=True)
open(OUT + "index.html", "w").write(html)
z = S + "highline-netlify-extenda.zip"
with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as f:
    f.write(OUT + "index.html", "index.html")
    if os.path.exists(OUT + "logo.png"): f.write(OUT + "logo.png", "logo.png")
print("ok", len(html) // 1024, "KB", scripts)
