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

/* ---- Enlaces ---- */
document.querySelectorAll("[data-wa]").forEach((a) => {
  const msg = WA_MESSAGES[a.dataset.wa] || WA_MESSAGES.general;
  a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  a.target = "_blank";
  a.rel = "noopener";
});
document.querySelectorAll("[data-calendly]").forEach((a) => {
  a.href = CONFIG.calendly;
  a.target = "_blank";
  a.rel = "noopener";
});
document.querySelectorAll("[data-social]").forEach((a) => {
  a.href = CONFIG.social[a.dataset.social] || "#";
  a.target = "_blank";
  a.rel = "noopener";
});
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduceMotion) document.documentElement.classList.add("anim");

/* ---- Visuales de servicios: se arman una vez al entrar en pantalla ---- */
const visuals = document.querySelectorAll(".visual");
if (reduceMotion || !("IntersectionObserver" in window)) {
  visuals.forEach((v) => v.classList.add("is-in"));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.35 }
  );
  visuals.forEach((v) => io.observe(v));
}

/* ---- Logo: de pantalla completa al menú ---- */
function initBrand() {
  const brand = document.querySelector(".brand");
  const word = brand.querySelector(".brand__word");
  const tag = brand.querySelector(".brand__tag");
  const nav = document.querySelector(".nav");
  const hero = document.querySelector(".hero");
  const bar = document.querySelector(".navbar-bg");
  const heroFoot = document.querySelector(".hero__foot");

  const navH = () => nav.offsetHeight;
  const pad = () => parseFloat(getComputedStyle(nav).paddingLeft);
  // Ancho final del logo en el menú
  const targetW = () => (window.innerWidth < 760 ? 118 : 150);

  const start = () => {
    const w = brand.offsetWidth, h = brand.offsetHeight;
    return { x: (window.innerWidth - w) / 2, y: (window.innerHeight - h) / 2 };
  };
  const endScale = () => targetW() / word.offsetWidth;
  const end = () => {
    const s = endScale();
    return { x: pad(), y: (navH() - word.offsetHeight * s) / 2, s };
  };

  if (!window.gsap || !window.ScrollTrigger) {
    // Sin GSAP: el logo se queda directamente en el menú
    const e = end();
    brand.style.transform = `translate(${e.x}px, ${e.y}px) scale(${e.s})`;
    tag.style.opacity = 0;
    nav.classList.add("is-on");
    bar.classList.add("is-on");
    brand.classList.add("is-ready");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  gsap.set(brand, { x: () => start().x, y: () => start().y, scale: 1 });
  brand.classList.add("is-ready");

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: () => `+=${window.innerHeight * 0.85}`,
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
    { x: () => start().x, y: () => start().y, scale: 1 },
    { x: () => end().x, y: () => end().y, scale: () => end().s, ease: "power2.inOut" },
    0
  ).to(tag, { opacity: 0, duration: 0.3 }, 0)
    .to(heroFoot, { opacity: 0, duration: 0.25 }, 0);

  // Re-medir cuando la fuente termina de cargar
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initBrand);
} else {
  initBrand();
}
