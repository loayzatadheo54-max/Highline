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
  // Video dentro del logo del inicio (ej. "assets/video/reel.mp4"). Vacío = video generado en código.
  heroVideo: "",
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

/* ================= Intro: cuerda + video dentro del logo ================= */
function initHero(hasGsap) {
  const hero = $(".hero");
  const stage = $(".hero__stage", hero);
  const mask = $(".hero__mask", stage);
  const word = $(".hero__word", stage);
  const letters = $$("span", word);
  const ropeLine = $(".rope__line", stage);
  const ropeGlow = $(".rope__glow", stage);
  const tag = $(".hero__tag", stage);
  const caption = $(".hero__caption", stage);
  const fade = $(".hero__fade", stage);
  const foot = $(".hero__foot", stage);
  const hint = $(".hero__hint", stage);
  const nav = $(".nav");
  const bar = $(".navbar-bg");
  const setNav = (on) => { nav.classList.toggle("is-on", on); bar.classList.toggle("is-on", on); };

  hint.textContent = finePointer ? "Pasa el cursor por la cuerda" : "Toca la cuerda";

  /* ---------- Video dentro de las letras ---------- */
  const video = initHeroVideo(stage);

  /* ---------- Física de la cuerda ---------- */
  const N = 48;
  let W = 0, H = 0, ropeY = 0, seg = 0;
  let pts = [];
  let letterBox = []; // centro x y peso de cada letra
  const drop = letters.map(() => ({ y: 0 }));
  let straighten = 0; // 0 = física libre, 1 = letras derechas (durante el zoom)

  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    ropeY = Math.round(H * (W < 760 ? 0.56 : 0.6));
    stage.style.setProperty("--rope-y", ropeY + "px");
    const x0 = -W * 0.04, x1 = W * 1.04;
    seg = (x1 - x0) / (N - 1);
    pts = Array.from({ length: N }, (_, i) => {
      const x = x0 + seg * i;
      return { x, y: ropeY, px: x, py: ropeY, pin: i === 0 || i === N - 1 };
    });
    // medir letras en reposo
    letters.forEach((l) => (l.style.transform = "none"));
    const sr = stage.getBoundingClientRect();
    letterBox = letters.map((l) => {
      const r = l.getBoundingClientRect();
      return { cx: r.left - sr.left + r.width / 2, w: r.width };
    });
  }

  const ropeAt = (x) => {
    const f = (x - pts[0].x) / seg;
    const i = Math.max(0, Math.min(N - 2, Math.floor(f)));
    const t = f - i;
    const a = pts[i], b = pts[i + 1];
    return { y: a.y + (b.y - a.y) * t, ang: Math.atan2(b.y - a.y, b.x - a.x) };
  };

  function kick(x, strength, radius = 120) {
    pts.forEach((p) => {
      if (p.pin) return;
      const d = Math.abs(p.x - x);
      if (d < radius) p.py -= strength * (1 - d / radius);
    });
  }

  function step() {
    const g = 0.12;
    pts.forEach((p, i) => {
      if (p.pin) return;
      // peso extra donde hay letras apoyadas
      let extra = 0;
      letterBox.forEach((b, k) => {
        if (drop[k].y > -2 && Math.abs(p.x - b.cx) < b.w / 2) extra += 0.06;
      });
      const vy = (p.y - p.py) * 0.985;
      p.py = p.y;
      p.y += vy + g + extra + (ropeY - p.y) * 0.012; // tensión: vuelve a su línea
    });
    for (let k = 0; k < 20; k++) {
      for (let i = 0; i < N - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const diff = (d - seg * 0.99) / d;
        const ox = dx * diff * 0.5, oy = dy * diff * 0.5;
        if (!a.pin) { a.x += ox; a.y += oy; }
        if (!b.pin) { b.x -= ox; b.y -= oy; }
      }
    }
  }

  function draw() {
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < N - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      d += ` Q ${pts[i].x} ${pts[i].y} ${mx} ${my}`;
    }
    d += ` L ${pts[N - 1].x} ${pts[N - 1].y}`;
    ropeLine.setAttribute("d", d);
    ropeGlow.setAttribute("d", d);

    const k = 1 - straighten;
    letters.forEach((l, i) => {
      const b = letterBox[i];
      const r = ropeAt(b.cx);
      const dy = (r.y - ropeY) * k + drop[i].y;
      const ang = r.ang * k * 0.6 * (180 / Math.PI);
      l.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0) rotate(${ang.toFixed(2)}deg)`;
    });
  }

  /* Interacción: el cursor o el dedo empujan la cuerda */
  let last = null;
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (last && straighten < 0.05) {
      const vy = y - last.y;
      const ry = ropeAt(x).y;
      if (Math.abs(y - ry) < 70) {
        pts.forEach((p) => {
          if (p.pin) return;
          const d = Math.abs(p.x - x);
          if (d < 110) p.py -= Math.max(-14, Math.min(14, vy)) * 0.45 * (1 - d / 110);
        });
      }
    }
    last = { x, y };
  });
  stage.addEventListener("pointerleave", () => (last = null));
  stage.addEventListener("pointerdown", (e) => {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (Math.abs(y - ropeAt(x).y) < 90) kick(x, -22, 160);
  });

  layout();
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layout(); if (hasGsap) ScrollTrigger.refresh(); }, 150);
  });

  /* Bucle: solo corre mientras el inicio está en pantalla */
  let running = false, raf = 0;
  const loop = () => { step(); draw(); raf = requestAnimationFrame(loop); };
  const run = (on) => {
    if (on && !running) { running = true; raf = requestAnimationFrame(loop); video.play(); }
    if (!on && running) { running = false; cancelAnimationFrame(raf); video.pause(); }
  };

  if (reduceMotion || !hasGsap) {
    // estado quieto: cuerda recta, letras apoyadas, un cuadro del video
    for (let i = 0; i < 200; i++) step();
    draw();
    video.still();
    setNav(true);
    return;
  }

  new IntersectionObserver((en) => run(en[0].isIntersecting)).observe(hero);
  run(true);

  /* Entrada: las letras caen sobre la cuerda */
  const order = [0, 7, 3, 5, 1, 6, 2, 4];
  letters.forEach((_, i) => (drop[i].y = -H * 1.1 - Math.random() * 200));
  gsap.set([tag, foot], { autoAlpha: 0 });
  const intro = gsap.timeline({ delay: 0.3 });
  order.forEach((i, n) => {
    intro.to(drop[i], {
      y: 0, duration: 0.55, ease: "power2.in",
      onComplete: () => kick(letterBox[i].cx, -16, 140),
    }, n * 0.11);
  });
  intro.to(tag, { autoAlpha: 1, duration: 0.8 }, "+=0.2")
    .to(foot, { autoAlpha: 1, duration: 0.8 }, "<0.2");

  /* Scroll: la cámara entra por la "I" y el video llena la pantalla */
  const zoomOrigin = () => {
    const b = letterBox[1];
    const wordRect = word.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    return `${b.cx}px ${wordRect.top - sr.top + wordRect.height * 0.5}px`;
  };
  const st = { v: 0 };
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: () => `+=${window.innerHeight * 2.2}`,
      pin: true,
      scrub: 0.5,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => setNav(self.progress > 0.8),
      onLeave: () => setNav(true),
      onEnterBack: () => setNav(false),
    },
  });
  tl.to(st, { v: 1, duration: 0.08, onUpdate: () => (straighten = st.v) }, 0)
    .to([ropeLine, ropeGlow, tag, foot], { autoAlpha: 0, duration: 0.08 }, 0)
    .fromTo(mask, { scale: 1, transformOrigin: zoomOrigin }, { scale: 110, transformOrigin: zoomOrigin, duration: 0.42, ease: "power3.in" }, 0.06)
    .to(mask, { autoAlpha: 0, duration: 0.04 }, 0.44)
    .fromTo(caption, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.14 }, 0.5)
    .to(caption, { autoAlpha: 0, y: -30, duration: 0.1 }, 0.78)
    .to(fade, { opacity: 1, duration: 0.14 }, 0.84)
    .set({}, {}, 1);
}

/* Video del inicio: usa CONFIG.heroVideo si existe; si no, uno generado en código */
function initHeroVideo(stage) {
  const canvas = $(".hero__video", stage);
  if (CONFIG.heroVideo) {
    const v = document.createElement("video");
    Object.assign(v, { src: CONFIG.heroVideo, muted: true, loop: true, playsInline: true, autoplay: !reduceMotion });
    v.className = "hero__video";
    v.setAttribute("aria-hidden", "true");
    canvas.replaceWith(v);
    return { play: () => v.play().catch(() => {}), pause: () => v.pause(), still: () => v.pause() };
  }

  const ctx = canvas.getContext("2d");
  const W = 640, H = 360;
  canvas.width = W; canvas.height = H;
  const BLUE = "#2b3bff";

  // grano de película
  const grain = Array.from({ length: 4 }, () => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const img = g.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 40;
    }
    g.putImageData(img, 0, 0);
    return c;
  });

  const scenes = [
    // luces en movimiento
    (t) => {
      ctx.fillStyle = "#070a2e"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < 16; k++) {
        const y = (k * 53) % H + Math.sin(t * 2 + k) * 6;
        const x = ((t * (500 + k * 40) + k * 173) % (W + 400)) - 200;
        const grd = ctx.createLinearGradient(x - 220, 0, x, 0);
        grd.addColorStop(0, "rgba(0,0,0,0)");
        grd.addColorStop(1, k % 3 ? BLUE : "#ffffff");
        ctx.fillStyle = grd;
        ctx.fillRect(x - 220, y, 220, 4 + (k % 4) * 4);
      }
      ctx.globalCompositeOperation = "source-over";
    },
    // aurora
    (t) => {
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      [[BLUE, 0.7, 260], ["#ffffff", 1.1, 140], ["#6d78ff", 0.5, 220]].forEach(([c, s, r], i) => {
        const x = W / 2 + Math.cos(t * s + i * 2) * W * 0.32;
        const y = H / 2 + Math.sin(t * s * 1.3 + i) * H * 0.3;
        const grd = ctx.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, c); grd.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      });
      ctx.globalCompositeOperation = "source-over";
    },
    // ondas de sonido
    (t) => {
      ctx.fillStyle = BLUE; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#ffffff";
      for (let i = 0; i < 8; i++) {
        const r = (t * 220 + i * 70) % 560;
        ctx.globalAlpha = 1 - r / 560;
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(W * 0.5, H * 0.55, r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
    // muro de contenido
    (t) => {
      ctx.fillStyle = "#0d0d0f"; ctx.fillRect(0, 0, W, H);
      const cols = 8, rows = 4, gw = W / cols, gh = H / rows;
      const pal = ["#ffffff", BLUE, "#2c2c2e", "#8e8e93", BLUE];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const n = Math.floor(t * 6 + r * 3 + c * 7) ;
        ctx.fillStyle = pal[(n * 7 + c + r) % pal.length];
        const off = ((t * 60) % gw);
        ctx.fillRect(c * gw + 4 - off, r * gh + 4, gw - 8, gh - 8);
        ctx.fillRect(c * gw + 4 - off + W, r * gh + 4, gw - 8, gh - 8);
      }
    },
  ];

  const CUT = 1.5;
  let t0 = performance.now(), raf = 0, playing = false, lastScene = -1;
  function frame(now) {
    const t = Math.max(0, (now - t0) / 1000);
    const idx = Math.floor(t / CUT) % scenes.length;
    const lt = t % CUT;
    ctx.save();
    // movimiento de cámara lento
    const z = 1 + lt * 0.04;
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    scenes[idx](t);
    ctx.restore();
    if (idx !== lastScene) { ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(0, 0, W, H); lastScene = idx; }
    const gimg = grain[Math.floor(t * 24) % grain.length];
    for (let x = 0; x < W; x += 128) for (let y = 0; y < H; y += 128) ctx.drawImage(gimg, x, y);
    if (playing) raf = requestAnimationFrame(frame);
  }
  return {
    play: () => { if (!playing) { playing = true; raf = requestAnimationFrame(frame); } },
    pause: () => { playing = false; cancelAnimationFrame(raf); },
    still: () => frame(t0 + 400),
  };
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
