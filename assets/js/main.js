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

/* ================= Intro: el Illimani en una línea ================= */
// Silueta del Illimani vista desde La Paz (viewBox 1600 x 600). Pico Sur = cumbre más alta.
const RIDGE = [
  [0, 540], [120, 528], [230, 512], [330, 490], [420, 452], [495, 404], [555, 352],
  [600, 318], [640, 286], [668, 262], [690, 248], [712, 226], [728, 214], [744, 226],
  [762, 220], [784, 206], [806, 190], [826, 178], [842, 186], [858, 180], [878, 166],
  [900, 156], [922, 146], [945, 132], [962, 142], [982, 156], [1004, 176], [1030, 196],
  [1062, 226], [1100, 262], [1150, 300], [1215, 344], [1300, 392], [1400, 440],
  [1500, 478], [1600, 500],
];
const SUMMIT = [945, 132];
const GROUND = 600;

function ridgePath(pts) {
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
}

function initHero(hasGsap) {
  const hero = $(".hero");
  const stage = $(".hero__stage", hero);
  const svg = $(".hero__mtn", stage);
  const all = $(".mtn__all", svg);
  const ridge = $(".mtn__ridge", svg);
  const contourG = $(".mtn__contours", svg);
  const summit = $(".mtn__summit", svg);
  const ring = $(".sum__ring", svg);
  const dot = $(".sum__dot", svg);
  const label = $(".sum__label", svg);
  const tick = $(".sum__tick", svg);
  const letters = $$(".hl-word span", stage);
  const tag = $(".hero__tag", stage);
  const meta = $(".hero__meta", stage);
  const altNum = $(".hero__alt b", stage);
  const foot = $(".hero__foot", stage);
  const fade = $(".hero__fade", stage);
  const nav = $(".nav");
  const bar = $(".navbar-bg");
  const setNav = (on) => { nav.classList.toggle("is-on", on); bar.classList.toggle("is-on", on); };

  // Montaña: línea principal + curvas de nivel debajo
  ridge.setAttribute("d", ridgePath(RIDGE));
  const LAYERS = 9;
  const contours = Array.from({ length: LAYERS }, (_, n) => {
    const i = n + 1;
    const k = 1 - i * 0.085;
    const pts = RIDGE.map(([x, y]) => [x + Math.sin(x / 140 + i) * 4, GROUND - (GROUND - y) * k + i * 7]);
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", ridgePath(pts));
    p.setAttribute("pathLength", "1");
    p.style.opacity = (0.55 - i * 0.045).toFixed(2);
    contourG.appendChild(p);
    return p;
  });
  ridge.setAttribute("pathLength", "1");

  summit.setAttribute("transform", `translate(${SUMMIT[0]} ${SUMMIT[1]})`);

  const fmt = (n) => Math.round(n).toLocaleString("es-BO");

  if (!hasGsap || reduceMotion) {
    setNav(true);
    return;
  }

  /* ---------- Entrada (tranquila, sin destellos) ---------- */
  gsap.set([ridge, ...contours], { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(letters, { yPercent: 110 });
  gsap.set([tag, meta, foot, label, tick], { autoAlpha: 0 });
  gsap.set(dot, { scale: 0, transformOrigin: "50% 50%" });
  gsap.set(ring, { scale: 1, opacity: 0, transformOrigin: "50% 50%" });

  const intro = gsap.timeline({ delay: 0.3, defaults: { ease: "power2.inOut" } });
  intro.to(ridge, { strokeDashoffset: 0, duration: 2.4 }, 0)
    .to(contours, { strokeDashoffset: 0, duration: 2.6, stagger: 0.12 }, 0.35)
    .to(meta, { autoAlpha: 1, duration: 1 }, 0.6)
    .to(dot, { scale: 1, duration: 0.6, ease: "back.out(2)" }, 1.55)
    .fromTo(tick, { scaleY: 0, transformOrigin: "50% 100%" }, { autoAlpha: 1, scaleY: 1, duration: 0.6, ease: "power3.out" }, 1.7)
    .fromTo(label, { x: -8 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: "power3.out" }, 1.85)
    .to(letters, { yPercent: 0, duration: 1.1, stagger: 0.06, ease: "expo.out" }, 2.0)
    .to(tag, { autoAlpha: 1, duration: 1 }, 2.7)
    .to(foot, { autoAlpha: 1, duration: 1 }, 2.9);

  // la cumbre "respira" cada pocos segundos
  gsap.timeline({ repeat: -1, repeatDelay: 2.6, delay: 2.4 })
    .fromTo(ring, { scale: 1, opacity: 0.7 }, { scale: 6, opacity: 0, duration: 2.2, ease: "power2.out" });

  /* ---------- Profundidad con el mouse ---------- */
  if (finePointer) {
    const movers = contours.map((p, i) => gsap.quickTo(p, "x", { duration: 1.4, ease: "power3.out" }));
    const ridgeX = gsap.quickTo(ridge, "x", { duration: 1.4, ease: "power3.out" });
    stage.addEventListener("pointermove", (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      ridgeX(nx * -6);
      movers.forEach((m, i) => m(nx * -(8 + i * 4)));
    });
  }

  /* ---------- Scroll: subimos a la cumbre ---------- */
  const alt = { v: 3640 };
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: () => `+=${window.innerHeight * 1.5}`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => setNav(self.progress > 0.85),
      onLeave: () => setNav(true),
      onEnterBack: () => setNav(false),
    },
  });
  tl.to(alt, { v: 6438, duration: 0.75, ease: "power1.inOut", onUpdate: () => (altNum.textContent = fmt(alt.v)) }, 0)
    .to(all, { scale: 1.45, svgOrigin: `${SUMMIT[0]} ${SUMMIT[1]}`, y: 60, duration: 0.85, ease: "power1.inOut" }, 0)
    .to(letters, { yPercent: -110, duration: 0.3, stagger: 0.02, ease: "power2.in" }, 0.08)
    .to([tag, foot], { autoAlpha: 0, duration: 0.15 }, 0.05);
  contours.forEach((p, i) => {
    tl.to(p, { y: (i + 1) * 26, opacity: 0, duration: 0.7, ease: "power1.in" }, 0.05);
  });
  tl.to(fade, { opacity: 1, duration: 0.2 }, 0.8).set({}, {}, 1);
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
