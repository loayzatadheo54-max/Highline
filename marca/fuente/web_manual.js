(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobile = window.matchMedia("(max-width: 760px)").matches;
  var secs = $$(".pg");
  var total = secs.length;

  function goTop() { window.scrollTo(0, 0); }
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  goTop();
  window.addEventListener("beforeunload", goTop);
  window.addEventListener("pageshow", goTop);

  /* ---------- barra superior, puntos y progreso ---------- */
  var nameEl = $(".top-name"), numEl = $(".top-n b"), bar = $(".top-bar");
  var dots = $$(".dots a");
  function setCurrent(i) {
    var s = secs[i]; if (!s) return;
    var tone = s.dataset.tone;
    document.body.classList.toggle("on-light", tone === "light" || tone === "white");
    document.body.classList.toggle("on-blue", tone === "blue");
    document.body.classList.toggle("on-cover", s.id === "portada");
    nameEl.textContent = s.dataset.name;
    numEl.textContent = (i + 1 < 10 ? "0" : "") + (i + 1);
    dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });
  }
  function onScroll() {
    var y = window.scrollY + 40, cur = 0;
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= 40) cur = i; });
    // la mitad partida Misión/Visión: el texto de la barra sigue el tono de la mitad derecha
    setCurrent(cur);
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- copiar colores ---------- */
  var toast = $(".toast"), tt;
  function say(msg) {
    toast.textContent = msg; toast.classList.add("is-on");
    clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("is-on"); }, 1800);
  }
  $$(".pcard").forEach(function (b) {
    b.addEventListener("click", function () {
      var hex = b.dataset.hex;
      var done = function () { say("Copiado " + hex); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(hex).then(done, done);
      else {
        var t = document.createElement("textarea"); t.value = hex; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); } catch (e) {} t.remove(); done();
      }
      if (window.gsap && !reduce) gsap.fromTo(b.querySelector(".iso path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" });
    });
  });

  var fmt = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); };

  if (!window.gsap || reduce) {
    $$(".alt-n").forEach(function (e) { e.textContent = fmt(+e.dataset.to); });
    $$(".gcards").forEach(function (e) { e.classList.add("is-in"); });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  function letters(svg) { return $$(".ch", svg); }

  /* ---------- portada ---------- */
  var cover = gsap.timeline({ delay: 0.15 });
  cover.from(".serp--cover path", { strokeDashoffset: 1, duration: 2.2, ease: "power3.inOut" })
    .from(letters($(".cover-t")), { yPercent: 115, duration: 1.1, stagger: 0.045, ease: "power4.out" }, 0.55)
    .from(".scroll-cue", { autoAlpha: 0, y: 12, duration: 0.6 }, 1.5);
  gsap.to(".serp--cover", { xPercent: 8, ease: "none", scrollTrigger: { trigger: "#portada", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".cover-t", { yPercent: -40, autoAlpha: 0, ease: "none", scrollTrigger: { trigger: "#portada", start: "top top", end: "bottom top", scrub: true } });

  /* ---------- títulos: las letras suben ---------- */
  $$("[data-rise]").forEach(function (svg) {
    if (svg.closest("#portada")) return;
    gsap.from(letters(svg), {
      yPercent: 115, duration: 1, stagger: 0.035, ease: "power4.out",
      scrollTrigger: { trigger: svg, start: "top 85%" }
    });
  });
  $$("[data-rise-text]").forEach(function (h) {
    h.innerHTML = "<span>" + h.textContent + "</span>";
    gsap.from(h.firstChild, { yPercent: 110, duration: 1.1, ease: "power4.out", scrollTrigger: { trigger: h, start: "top 85%" } });
  });
  $$("[data-fade]").forEach(function (e) {
    gsap.from(e, { autoAlpha: 0, y: 30, duration: 1, ease: "power3.out", delay: 0.25, scrollTrigger: { trigger: e, start: "top 88%" } });
  });
  $$("[data-stagger]").forEach(function (box) {
    gsap.from(box.children, {
      autoAlpha: 0, y: 50, duration: 0.9, stagger: 0.12, ease: "power3.out",
      scrollTrigger: { trigger: box, start: "top 85%", onEnter: function () { box.classList.add("is-in"); } }
    });
  });

  /* ---------- índice: la cuerda se dibuja con el scroll ---------- */
  gsap.from(".serp--index path", { strokeDashoffset: 1, ease: "none", scrollTrigger: { trigger: "#indice", start: "top 85%", end: "top 5%", scrub: 0.6 } });

  /* ---------- montañas: se dibujan al entrar ---------- */
  $$(".mtn").forEach(function (m) {
    if (m.classList.contains("mtn--climb")) return;
    var tl = gsap.timeline({ scrollTrigger: { trigger: m, start: "top 90%" } });
    tl.from($$(".m-ridge", m), { strokeDashoffset: 1, duration: 2, ease: "power2.inOut" })
      .from($$(".m-cont", m), { strokeDashoffset: 1, duration: 2.2, stagger: 0.04, ease: "power2.out" }, 0.3)
      .from($$(".m-snow", m), { autoAlpha: 0, duration: 1.2 }, 1)
      .from($$(".m-dot", m), { scale: 0, transformOrigin: "50% 50%", duration: 0.6, ease: "back.out(3)" }, 1.6);
    $$(".m-ridge, .m-cont", m).forEach(function (p) { p.style.strokeDasharray = 1; });
  });

  /* ---------- introducción: altímetro de La Paz al Illimani ---------- */
  $$(".alt-n").forEach(function (e) {
    var o = { v: +e.dataset.from };
    gsap.to(o, {
      v: +e.dataset.to, ease: "none",
      onUpdate: function () { e.textContent = fmt(o.v); },
      scrollTrigger: { trigger: "#introduccion", start: "top 60%", end: "bottom 60%", scrub: 0.5 }
    });
  });
  gsap.to(".intro-mtn", { yPercent: -6, ease: "none", scrollTrigger: { trigger: "#introduccion", start: "top bottom", end: "bottom top", scrub: true } });

  /* ---------- sobre nosotros: curvas de nivel en parallax ---------- */
  gsap.fromTo(".contours-bg", { yPercent: 8, scale: 1.08 }, { yPercent: -8, scale: 1, ease: "none", scrollTrigger: { trigger: "#sobre-nosotros", start: "top bottom", end: "bottom top", scrub: true } });

  /* ---------- naming: HIGH / LINE se separan ---------- */
  var lab = $$(".naming-lab span");
  gsap.from(lab, { autoAlpha: 0, x: function (i) { return i ? 60 : -60; }, duration: 1.1, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: ".naming-art", start: "top 80%" } });

  /* ---------- misión / visión ---------- */
  if (!mobile) {
    gsap.from(".mv--m", { xPercent: -12, autoAlpha: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: "#mision-vision", start: "top 70%" } });
    gsap.from(".mv--v", { xPercent: 12, autoAlpha: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: "#mision-vision", start: "top 70%" } });
  }

  /* ---------- logotipo: la montaña sube detrás ---------- */
  gsap.from(".logo--main .lw", { autoAlpha: 0, y: 40, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: "#logotipo", start: "top 65%" } });
  gsap.from(".logo--main .lt", { autoAlpha: 0, letterSpacing: "0.3em", duration: 1.2, delay: 0.35, ease: "power3.out", scrollTrigger: { trigger: "#logotipo", start: "top 65%" } });
  gsap.fromTo(".logo-mtn", { yPercent: 25 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: "#logotipo", start: "top bottom", end: "center center", scrub: true } });

  /* ---------- versiones: paneles escalonados ---------- */
  if (!mobile) {
    gsap.utils.toArray(".ver").forEach(function (v, i) {
      gsap.fromTo(v, { yPercent: [10, -10, 10][i] }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: "#versiones", start: "top bottom", end: "top top", scrub: true } });
    });
  }

  /* ---------- paleta: los isotipos se dibujan ---------- */
  gsap.from(".pcards .iso path", { strokeDashoffset: 1, duration: 1.6, stagger: 0.15, ease: "power2.inOut", scrollTrigger: { trigger: ".pcards", start: "top 80%" } });

  /* ---------- tipografías: las muestras se deslizan ---------- */
  $$(".trow .tspec").forEach(function (t) {
    gsap.from(t, { xPercent: 12, autoAlpha: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: t, start: "top 90%" } });
  });

  /* ---------- cierre: HIGHLINE sube a la cumbre ---------- */
  var climb = $("#cierre"), word = $(".climb-word .word"), dot = $(".mtn--climb .m-dot"), alt2 = $(".alt2 b");
  var mtn = $(".mtn--climb");
  $$(".m-ridge, .m-cont", mtn).forEach(function (p) { p.style.strokeDasharray = 1; });
  var dx = 0, dy = 0, sc = 0.18;
  function measure() {
    gsap.set(word, { clearProps: "transform" });
    var w = word.getBoundingClientRect(), d = dot.getBoundingClientRect();
    sc = Math.max(0.12, Math.min(0.3, (innerWidth * (mobile ? 0.36 : 0.16)) / w.width));
    dx = (d.left + d.width / 2) - (w.left + w.width / 2);
    dy = (d.top - 8) - w.bottom;
  }
  var ctl = gsap.timeline({
    scrollTrigger: {
      trigger: climb, start: "top top", end: "+=" + Math.round(innerHeight * 1.4), scrub: 0.8, pin: true,
      invalidateOnRefresh: true, onRefreshInit: measure
    }
  });
  var alt = { v: 3640 };
  ctl.from($$(".m-ridge", mtn), { strokeDashoffset: 1, duration: 0.35, ease: "none" }, 0)
    .from($$(".m-cont", mtn), { strokeDashoffset: 1, duration: 0.4, stagger: 0.005, ease: "none" }, 0.05)
    .from($$(".m-snow", mtn), { autoAlpha: 0, duration: 0.2 }, 0.25)
    .to(word, { x: function () { return dx; }, y: function () { return dy; }, scale: function () { return sc; }, duration: 0.6, ease: "power2.inOut" }, 0.3)
    .to(alt, { v: 6438, duration: 0.6, ease: "power2.inOut", onUpdate: function () { alt2.textContent = fmt(alt.v); } }, 0.3)
    .fromTo(".mtn--climb .m-ring", { attr: { r: 7 } }, { attr: { r: 26 }, opacity: 0, duration: 0.15 }, 0.88);

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
