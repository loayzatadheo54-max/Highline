/* ============ HIGHLINE ============ */

/* ---- Datos de contacto: cambia solo esto ---- */
const CONFIG = {
  // WhatsApp: código de país 591 + número, sin espacios ni "+".
  // Los botones generales y de cotizar escriben al primero (principal).
  whatsapp: {
    matheo: "59177236875", // Matheo Loayza
    mateo: "59175818912",  // Mateo Achá
  },
  whatsappPrincipal: "matheo",
  calendly: "https://calendly.com/highline-bo/cotizacion-highline",
  social: {
    instagram: "https://instagram.com/",
    tiktok: "https://tiktok.com/",
    facebook: "https://facebook.com/",
  },
};

const WA_MESSAGES = {
  general: "Hola HIGHLINE, quiero información sobre sus servicios.",
  web: "Hola HIGHLINE, quiero cotizar una página web para mi negocio.",
  contenido: "Hola HIGHLINE, quiero cotizar contenido promocional para mi marca.",
  plantillas: "Hola HIGHLINE, quiero cotizar una plantilla para organizar mi negocio.",
};

document.documentElement.classList.add("js");
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---- Enlaces ---- */
$$("[data-wa]").forEach((a) => {
  const msg = WA_MESSAGES[a.dataset.wa] || WA_MESSAGES.general;
  const num = CONFIG.whatsapp[a.dataset.waTo] || CONFIG.whatsapp[CONFIG.whatsappPrincipal];
  a.href = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  a.target = "_blank";
  a.rel = "noopener";
});
$$("[data-calendly]").forEach((a) => {
  a.href = CONFIG.calendly;
  a.target = "_blank";
  a.rel = "noopener";
});
$$("[data-social]").forEach((a) => {
  a.href = CONFIG.social[a.dataset.social] || "#";
  a.target = "_blank";
  a.rel = "noopener";
});
$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
if (!reduceMotion) document.documentElement.classList.add("anim");

/* ---- Onda de audio del editor ---- */
const wave = $(".wave");
if (wave) {
  wave.innerHTML = Array.from({ length: 56 }, (_, i) => {
    const a = 0.25 + Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)) * 0.75;
    return `<i style="--a:${a.toFixed(2)}"></i>`;
  }).join("");
}

/* ---- Visuales: se arman una vez al entrar en pantalla ---- */
const visuals = $$(".visual");
if (reduceMotion || !("IntersectionObserver" in window)) {
  visuals.forEach((v) => v.classList.add("is-in"));
} else {
  const revealIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          revealIO.unobserve(e.target);
        }
      });
    },
    { threshold: 0.3 }
  );
  visuals.forEach((v) => revealIO.observe(v));
}

/* ================= GSAP ================= */
function start() {
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  initHero(hasGsap);
  if (!hasGsap || reduceMotion) {
    initWebSteps();
    staticStates();
    return;
  }
  initMarquee();
  initWebSteps();
  initWebLoop();
  initStudioLoop();
  initSheetLoop();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}

/* Reproduce una animación solo mientras su sección está en pantalla */
function playInView(el, anims) {
  const list = [].concat(anims);
  list.forEach((a) => a.pause());
  ScrollTrigger.create({
    trigger: el,
    start: "top 85%",
    end: "bottom 10%",
    onToggle: (self) => list.forEach((a) => (self.isActive ? a.play() : a.pause())),
  });
}

/* ================= Intro: el Illimani sobre La Paz ================= */
// Silueta del Illimani vista desde La Paz (viewBox 1600 x 600).
// Macizo ancho con tres cumbres: Pico Norte (izq.), Pico Central y Pico Sur (der., la más alta).
const RIDGE = [
  [0, 528], [140, 516], [260, 498], [350, 474], [420, 440], [470, 402], [510, 352],
  [540, 304], [562, 268], [580, 246], [598, 226], [612, 214], [626, 224], [642, 238],
  [662, 232], [690, 230], [716, 220], [742, 206], [766, 196], [788, 188], [804, 194],
  [822, 206], [842, 202], [866, 192], [892, 180], [918, 168], [942, 158], [962, 150],
  [980, 158], [1000, 170], [1024, 190], [1050, 214], [1078, 246], [1110, 286],
  [1150, 330], [1205, 372], [1280, 414], [1370, 452], [1480, 482], [1600, 500],
];
const SUMMIT = [962, 150];
const GROUND = 600;
const FAR_L = [[0, 470], [70, 446], [130, 418], [180, 392], [214, 372], [240, 382], [272, 364], [310, 380], [360, 404], [430, 436], [520, 470]];
const FAR_R = [[1180, 452], [1250, 420], [1310, 396], [1352, 380], [1380, 390], [1420, 372], [1470, 386], [1530, 404], [1600, 398]];

