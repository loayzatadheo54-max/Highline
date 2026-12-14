/* ============ HIGHLINE ============ */

/* ---- Datos de contacto: cambia solo esto ---- */
const CONFIG = {
  whatsapp: "59170000000", // código de país 591 + número, sin espacios ni "+"
  calendly: "https://calendly.com/highline", // enlace real de Calendly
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
  a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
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

  initBrand(hasGsap);
  if (!hasGsap || reduceMotion) {
    initWebSteps(false);
    staticStates();
    return;
  }
  initMarquee();
  initWebSteps(true);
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

/* ---- Logo: render de entrada + paso al menú con el scroll ---- */
function initBrand(hasGsap) {
  const brand = $(".brand");
  const word = $(".brand__word", brand);
  const tag = $(".brand__tag", brand);
  const nav = $(".nav");
  const bar = $(".navbar-bg");
  const hero = $(".hero");
  const heroFoot = $(".hero__foot");

  const navH = () => nav.offsetHeight;
  const pad = () => parseFloat(getComputedStyle(nav).paddingLeft);
  const targetW = () => (window.innerWidth < 760 ? 118 : 150);
  const startPos = () => ({
    x: (window.innerWidth - brand.offsetWidth) / 2,
    y: (window.innerHeight - brand.offsetHeight) / 2,
  });
  const endPos = () => {
    const s = targetW() / word.offsetWidth;
    return { x: pad(), y: (navH() - word.offsetHeight * s) / 2, s };
  };

  if (!hasGsap) {
    const e = endPos();
    brand.style.transform = `translate(${e.x}px, ${e.y}px) scale(${e.s})`;
    tag.style.opacity = 0;
    [nav, bar].forEach((el) => el.classList.add("is-on"));
    brand.classList.add("is-ready");
    $(".hero__count").style.display = "none";
    return;
  }

  gsap.set(brand, { x: () => startPos().x, y: () => startPos().y, scale: 1 });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: () => `+=${window.innerHeight * 1.3}`,
      scrub: reduceMotion ? true : 0.6,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const on = self.progress > 0.92;
        nav.classList.toggle("is-on", on);
        bar.classList.toggle("is-on", on);
      },
    },
  });
  tl.fromTo(
    brand,
    { x: () => startPos().x, y: () => startPos().y, scale: 1 },
    { x: () => endPos().x, y: () => endPos().y, scale: () => endPos().s, ease: "power2.inOut" },
    0
  )
    .fromTo(tag, { opacity: 1 }, { opacity: 0, duration: 0.3, immediateRender: false }, 0)
    .fromTo(heroFoot, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2, immediateRender: false }, 0);

  const ready = document.fonts && document.fonts.ready
    ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))])
    : Promise.resolve();

  ready.then(() => {
    ScrollTrigger.refresh();
    if (reduceMotion) {
      $(".hero__count").style.display = "none";
      brand.classList.add("is-ready");
      return;
    }
    renderIntro(brand, word, tag);
    if (finePointer) initTilt(hero, word);
  });
}

function renderIntro(brand, word, tag) {
  const ghost = $(".brand__ghost", word);
  const ghostLetters = $$("span", ghost);
  const scan = $(".brand__scan", word);
  const frame = $$(".brand__frame i", brand);
  const tagLetters = $$("span:not(.gap)", tag);
  const count = $(".hero__count");
  const countNum = $("b", count);
  const line = $(".hero__line");
  const footText = $(".hero__foot p");

  gsap.set(word, { "--p": 0 });
  gsap.set(tagLetters, { opacity: 0 });
  gsap.set([footText, line], { opacity: 0 });
  brand.classList.add("is-ready");

  const counter = { v: 0 };
  const tl = gsap.timeline({ delay: 0.15 });

  tl.fromTo(frame, { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.06, ease: "power3.out" }, 0)
    .to(scan, { opacity: 1, scaleX: 1, duration: 0.7, ease: "power3.out" }, 0.1)
    .set(ghost, { opacity: 1 }, 0.3)
    .from(ghostLetters, { yPercent: 30, opacity: 0, duration: 0.5, stagger: 0.05, ease: "power3.out" }, 0.3)
    .to(word, { "--p": 1, duration: 1.25, ease: "power2.inOut" }, 0.95)
    .to(counter, {
      v: 100, duration: 2, ease: "power1.inOut",
      onUpdate: () => (countNum.textContent = Math.round(counter.v)),
    }, 0.1)
    .to(scan, { opacity: 0, scaleX: 1.15, duration: 0.45, ease: "power2.in" }, 2.15)
    .to(ghost, { opacity: 0, duration: 0.4 }, 2.2)
    .to(tagLetters, {
      opacity: 1, duration: 0.35, ease: "steps(3)",
      stagger: { each: 0.035, from: "random" },
    }, 2.0)
    .to(frame, { opacity: 0, duration: 0.5 }, 2.6)
    .to(count, { opacity: 0, duration: 0.4 }, 2.6)
    .to([footText, line], { opacity: 1, duration: 0.6 }, 2.6);
}

function initTilt(hero, word) {
  const rx = gsap.quickTo(word, "rotationX", { duration: 0.8, ease: "power3.out" });
  const ry = gsap.quickTo(word, "rotationY", { duration: 0.8, ease: "power3.out" });
  hero.addEventListener("pointermove", (e) => {
    if (window.scrollY > 40) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    ry(nx * 14);
    rx(-ny * 10);
  });
  const reset = () => { rx(0); ry(0); };
  hero.addEventListener("pointerleave", reset);
  window.addEventListener("scroll", () => { if (window.scrollY > 40) reset(); }, { passive: true });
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

/* ---- Web: 3 puntos con detalle ----
   En computadora la sección queda fija y los puntos se abren al bajar.
   En celular (o sin animación) se abren tocándolos. */
function initWebSteps(canPin) {
  const section = $("#web");
  const list = $(".steps-web", section);
  if (!list) return;
  const items = $$("li", list);
  const visual = $(".visual--web", section);
  let pinST = null;

  const setStep = (i) => {
    items.forEach((li, j) => {
      const open = j === i;
      li.classList.toggle("is-open", open);
      $("button", li).setAttribute("aria-expanded", open);
    });
    visual.dataset.step = i < 0 ? 0 : i;
  };

  items.forEach((li, i) => {
    $("button", li).addEventListener("click", () => {
      if (pinST) {
        const y = pinST.start + ((i + 0.15) / items.length) * (pinST.end - pinST.start);
        window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
      } else {
        setStep(li.classList.contains("is-open") ? -1 : i);
      }
    });
  });

  if (!canPin) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 901px)", () => {
    section.classList.add("is-pinned");
    let current = 0;
    setStep(0);
    pinST = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: () => `+=${window.innerHeight * 2}`,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const raw = self.progress * items.length;
        const i = Math.min(items.length - 1, Math.floor(raw));
        list.style.setProperty("--prog", Math.min(1, raw - i).toFixed(3));
        if (i !== current) { current = i; setStep(i); }
      },
    });
    return () => {
      section.classList.remove("is-pinned");
      pinST = null;
      setStep(0);
    };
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
