/* portillogamedev — idioma, Steam, galería y detalles */
(function () {
  var html = document.documentElement;
  html.classList.remove("sin-js");

  /* ---------- Idioma (ES / EN) ---------- */
  function ponIdioma(lang) {
    html.setAttribute("data-lang", lang);
    html.lang = lang;
    var t = html.getAttribute("data-title-" + lang);
    if (t) document.title = t;
    try { localStorage.setItem("pgd-lang", lang); } catch (e) {}
  }
  var guardado = null;
  try { guardado = localStorage.getItem("pgd-lang"); } catch (e) {}
  var param = new URLSearchParams(location.search).get("lang");
  var inicial = param || guardado || ((navigator.language || "es").toLowerCase().indexOf("es") === 0 ? "es" : "en");
  ponIdioma(inicial === "en" ? "en" : "es");
  document.querySelectorAll(".idioma").forEach(function (b) {
    b.addEventListener("click", function () {
      ponIdioma(html.getAttribute("data-lang") === "es" ? "en" : "es");
    });
  });

  /* ---------- Steam: se muestra solo si hay enlace en js/config.js ---------- */
  var steam = (window.PGD && window.PGD.steam) || "";
  document.querySelectorAll("[data-steam]").forEach(function (a) {
    if (steam) { a.href = steam; a.hidden = false; } else { a.hidden = true; }
  });
  document.querySelectorAll("[data-steam-pendiente]").forEach(function (el) {
    el.hidden = !!steam;
  });

  /* ---------- Cabecera sólida al bajar ---------- */
  var cab = document.querySelector(".cabecera");
  if (cab) {
    var alBajar = function () { cab.classList.toggle("solida", window.scrollY > 40); };
    alBajar();
    window.addEventListener("scroll", alBajar, { passive: true });
  }

  /* ---------- Apariciones y vídeos que solo corren a la vista ---------- */
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".aparece").forEach(function (el) { io.observe(el); });

    function repone(v) { if (v.dataset.src) { v.preload = "none"; v.src = v.dataset.src; delete v.dataset.src; } }
    var vo = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !reducido && !v.dataset.pausadoAMano) {
          repone(v);
          if (v.preload === "none") v.preload = "auto";
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else { v.pause(); }
      });
    }, { threshold: 0.25 });
    /* En el móvil, el vídeo que queda lejos se descarga: si se acumulan, el navegador se queda sin memoria y recarga la página */
    var lejos = window.matchMedia("(pointer: coarse)").matches && new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          repone(v);
        } else if (v.currentSrc && !v.dataset.src) {
          v.dataset.src = v.currentSrc; v.pause();
          v.querySelectorAll("source").forEach(function (s) { s.remove(); });
          v.removeAttribute("src"); v.load();
        }
      });
    }, { rootMargin: "100% 0px" });
    document.querySelectorAll("video[data-auto]").forEach(function (v) { if (lejos) lejos.observe(v); vo.observe(v); });
  } else {
    document.querySelectorAll(".aparece").forEach(function (el) { el.classList.add("visto"); });
  }

  /* ---------- Botón de pausa del vídeo de portada ---------- */
  document.querySelectorAll(".pausa").forEach(function (b) {
    var v = document.getElementById(b.getAttribute("aria-controls"));
    if (!v) return;
    function pinta() {
      var parado = v.paused;
      b.innerHTML = parado
        ? '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2l10 6-10 6z"/></svg>'
        : '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>';
      b.setAttribute("aria-label", parado ? (html.lang === "en" ? "Play video" : "Reproducir vídeo") : (html.lang === "en" ? "Pause video" : "Pausar vídeo"));
    }
    b.addEventListener("click", function () {
      if (v.paused) { delete v.dataset.pausadoAMano; v.play(); } else { v.dataset.pausadoAMano = "1"; v.pause(); }
    });
    v.addEventListener("play", pinta); v.addEventListener("pause", pinta);
    pinta();
  });

  /* ---------- Galería (las grandes van con class="grande" en el HTML) ---------- */
  var figs = Array.prototype.slice.call(document.querySelectorAll(".galeria figure"));

  /* ---------- Visor de capturas ---------- */
  var visor = document.querySelector(".visor");
  if (visor && figs.length) {
    var img = visor.querySelector("img"), pie = visor.querySelector("figcaption"), actual = 0;
    function visibles() { return figs.filter(function (f) { return !f.hidden; }); }
    function muestra(fig) {
      var b = fig.querySelector("button");
      img.src = b.dataset.grande;
      img.alt = fig.querySelector("img").alt;
      var fc = fig.querySelector("figcaption"); if (pie) pie.innerHTML = fc ? fc.innerHTML : "";
      actual = visibles().indexOf(fig);
    }
    function mueve(d) {
      var v = visibles(); if (!v.length) return;
      muestra(v[(actual + d + v.length) % v.length]);
    }
    figs.forEach(function (fig) {
      fig.querySelector("button").addEventListener("click", function () {
        muestra(fig);
        if (visor.showModal) visor.showModal(); else visor.setAttribute("open", "");
      });
    });
    visor.querySelector(".cerrar").addEventListener("click", function () { visor.close(); });
    visor.querySelector(".ant").addEventListener("click", function () { mueve(-1); });
    visor.querySelector(".sig").addEventListener("click", function () { mueve(1); });
    visor.addEventListener("click", function (e) { if (e.target === visor || e.target.tagName === "FIGURE") visor.close(); });
    visor.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") mueve(-1);
      if (e.key === "ArrowRight") mueve(1);
    });
    var x0 = null;
    visor.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    visor.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) mueve(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ---------- Carrusel del bestiario ---------- */
  var carr = document.getElementById("carrusel");
  document.querySelectorAll("[data-desliza]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!carr) return;
      var f = carr.querySelector(".ficha");
      var paso = f ? f.getBoundingClientRect().width + 16 : 300;
      carr.scrollBy({ left: paso * Number(b.dataset.desliza), behavior: reducido ? "auto" : "smooth" });
    });
  });

  /* ---------- Bizum: el número se monta aquí, no está entero en el HTML ---------- */
  document.querySelectorAll("[data-tel]").forEach(function (el) {
    var t = el.dataset.tel.split(",").join(" ");
    el.textContent = t;
    var copia = document.querySelector("[data-copia-tel]");
    if (copia) copia.addEventListener("click", function () {
      var limpio = t.replace(/\s/g, "");
      if (navigator.clipboard) navigator.clipboard.writeText(limpio);
      var antes = copia.innerHTML;
      copia.textContent = html.lang === "en" ? "Copied ✓" : "Copiado ✓";
      setTimeout(function () { copia.innerHTML = antes; }, 2000);
    });
  });

  /* ---------- Especies del taller: giran todas a la vez ---------- */
  var giran = document.getElementById("giran");
  if (giran && !reducido && "IntersectionObserver" in window) {
    var vs = Array.prototype.slice.call(giran.querySelectorAll("video")), listo = false;
    var go = new IntersectionObserver(function (ents) {
      if (!ents[0].isIntersecting) { vs.forEach(function (v) { v.pause(); }); return; }
      if (listo) { var t = vs[0].currentTime; vs.forEach(function (v) { v.currentTime = t; var p = v.play(); if (p && p.catch) p.catch(function () {}); }); return; }
      var faltan = vs.length;
      vs.forEach(function (v) {
        v.preload = "auto";
        function ya() { v.removeEventListener("canplaythrough", ya); if (--faltan === 0) { listo = true; vs.forEach(function (w) { w.currentTime = 0; var p = w.play(); if (p && p.catch) p.catch(function () {}); }); } }
        if (v.readyState >= 4) ya(); else { v.addEventListener("canplaythrough", ya); v.load(); }
      });
    }, { threshold: 0.05 });
    go.observe(giran);
  }

  /* ---------- YouTube: miniatura hasta que se pulsa (youtube-nocookie) ---------- */
  document.querySelectorAll(".yt[data-yt]").forEach(function (c) {
    var b = c.querySelector(".yt-boton");
    if (!b) return;
    b.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + c.dataset.yt + "?autoplay=1&rel=0&hl=" + (document.documentElement.lang === "en" ? "en" : "es");
      f.title = b.getAttribute("aria-label");
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      c.replaceChild(f, b);
      f.focus();
    });
  });

  /* ---------- Año del pie ---------- */
  document.querySelectorAll("[data-anio]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