const SVGNS = "http://www.w3.org/2000/svg";
const pathD = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
const ridgeY = (x) => {
  for (let i = 0; i < RIDGE.length - 1; i++) {
    const [x0, y0] = RIDGE[i], [x1, y1] = RIDGE[i + 1];
    if (x >= x0 && x <= x1) return y0 + (y1 - y0) * ((x - x0) / (x1 - x0));
  }
  return GROUND;
};
const el = (tag, attrs, parent) => {
  const n = document.createElementNS(SVGNS, tag);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  if (parent) parent.appendChild(n);
  return n;
};

function buildMountain(svg) {
  const far = $(".mtn__far", svg);
  const all = $(".mtn__all", svg);
  const contourG = $(".mtn__contours", svg);
  const ridge = $(".mtn__ridge", svg);
  const snow = $(".mtn__snow", svg);
  const crev = $(".mtn__crevasses", svg);
  const stars = $(".mtn__stars", svg);

  // estrellas, pocas y quietas
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 1600, y = rnd() * 260;
    if (y > ridgeY(x) - 40) continue;
    el("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (0.6 + rnd() * 1.1).toFixed(2), style: `--d:${(rnd() * 6).toFixed(2)}s;--o:${(0.25 + rnd() * 0.5).toFixed(2)}` }, stars);
  }

  // cordillera lejana
  const farPaths = [FAR_L, FAR_R].map((pts) => el("path", { d: pathD(pts), pathLength: 1 }, far));

  // nieve: desde la cresta hasta una línea irregular (lenguas de glaciar)
  const top = RIDGE.filter(([x]) => x >= 520 && x <= 1100);
  const bottom = [];
  for (let x = 1100; x >= 520; x -= 20) {
    const edge = Math.min(1, (x - 520) / 90, (1100 - x) / 90);
    const depth = (70 + Math.sin(x / 41) * 16 + Math.sin(x / 13) * 7) * Math.max(0.35, edge);
    bottom.push([x, Math.min(ridgeY(x) + depth, 470)]);
  }
  snow.setAttribute("d", pathD([...top, ...bottom]) + " Z");

  // grietas del glaciar bajando desde las cumbres
  [[612, 214], [788, 188], [962, 150], [700, 228], [880, 186]].forEach(([x, y], i) => {
    const len = 50 + (i % 3) * 20;
    el("path", { d: `M${x} ${y + 8} q ${(i % 2 ? 8 : -8)} ${len / 2} ${(i % 2 ? -4 : 6)} ${len}` }, crev);
  });

  // cuerpo negro: tapa la cordillera lejana detrás del macizo
  const body = el("path", { class: "mtn__body", d: pathD(RIDGE) + " L1600 600 L0 600 Z" });
  all.insertBefore(body, all.firstChild);
  ridge.setAttribute("d", pathD(RIDGE));
  ridge.setAttribute("pathLength", "1");

  // curvas de nivel
  const contours = Array.from({ length: 7 }, (_, n) => {
    const i = n + 1, k = 1 - i * 0.1;
    const pts = RIDGE.map(([x, y]) => [x + Math.sin(x / 150 + i) * 5, GROUND - (GROUND - y) * k + i * 9]);
    const p = el("path", { d: pathD(pts), pathLength: 1 }, contourG);
    p.style.opacity = (0.42 - i * 0.045).toFixed(2);
    return p;
  });

  $(".mtn__summit", svg).setAttribute("transform", `translate(${SUMMIT[0]} ${SUMMIT[1]})`);
  return { far, farPaths, all, ridge, snow, crev, contours, stars };
}

