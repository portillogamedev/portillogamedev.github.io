/* Común: brasas y barra de avance */
(function(){
  var $$=function(s){return [].slice.call(document.querySelectorAll(s))},quieto=matchMedia("(prefers-reduced-motion: reduce)").matches,H=innerHeight,W=innerWidth;
  var lim=function(x){return Math.max(0,Math.min(1,x))};
  var vi=document.querySelector(".vigor");
  function baja(){if(vi)vi.style.transform="scaleX("+lim(scrollY/Math.max(1,document.documentElement.scrollHeight-H)).toFixed(4)+")"}
  addEventListener("scroll",baja,{passive:true});addEventListener("resize",function(){var w=W;H=innerHeight;W=innerWidth;if(w!==W||matchMedia("(pointer:fine)").matches)mide();baja()});
  /* ceniza */
  var cv=document.querySelector(".ceniza"),x=cv&&cv.getContext("2d"),b=[];
  function mide(){if(!cv)return;cv.width=W;cv.height=H;b=[];for(var i=0;i<(W<700?16:38);i++)b.push([Math.random()*W,Math.random()*H,Math.random()*2.6+.8,Math.random()*6.3,Math.random()*.7+.25])}
  mide();baja();addEventListener("load",baja);
  if(cv&&!quieto)(function f(t){x.clearRect(0,0,cv.width,cv.height);b.forEach(function(p){p[1]-=p[4]*1.3;p[0]+=Math.sin(t/900+p[3])*.5+.12;if(p[1]<-6){p[1]=cv.height+6;p[0]=Math.random()*W}x.globalAlpha=.4+.4*Math.sin(t/420+p[3]);x.fillStyle=p[2]>2?"#ffb04a":"#ff6a24";x.beginPath();x.arc(p[0],p[1],p[2]*.62,0,6.3);x.fill()});requestAnimationFrame(f)})(0);
})();
