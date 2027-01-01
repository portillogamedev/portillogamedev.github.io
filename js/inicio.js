/* Menú principal: ratón, dedo o teclado; cada opción cambia el fondo */
(function(){
  var m=document.querySelector(".titulo"),o=[].slice.call(m.querySelectorAll(".opciones a")),f=[].slice.call(m.querySelectorAll(".f")),k=Math.max(0,o.findIndex(function(e){return e.classList.contains("on")}));
  function pon(n){if(n===k&&f.some(function(e){return e.classList.contains("on")&&e.dataset.f===o[n].dataset.f}))return;k=n;o.forEach(function(e,i){e.classList.toggle("on",i===k)});f.forEach(function(e){var s=e.dataset.f===o[k].dataset.f;if(s)[].forEach.call(e.querySelectorAll("img"),function(i){i.loading="eager"});e.classList.toggle("on",s)});}
  o.forEach(function(e,i){e.addEventListener("pointerenter",function(v){if(v.pointerType==="mouse")pon(i)});e.addEventListener("focus",function(){pon(i)});});
  addEventListener("keydown",function(e){
    if(scrollY>innerHeight*.4||e.ctrlKey||e.altKey||e.metaKey)return;
    var a=document.activeElement,enMenu=o.indexOf(a)>=0;if(!enMenu&&a!==document.body)return;
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();pon((k+(e.key==="ArrowDown"?1:-1)+o.length)%o.length);if(enMenu)o[k].focus({preventScroll:true})}
    else if(e.key==="Enter"&&!enMenu)o[k].click()});
})();