function buildCity(svg) {
  const lights = $(".city__lights", svg);
  const hillTop = (x, back) => back
    ? 92 + Math.sin(x / 210) * 26 + Math.sin(x / 77) * 8
    : 150 + Math.sin(x / 260 + 2) * 34 + Math.sin(x / 90) * 10;
  const hill = (back) => {
    let d = "M0 300";
    for (let x = 0; x <= 1600; x += 20) d += ` L${x} ${hillTop(x, back).toFixed(1)}`;
    return d + " L1600 300 Z";
  };
  $(".city__back", svg).setAttribute("d", hill(true));
  $(".city__front", svg).setAttribute("d", hill(false));
  // luces de la ciudad en las laderas
  let seed = 3;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 150; i++) {
    const x = rnd() * 1600;
    const back = rnd() > 0.45;
    const y0 = hillTop(x, back) + 8;
    const y = y0 + rnd() * (back ? 50 : 120);
    if (!back && y > 290) continue;
    if (back && y > hillTop(x, false) - 4) continue;
    el("circle", {
      cx: x.toFixed(1), cy: y.toFixed(1), r: (0.8 + rnd() * 1.3).toFixed(2),
      class: rnd() > 0.82 ? "is-blue" : "",
      style: `--d:${(rnd() * 5).toFixed(2)}s;--o:${(0.35 + rnd() * 0.6).toFixed(2)}`,
    }, lights);
  }
}

