/* Guía de dinosaurios: filtros y fichas en una ventana, con enlace propio (#raptor) */
(function () {
  var visor = document.querySelector(".dino-visor"), hueco = visor.querySelector(".dino-hueco");
  var almacen = document.querySelector(".dino-fichas");
  var cartas = Array.prototype.slice.call(document.querySelectorAll(".dino-carta"));
  var fichas = {}, abierta = null;
  Array.prototype.slice.call(almacen.children).forEach(function (f) { fichas[f.id] = f; f.dataset.id = f.id; f.removeAttribute("id"); });
  almacen.hidden = true;

  /* El último mide 31 m de alto: cuando entra en pantalla, el texto se aparta */
  var des = document.querySelector(".desfile"), texto = document.querySelector(".escala-texto"), ultimo = des.querySelector("a:last-of-type");
  des.addEventListener("scroll", function () {
    var x = (innerWidth - ultimo.getBoundingClientRect().left) / innerWidth;
    texto.style.opacity = Math.max(0, Math.min(1, 1 - (x - .1) * 3));
  }, { passive: true });

  /* Filtros */
  var tipo = "", sel = document.getElementById("region");
  var bot = Array.prototype.slice.call(document.querySelectorAll(".dino-filtros button"));
  function filtra() {
    cartas.forEach(function (c) {
      c.hidden = !!(tipo && c.dataset.tipo !== tipo || sel.value && c.dataset.region.split(" ").indexOf(sel.value) < 0);
    });
  }
  bot.forEach(function (b) {
    b.addEventListener("click", function () {
      tipo = b.dataset.tipo;
      bot.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      filtra();
    });
  });
  sel.addEventListener("change", filtra);

  /* Fichas */
  function guarda() {
    if (!abierta) return;
    var v = abierta.querySelector("video"); if (v) v.pause();
    almacen.appendChild(abierta); abierta = null;
  }
  function abre(id) {
    if (!fichas[id]) return;
    guarda();
    abierta = fichas[id];
    hueco.appendChild(abierta); 
    if (!visor.open) { if (visor.showModal) visor.showModal(); else visor.setAttribute("open", ""); }
    hueco.scrollTop = 0;
    var v = abierta.querySelector("video");
    if (v && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    try { history.replaceState(null, "", "#" + id); } catch (e) {}
  }
  function mueve(d) {
    var l = cartas.filter(function (c) { return !c.hidden; }).map(function (c) { return c.hash.slice(1); });
    if (!abierta || !l.length) return;
    var i = l.indexOf(abierta.dataset.id);
    abre(l[i < 0 ? 0 : (i + d + l.length) % l.length]);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".dino-carta, .desfile a");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); abre(a.hash.slice(1));
  });
  visor.addEventListener("close", function () { guarda(); try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} });
  visor.addEventListener("click", function (e) { if (e.target === visor) visor.close(); });
  visor.querySelector(".cerrar").addEventListener("click", function () { visor.close(); });
  visor.querySelector(".ant").addEventListener("click", function () { mueve(-1); });
  visor.querySelector(".sig").addEventListener("click", function () { mueve(1); });
  visor.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") mueve(-1); if (e.key === "ArrowRight") mueve(1); });
  window.addEventListener("hashchange", function () { abre(location.hash.slice(1)); });
  if (location.hash) abre(location.hash.slice(1));
})();
