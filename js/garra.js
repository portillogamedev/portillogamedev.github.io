/* G.A.R.R.A. — portada, escala, jefes, taller y tira de imágenes */
(function(){
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var quieto=matchMedia("(prefers-reduced-motion: reduce)").matches,W,H;
  /* H es el alto de la escena pegada, no el de la ventana: así no salta al esconderse la barra del móvil */
  function mide(){W=$("main").clientWidth;H=$(".tamano .pegado").offsetHeight}mide();
  var lim=function(x,a,b){return Math.max(a,Math.min(b,x))},paso=function(a,b,x){x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  /* avance de una sección con escena pegada: 0 al llegar, 1 al irse */
  function av(s){var r=s.getBoundingClientRect();return lim(-r.top/(r.height-H),0,1)}
  function cerca(s){var r=s.getBoundingClientRect();return r.bottom>-80&&r.top<innerHeight+80}

  /* portada: la luna se eclipsa */
  var por=$(".portada"),pp=$(".pegado",por);
  function portada(){pp.style.setProperty("--c",lim((av(por)-.06)/.8,0,1).toFixed(3))}

  /* escala: la cámara se aleja a medida que crecen. Todo en metros */
  var tam=$(".tamano"),bi=$$(".bicho",tam),fi=$$(".ficha",tam),x0=0;
  var B=bi.map(function(b){var l=+b.dataset.l,a=+b.dataset.a,o={e:b,l:l,a:a,x:x0},PX=o.px=Math.min(60,escalaDe(o)*1.6);x0+=l*1.35+3;
    var d=$(".d",b),g=$(".g",b);d.style.width=l*PX+"px";d.style.height=a*PX+"px";g.style.height=2.04*PX+"px";g.style.left=(l+.25)*PX+"px";return o});
  function escalaDe(o){return Math.min(H*(W<760?Math.max(.2,Math.min(.4,.81-305/H)):.5)/Math.max(o.a,2.04),W*(W<760?.92:.8)/(o.l+1.7))}
  function escala(){var p=av(tam)*(B.length-1+.5)-.25,i=lim(Math.floor(p),0,B.length-2),f=paso(.22,.78,lim(p-i,0,1)),a=B[i],b=B[i+1];
    var s=Math.exp(Math.log(escalaDe(a))*(1-f)+Math.log(escalaDe(b))*f),c=(a.x+(a.l+1.4)/2)*(1-f)+(b.x+(b.l+1.4)/2)*f;
    if(f>0&&f<1){var s1=1/escalaDe(a),s2=1/escalaDe(b),k=(1/s-s1)/((s2-s1)||1);c=(a.x+(a.l+1.4)/2)+((b.x+(b.l+1.4)/2)-(a.x+(a.l+1.4)/2))*lim(k,0,1)}
    B.forEach(function(o){var X=(o.x-c)*s+W/2,v=X<W*1.3&&X+(o.l+2)*s>-W*.3;o.e.style.visibility=v?"visible":"hidden";if(v)o.e.style.transform="translate3d("+X.toFixed(1)+"px,0,0) scale("+(s/o.px).toFixed(4)+")"});
    var n=i+(f>.5?1:0);fi.forEach(function(e,j){e.hidden=j!==n})}

  /* jefes: la lámina se parte, el nombre baja a su barra y la barra se vacía */
  var jef=$$(".jefe").map(function(s){return {s:s,a:$(".a",s),b:$(".b",s),n:$("h3",s),v:$(".vida",s),u:$("u",s)}});
  function jefe(o){var p=av(o.s),z=paso(.12,.38,p),d=z*62;
    o.a.style.transform="translate3d("+(-d*1.25)+"vw,"+(z*14)+"vh,0) rotate("+(-z*5)+"deg)";o.b.style.transform="translate3d("+(d*1.25)+"vw,"+(-z*14)+"vh,0) rotate("+(-z*5)+"deg)";
    o.a.style.visibility=o.b.style.visibility=z>=1?"hidden":"visible";
    o.n.style.transform="scale("+(1-(W<760?.2:.62)*z)+")";o.v.style.opacity=p>.36?1:0;o.u.style.transform="scaleX("+(1-lim((p-.44)/.5,0,1)).toFixed(3)+")"}

  function cuadro(){
    if(cerca(por))portada();
    if(cerca(tam))escala();
    jef.forEach(function(o){if(cerca(o.s))jefe(o)});
    requestAnimationFrame(cuadro)}
  requestAnimationFrame(cuadro);
  addEventListener("resize",mide);

  /* mapa */
  var is=$(".isla");
  $$(".mapa button",is).forEach(function(b){b.addEventListener("click",function(){var r=b.dataset.r;
    $$(".mapa button",is).forEach(function(o){o.setAttribute("aria-pressed",o===b)});
    $$(".regiones article",is).forEach(function(o){o.hidden=o.dataset.r!==r});
    $$(".fotos img",is).forEach(function(o){if(o.dataset.r===r)o.loading="eager";o.classList.toggle("on",o.dataset.r===r)})})});

  /* inventario */
  var ra=$$(".ranuras button"),de=$$(".detalle article");
  function arma(k){ra.forEach(function(o,i){o.setAttribute("aria-selected",i===k);o.tabIndex=i===k?0:-1});de.forEach(function(o,i){o.hidden=i!==k});}
  ra.forEach(function(b,k){b.addEventListener("click",function(){arma(k)});b.addEventListener("mouseenter",function(){arma(k)});b.addEventListener("keydown",function(e){var d={ArrowRight:1,ArrowDown:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();var n=(k+d+ra.length)%ra.length;arma(n);ra[n].focus()}})});
  ra.forEach(function(o,i){o.tabIndex=i?-1:0});

  /* taller */
  var tb=$$(".lista-fases [role=tab]"),fa=$$(".fases img"),no=$$(".nota p");
  function fase(k){tb.forEach(function(o,i){o.setAttribute("aria-selected",i===k);o.tabIndex=i===k?0:-1});fa.forEach(function(o,i){o.classList.toggle("on",i===k)});no.forEach(function(o,i){o.hidden=i!==k})}
  tb.forEach(function(b,k){b.addEventListener("click",function(){fase(k)});b.addEventListener("keydown",function(e){var d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();var n=(k+d+tb.length)%tb.length;fase(n);tb[n].focus()}})});
  fase(0);
  var pl=$("#plato");
  function gira(){if(!quieto){var p=pl.play();if(p&&p.catch)p.catch(function(){})}}
  $$(".nombres button").forEach(function(b){b.addEventListener("click",function(){$$(".nombres button").forEach(function(o){o.setAttribute("aria-pressed",o===b)});pl.poster="../media/giros3d/"+b.dataset.g+".webp?v=20261229";pl.src="../media/giros3d/"+b.dataset.g+".mp4?v=20261229";gira()})});
  new IntersectionObserver(function(e){e[0].isIntersecting?gira():pl.pause()},{threshold:.2}).observe(pl);

  /* tira: se arrastra con el ratón */
  var ti=$(".tira"),x1=null,s0=0;
  ti.addEventListener("pointerdown",function(e){if(e.pointerType==="mouse"){x1=e.clientX;s0=ti.scrollLeft}});
  addEventListener("pointermove",function(e){if(x1===null)return;var d=e.clientX-x1;if(Math.abs(d)>6)ti.classList.add("arrastra");ti.scrollLeft=s0-d});
  addEventListener("pointerup",function(){x1=null;setTimeout(function(){ti.classList.remove("arrastra")},0)});
  /* menú del móvil */
  var me=$(".menu");$$("a",me).forEach(function(a){a.addEventListener("click",function(){me.open=false})});
})();