function initHero(hasGsap) {
  const hero = $(".hero");
  const stage = $(".hero__stage", hero);
  const svg = $(".hero__mtn", stage);
  const city = $(".hero__city", stage);
  const m = buildMountain(svg);
  buildCity(city);
  const summit = $(".mtn__summit", svg);
  const dot = $(".sum__dot", svg);
  const ring = $(".sum__ring", svg);
  const label = $(".sum__label", svg);
  const tick = $(".sum__tick", svg);
  // en pantallas angostas la etiqueta va a la izquierda de la cumbre
  if (window.innerWidth < 760) {
    label.setAttribute("transform", "translate(-14 -62)");
    label.setAttribute("text-anchor", "end");
  }
  const brand = $(".hero__brand", stage);
  const word = $(".hl-word", stage);
  const letters = $$(".hl-word span", stage);
  const tag = $(".hero__tag", stage);
  const meta = $(".hero__meta", stage);
  const altNum = $(".hero__alt b", stage);
  const foot = $(".hero__foot", stage);
  const nav = $(".nav");
  const bar = $(".navbar-bg");
  const setNav = (on) => { nav.classList.toggle("is-on", on); bar.classList.toggle("is-on", on); };
  const fmt = (n) => Math.round(n).toLocaleString("es-BO");

  if (!hasGsap || reduceMotion) {
    stage.classList.add("is-still");
    setNav(true);
    return;
  }

  // el menú aparece cuando la página ya está debajo

  /* ---------- Entrada ---------- */
  gsap.set([m.ridge, ...m.contours, ...m.farPaths], { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(m.snow, { autoAlpha: 0, y: -10 });
  gsap.set(m.crev, { autoAlpha: 0 });
  gsap.set(m.stars, { autoAlpha: 0 });
  gsap.set(city, { yPercent: 40, autoAlpha: 0 });
  gsap.set(letters, { yPercent: 110 });
  gsap.set([tag, meta, foot, label, tick], { autoAlpha: 0 });
  gsap.set(dot, { scale: 0, transformOrigin: "50% 50%" });
  gsap.set(ring, { opacity: 0, transformOrigin: "50% 50%" });

  const world = $(".hero__world", stage);
  const fade = $(".hero__fade", stage);

  // medimos sin transformaciones: el pie del logo queda justo sobre la cumbre
  let tgt = null;
  const measure = () => {
    const pw = world.style.transform, pb = word.style.transform;
    world.style.transform = "none";
    word.style.transform = "none";
    const s = dot.getBoundingClientRect();
    const b = word.getBoundingClientRect();
    const w0 = world.getBoundingClientRect();
    world.style.transform = pw;
    word.style.transform = pb;
    const cx = s.left + s.width / 2, cy = s.top + s.height / 2;
    const wide = window.innerWidth < 760 ? 130 : 210;
    return (tgt = {
      x: cx - (b.left + b.width / 2),
      y: cy - 12 - b.bottom,
      s: wide / b.width,
      // origen del zoom: la cumbre, en coordenadas del "mundo"
      ox: cx - w0.left,
      oy: cy - w0.top,
    });
  };
  const target = () => tgt || measure();
  gsap.set(word, { transformOrigin: "50% 100%" });
  const alt = { v: 3640 };

  /* ---------- Entrada: montaña y logo en grande ---------- */
  const intro = gsap.timeline({ delay: 0.25, defaults: { ease: "power2.inOut" } });
  intro.to(m.stars, { autoAlpha: 1, duration: 2 }, 0)
    .to(m.farPaths, { strokeDashoffset: 0, duration: 2.2, stagger: 0.2 }, 0)
    .to(m.ridge, { strokeDashoffset: 0, duration: 2.4 }, 0.2)
    .to(m.snow, { autoAlpha: 1, y: 0, duration: 1.6, ease: "power2.out" }, 1.5)
    .to(m.crev, { autoAlpha: 1, duration: 1.2 }, 2.0)
    .to(m.contours, { strokeDashoffset: 0, duration: 2.2, stagger: 0.12 }, 0.6)
    .to(city, { yPercent: 0, autoAlpha: 1, duration: 1.8, ease: "power3.out" }, 1.2)
    .to(meta, { autoAlpha: 1, duration: 1 }, 0.8)
    .to(dot, { scale: 1, duration: 0.6, ease: "back.out(2)" }, 2.0)
    .fromTo(tick, { scaleY: 0, transformOrigin: "50% 100%" }, { autoAlpha: 1, scaleY: 1, duration: 0.6, ease: "power3.out" }, 2.1)
    .fromTo(label, { x: -8 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: "power3.out" }, 2.2)
    .to(letters, { yPercent: 0, duration: 1.1, stagger: 0.06, ease: "expo.out" }, 1.4)
    .fromTo(tag, { letterSpacing: () => parseFloat(getComputedStyle(tag).letterSpacing) * 1.6 + "px" }, { autoAlpha: 1, letterSpacing: () => getComputedStyle(tag).letterSpacing, duration: 1.4, ease: "power3.out", clearProps: "letterSpacing" }, 2.0)
    // mini animación: las letras hacen una ola
    .to(letters, { yPercent: -7, duration: 0.32, stagger: 0.05, ease: "power2.out", yoyo: true, repeat: 1 }, 3.0)
    .to(foot, { autoAlpha: 1, duration: 1 }, 3.2);

  gsap.timeline({ repeat: -1, repeatDelay: 2.6, delay: 4 })
    .fromTo(ring, { scale: 1, opacity: 0.7 }, { scale: 6, opacity: 0, duration: 2.2, ease: "power2.out" });

  /* ---------- Profundidad con el mouse (el logo va con la montaña) ---------- */
  if (finePointer) {
    const q = (t, p) => gsap.quickTo(t, p, { duration: 1.6, ease: "power3.out" });
    const farX = q(m.far, "x"), mtnX = q(m.all, "x"), cityX = q(city, "x");
    const cityY = q(city, "y"), mtnY = q(m.all, "y");
    const brandX = q(brand, "x"), brandY = q(brand, "y");
    const calm = () => { farX(0); mtnX(0); mtnY(0); brandX(0); brandY(0); cityX(0); cityY(0); };
    stage.addEventListener("pointermove", (e) => {
      if (window.scrollY > 20) return calm();
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      farX(nx * -6); mtnX(nx * -14); mtnY(ny * -6);
      brandX(nx * -14); brandY(ny * -6);
      cityX(nx * -36); cityY(ny * -10);
    });
    window.addEventListener("scroll", () => { if (window.scrollY > 20) calm(); }, { passive: true });
  }

  /* ---------- Scroll: sube a la cima, zoom a la montaña y entra a la página ---------- */
  ScrollTrigger.addEventListener("refreshInit", () => {
    gsap.set(world, { clearProps: "transform" });
    tgt = null;
  });
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: () => `+=${window.innerHeight * 2.2}`,
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onLeave: () => setNav(true),
      onEnterBack: () => setNav(false),
      onRefresh: () => measure(),
    },
  });
  // 1) HIGHLINE sube a la cumbre
  tl.add(() => intro.progress() < 1 && intro.progress(1), 0)
    .to([tag, foot, label, tick], { autoAlpha: 0, duration: 0.08 }, 0)
    .to(word, { x: () => target().x, y: () => target().y, scale: () => target().s, duration: 0.35, ease: "power2.inOut" }, 0)
    .to(alt, { v: 6438, duration: 0.35, ease: "power2.inOut", onUpdate: () => (altNum.textContent = fmt(alt.v)) }, 0)
    // 2) llega: pulso en la cumbre
    .fromTo(ring, { scale: 1, opacity: 0.9 }, { scale: 8, opacity: 0, duration: 0.1 }, 0.35)
    // 3) zoom hacia la montaña: la cámara se mete en la nieve
    .fromTo(world, { scale: 1, x: 0, y: 0 }, {
      scale: 16,
      // la cumbre viaja al centro de la pantalla mientras nos acercamos
      x: () => window.innerWidth / 2 - target().ox,
      y: () => window.innerHeight * 0.45 - target().oy,
      transformOrigin: () => `${target().ox}px ${target().oy}px`,
      duration: 0.58, ease: "power2.in",
    }, 0.42)
    .to(city, { yPercent: 80, duration: 0.3, ease: "power2.in" }, 0.45)
    .to(m.stars, { autoAlpha: 0, duration: 0.2 }, 0.5)
    .to(meta, { autoAlpha: 0, duration: 0.15 }, 0.5)
    // la nieve se vuelve el blanco de la siguiente sección
    .fromTo(fade, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.in" }, 0.8);
}

