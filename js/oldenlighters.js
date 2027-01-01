/* Registro de reos: una ficha a la vez, enlace propio por reo (#vharok) y vídeo solo de la ficha abierta */
(function(){
  var fichas=[].slice.call(document.querySelectorAll(".ficha")),celdas=[].slice.call(document.querySelectorAll(".celdas a")),libro=document.querySelector(".fichas");
  var quieto=matchMedia("(prefers-reduced-motion: reduce)").matches,aLaVista=false,abierta=null;
  function video(){
    fichas.forEach(function(f){var v=f.querySelector("video");
      if(f===abierta&&aLaVista){if(!v.getAttribute("src"))v.src=v.dataset.clip;if(quieto)v.controls=true;else{var p=v.play();if(p&&p.catch)p.catch(function(){})}}
      else if(v.getAttribute("src")){v.pause();if(f!==abierta){v.removeAttribute("src");v.load()}}});
  }
  function abre(id){
    var f=fichas.find(function(e){return e.id===id});if(!f)return false;abierta=f;
    fichas.forEach(function(e){e.classList.toggle("on",e===f)});
    celdas.forEach(function(c){if(c.hash==="#"+id)c.setAttribute("aria-current","true");else c.removeAttribute("aria-current")});
    video();return true;
  }
  function ve(){libro.scrollIntoView({block:"start",behavior:quieto?"auto":"smooth"})}
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a[data-reo]");if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(!abre(a.hash.slice(1)))return;e.preventDefault();history.replaceState(null,"",a.hash);
    var r=libro.getBoundingClientRect();if(!a.closest(".celdas")||r.top<50||r.top>innerHeight*.55)ve();
  });
  function porEnlace(){if(location.hash&&abre(location.hash.slice(1)))requestAnimationFrame(ve)}
  addEventListener("hashchange",porEnlace);
  abre(fichas[0].id);porEnlace();
  if("IntersectionObserver" in window)new IntersectionObserver(function(x){aLaVista=x[0].isIntersecting;video()},{rootMargin:"80px 0px"}).observe(libro);else{aLaVista=true;video()}
})();
