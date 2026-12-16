/* Hizmet sayfaları: bölüm menüsünü üst şeridin altına sabitler, okunan bölümü işaretler, süreç adımlarını değiştirir. */
(function(){
var AKTIF=["border-[var(--service)]","text-[var(--service)]"],PASIF=["border-transparent","text-muted","hover:text-paper"];
var A_AKTIF=["border-[var(--service)]","bg-[var(--service-grid)]","text-paper"],A_PASIF=["border-line","bg-panel","text-muted"];
function sinif(e,ekle,cikar){cikar.forEach(function(c){e.classList.remove(c);});ekle.forEach(function(c){e.classList.add(c);});}
function ust(){var t=document.querySelector(".topstack"),h=0;if(t&&getComputedStyle(t).position==="sticky")h=Math.round(t.getBoundingClientRect().height);document.documentElement.style.setProperty("--hz-ust",h+"px");}
function menu(){var n=document.querySelector('.hz nav[aria-label="Bu sayfanın bölümleri"]');if(!n||!("IntersectionObserver" in window))return;
 var L=[].slice.call(n.querySelectorAll('a[href^="#"]')).filter(function(a){return !a.classList.contains("ml-auto");});
 var S=L.map(function(a){return document.getElementById(a.getAttribute("href").slice(1));});
 var isaretle=function(){var y=(parseInt(getComputedStyle(document.documentElement).getPropertyValue("--hz-ust"))||0)+n.offsetHeight+40,k=-1;
  S.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<=y)k=i;});
  L.forEach(function(a,i){if(i===k){sinif(a,AKTIF,PASIF);a.setAttribute("aria-current","location");}else{sinif(a,PASIF,AKTIF);a.removeAttribute("aria-current");}});};
 var io=new IntersectionObserver(isaretle,{threshold:[0,.25,.5,1]});S.forEach(function(s){if(s)io.observe(s);});
 var raf=0,g=function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;isaretle();});};window.addEventListener("scroll",g,{passive:true});document.body.addEventListener("scroll",g,{passive:true});isaretle();}
function adimlar(){var v=document.getElementById("hzAdimlar"),d;if(!v)return;try{d=JSON.parse(v.textContent);}catch(e){return;}
 var bs=[].slice.call(document.querySelectorAll(".hz button[aria-controls]"));
 bs.forEach(function(b,i){b.addEventListener("click",function(){var p=document.getElementById(b.getAttribute("aria-controls"));
  bs.forEach(function(x,j){var on=j===i;x.setAttribute("aria-pressed",on?"true":"false");if(on)sinif(x,A_AKTIF,A_PASIF);else sinif(x,A_PASIF,A_AKTIF);});
  if(p&&d[i]){p.querySelector("h3").textContent=d[i].t;p.querySelector("p").textContent=d[i].p;}});});}
function ekranlar(){var v=document.getElementById("hzEkranlar"),d,i=0;if(!v)return;try{d=JSON.parse(v.textContent);}catch(e){return;}
 var g=document.querySelector(".hz .touch-pan-y"),y=document.querySelector('.hz figure p[aria-live]');if(!g||!y)return;
 var goster=function(n){i=(n+d.length)%d.length;g.innerHTML=d[i].h;y.textContent=d[i].t;};
 var on=document.querySelector('.hz figure button[aria-label="Önceki örnek ekran"]'),son=document.querySelector('.hz figure button[aria-label="Sonraki örnek ekran"]');
 if(on)on.addEventListener("click",function(){goster(i-1);});if(son)son.addEventListener("click",function(){goster(i+1);});
 var x0=null;g.addEventListener("touchstart",function(e){x0=e.touches[0].clientX;},{passive:true});
 g.addEventListener("touchend",function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)goster(i+(dx<0?1:-1));x0=null;});}
document.addEventListener("DOMContentLoaded",function(){ust();menu();adimlar();ekranlar();});
window.addEventListener("resize",ust);
})();