/* ---- Franja de texto ---- */
function initMarquee() {
  const marquee = $(".marquee");
  if (!marquee) return;
  $$(".marquee__row", marquee).forEach((row) => {
    const dir = Number(row.dataset.dir);
    gsap.fromTo(
      row,
      { xPercent: dir < 0 ? 0 : -30 },
      {
        xPercent: dir < 0 ? -30 : 0,
        ease: "none",
        scrollTrigger: { trigger: marquee, start: "top bottom", end: "bottom top", scrub: 0.4 },
      }
    );
  });
}

/* ---- Servicios: puntos con detalle que se abren al tocarlos ---- */
function initWebSteps() {
  $$(".acc").forEach((list) => {
    const items = $$(":scope > li", list);
    const visual = $(".visual", list.closest(".service"));

    const setStep = (i) => {
      items.forEach((li, j) => {
        const open = j === i;
        li.classList.toggle("is-open", open);
        $("button", li).setAttribute("aria-expanded", open);
      });
      if (visual) visual.dataset.step = i < 0 ? 0 : i;
    };

    items.forEach((li, i) => {
      $("button", li).addEventListener("click", () => {
        setStep(li.classList.contains("is-open") ? -1 : i);
      });
    });
  });
}

/* ---- Web: cursor que navega y hace clic ---- */
function initWebLoop() {
  const v = $(".visual--web");
  if (!v) return;
  const cursor = $(".cursor", v);
  const btn = $(".bp__btn", v);
  const miniBtn = $(".mini__btn", v);

  const at = (el, fx = 0.5, fy = 0.6) => () => {
    const r = el.getBoundingClientRect();
    const o = v.getBoundingClientRect();
    return { x: r.left - o.left + r.width * fx, y: r.top - o.top + r.height * fy };
  };
  const toBtn = at(btn);
  const toMini = at(miniBtn);
  const click = (el) => () => {
    el.classList.add("is-click");
    setTimeout(() => el.classList.remove("is-click"), 220);
  };

  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8, repeatRefresh: true, delay: 1 });
  tl.set(cursor, { left: 0, top: 0, x: () => v.offsetWidth * 0.62, y: () => v.offsetHeight * 0.9, opacity: 0 })
    .to(cursor, { opacity: 1, duration: 0.3 })
    .to(cursor, { x: () => toBtn().x, y: () => toBtn().y, duration: 1, ease: "power2.inOut" })
    .to(cursor, { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1 })
    .call(click(btn), null, "<")
    .to(cursor, { x: () => toMini().x, y: () => toMini().y, duration: 1.1, ease: "power2.inOut" }, "+=0.5")
    .to(cursor, { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1 })
    .call(click(miniBtn), null, "<")
    .to(cursor, { opacity: 0, duration: 0.4 }, "+=0.6");

  playInView(v, tl);
}

/* ---- Contenido: reel de 3 escenas sincronizado con el editor ---- */
function initStudioLoop() {
  const v = $(".visual--video");
  if (!v) return;
  const s1 = $(".scene--1", v), s2 = $(".scene--2", v), s3 = $(".scene--3", v);
  const bars = $$(".stories b", v);
  const kin = $$(".kin span", v);
  const head = $(".playhead i", v);
  const tc = $(".tc", v);
  const D = 6; // segundos por vuelta
  const pad = (n) => String(n).padStart(2, "0");

  const tl = gsap.timeline({ repeat: -1, defaults: { ease: "power3.out" } });

  // estado de inicio de cada vuelta
  tl.set(s1, { opacity: 1 }, 0)
    .set([s2, s3], { opacity: 0 }, 0)
    .set(bars, { scaleX: 0 }, 0)
    .set(kin, { opacity: 0 }, 0);

  // cabezal + código de tiempo
  tl.fromTo(head, { left: "0%" }, {
    left: "100%", duration: D, ease: "none",
    onUpdate() {
      const t = this.progress() * 15;
      tc.textContent = `00:00:${pad(Math.floor(t))}:${pad(Math.floor((t % 1) * 30))}`;
    },
  }, 0);

  // barras tipo historias
  bars.forEach((b, i) => tl.to(b, { scaleX: 1, duration: 2, ease: "none" }, i * 2));

  // escena 1: producto
  tl.fromTo($(".s1-orb", v), { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.6)" }, 0)
    .fromTo($(".s1-ring", v), { scale: 0.7, rotation: -60, opacity: 0 }, { scale: 1, rotation: 40, opacity: 1, duration: 2, ease: "power2.out" }, 0)
    .fromTo($(".s1-title", v), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6 }, 0.35)
    .fromTo($(".s1-sub", v), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.6);

  // corte a escena 2: tipografía cinética
  tl.set(s1, { opacity: 0 }, 2).set(s2, { opacity: 1 }, 2);
  kin.forEach((k, i) => {
    const t = 2 + i * 0.5;
    tl.fromTo(k, { opacity: 1, scale: 1.35 }, { scale: 1, duration: 0.35, ease: "expo.out", immediateRender: false }, t);
    if (i < kin.length - 1) tl.set(k, { opacity: 0 }, t + 0.5);
  });

  // corte a escena 3: oferta
  tl.set(s2, { opacity: 0 }, 4).set(s3, { opacity: 1 }, 4)
    .fromTo($(".s3-big", v), { scale: 1.7, opacity: 0, transformOrigin: "left center" }, { scale: 1, opacity: 1, duration: 0.5, ease: "expo.out" }, 4)
    .fromTo($(".s3-sub", v), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, 4.25)
    .fromTo($(".s3-cta", v), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 4.45)
    .to($(".s3-cta", v), { scale: 1.07, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 5.1);

  tl.set({}, {}, D);

  // onda de audio viva
  const waveAnim = gsap.to($$(".wave i", v), {
    scaleY: () => gsap.utils.random(0.35, 1.25),
    duration: 0.28,
    ease: "sine.inOut",
    stagger: { each: 0.012, repeat: -1, yoyo: true },
    repeatRefresh: true,
  });

  playInView(v, [tl, waveAnim]);
}

/* ---- Plantillas: gráfico que crece y stock que se repone ---- */
function initSheetLoop() {
  const v = $(".visual--sheet");
  if (!v) return;
  const bars = $$(".chart__bars i", v);
  const num = $(".chart__num", v);
  const row = $(".sheet__row--restock", v);
  const bar = $(".bar", row);
  const tag = $(".tag", row);
  const total = { v: 0 };

  const intro = gsap.timeline({ paused: true });
  intro.fromTo(bars, { scaleY: 0 }, { scaleY: 1, duration: 0.8, stagger: 0.07, ease: "power3.out" }, 0.3)
    .to(total, {
      v: 12480, duration: 1.4, ease: "power2.out",
      onUpdate: () => (num.textContent = Math.round(total.v).toLocaleString("es-BO")),
    }, 0.3);
  ScrollTrigger.create({ trigger: v, start: "top 75%", once: true, onEnter: () => intro.play() });

  const setStock = (val, label, warn) => () => {
    bar.style.setProperty("--v", val);
    tag.textContent = label;
    tag.classList.toggle("tag--warn", warn);
    row.classList.add("is-flash");
    setTimeout(() => row.classList.remove("is-flash"), 500);
  };
  const loop = gsap.timeline({ repeat: -1, delay: 2.5 });
  loop.call(setStock(".9", "Ok", false), null, 0)
    .call(setStock(".12", "Pedir", true), null, 3.5)
    .set({}, {}, 6);

  playInView(v, loop);
}

/* ---- Sin animación: todo en su estado final ---- */
function staticStates() {
  const num = $(".chart__num");
  if (num) num.textContent = (12480).toLocaleString("es-BO");
  $$(".scene--2, .scene--3").forEach((s) => (s.style.opacity = 0));
  $$(".stories b").forEach((b, i) => (b.style.transform = `scaleX(${i === 0 ? 0.6 : 0})`));
  const head = $(".playhead i");
  if (head) head.style.left = "20%";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start);
} else {
  start();
}
