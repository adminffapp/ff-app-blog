(function(){var E=FFB.esc,cur=null,CTA="",SUNUCU="";
function slug(){var p=location.pathname.replace(/\/+$/,"").split("/");var s=p[p.length-1];if(s==="yazi"||s==="index.html"||!s)s=new URLSearchParams(location.search).get("s")||"";try{return decodeURIComponent(s);}catch(e){return s;}}
function draw(){var a=document.getElementById("post");if(!cur){return;}var p=cur,t=FFB.pick(p,"title"),en=FFB.lang()==="en";
 if(SUNUCU){a.innerHTML=SUNUCU;
  if(en){var h=a.querySelector("h1");if(h)h.textContent=t;var o=a.querySelector(".y-ozet");if(o)o.textContent=FFB.pick(p,"excerpt");
   if(p.bodyEn){var pr=a.querySelector(".prose");if(pr)pr.innerHTML=FFB.md(p.bodyEn);a.querySelectorAll(".y-yan,.y-mobil-ic,.y-dugmeler").forEach(function(x){x.remove();});var d=a.querySelector(".y-duzen");if(d)d.classList.add("y-duzen-tek");}
   document.title=t+" | FF-App Labs";}
  else document.title=FFB.t("pageTitle");
  bagla();return;}
 document.title=(en?t:(p.seoTitle||t))+" | FF-App Labs";var m=document.querySelector('meta[name="description"]');if(m)m.setAttribute("content",FFB.pick(p,"excerpt"));
 a.innerHTML='<nav class="y-ust"><a class="back" href="/blog/">← '+E(FFB.t("allPosts"))+'</a></nav><header class="y-bas y-bas-tek"><div class="y-bas-ic"><h1>'+E(t)+'</h1><p class="y-meta">'+E(FFB.fmtDate(p.publishedAt))+(p.readMin?' / '+p.readMin+' '+E(FFB.t("min")):'')+'</p></div></header><div class="y-duzen y-duzen-tek"><div class="prose">'+(p.cover?'<figure class="kapak"><img src="'+E(p.cover)+'" alt=""></figure>':'')+FFB.md(FFB.pick(p,"body")||"")+'</div></div>'+CTA;
 bagla();}
function bagla(){var b=document.getElementById("cp");if(b)b.onclick=function(){try{navigator.clipboard.writeText(location.href);b.textContent=FFB.t("copied");}catch(e){}};icindekiler();}
var GOZ=null,ILK=false;
function ilerleme(){if(!document.querySelector(".y-ilerleme span"))return;var f=function(){var b=document.querySelector(".y-ilerleme span");if(!b)return;var a=document.getElementById("post");if(!a)return;var r=a.getBoundingClientRect(),h=r.height-innerHeight;var v=h>0?Math.min(1,Math.max(0,-r.top/h)):1;b.style.transform="scaleX("+v.toFixed(4)+")";};
 f();if(!ILK){ILK=true;var raf=0,g=function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;f();});};window.addEventListener("scroll",g,{passive:true});document.body.addEventListener("scroll",g,{passive:true});window.addEventListener("resize",g);}}
function icindekiler(){ilerleme();var d=document.querySelector(".y-icindekiler");if(GOZ){GOZ.disconnect();GOZ=null;}if(!d)return;
 var L={};d.querySelectorAll("a[href^='#']").forEach(function(a){L[a.getAttribute("href").slice(1)]=a;});
 var hs=Object.keys(L).map(function(id){return document.getElementById(id);}).filter(Boolean);if(!hs.length||!("IntersectionObserver" in window))return;
 var aktif=function(id){Object.keys(L).forEach(function(k){if(k===id)L[k].setAttribute("aria-current","true");else L[k].removeAttribute("aria-current");});};
 GOZ=new IntersectionObserver(function(){var son=null;hs.forEach(function(h){if(h.getBoundingClientRect().top<160)son=h;});aktif(son?son.id:"");},{rootMargin:"-120px 0px -60% 0px",threshold:[0,1]});
 hs.forEach(function(h){GOZ.observe(h);});}
function ldjson(p){var o={"@context":"https://schema.org","@type":"BlogPosting",headline:p.title,description:p.excerpt,datePublished:p.publishedAt,inLanguage:"tr",image:(p.cover&&/^(https:|\/)/.test(p.cover))?p.cover:undefined,mainEntityOfPage:location.href,author:{"@type":"Organization",name:"FF-App Labs"},publisher:{"@type":"Organization",name:"FF-App Labs"}};var s=document.createElement("script");s.type="application/ld+json";s.textContent=JSON.stringify(o);document.head.appendChild(s);}
function related(all){if(window.FF_YAZI)return;var r=document.getElementById("rel"),o=all.filter(function(x){return (x.slug||x.id)!==(cur.slug||cur.id);}).slice(0,3);
 r.innerHTML=o.length?'<nav class="ilgili" aria-label="'+E(FFB.t("related"))+'"><h2>'+E(FFB.t("related"))+'</h2><ul>'+o.map(function(p){return '<li><a href="/blog/'+encodeURIComponent(p.slug||p.id)+'/">'+(p.cover?'<img src="'+E(p.cover)+'" alt="" loading="lazy" width="400" height="225">':'')+'<span>'+E(FFB.pick(p,"title"))+'</span></a></li>';}).join("")+'</ul></nav>':"";}
function init(){var s=slug();FFB.getPosts().then(function(all){var p=all.filter(function(x){return (x.slug||x.id)===s;})[0];
 if(!p){document.getElementById("missing").hidden=false;var m=document.createElement("meta");m.name="robots";m.content="noindex";document.head.appendChild(m);return;}
 cur=p;if(!window.FF_YAZI)ldjson(p);var c=document.getElementById("canon");if(c)c.href="https://ffapplabs.com/blog/"+encodeURIComponent(s)+"/";draw();related(all);FFB.hit(s);});}
document.addEventListener("DOMContentLoaded",function(){var k=document.querySelector("#post .yazi-cta");if(k)CTA=k.outerHTML;if(window.FF_YAZI){var po=document.getElementById("post");if(po&&po.querySelector("h1"))SUNUCU=po.innerHTML;}FFB.applyI18n();init();});
document.addEventListener("ffb:lang",draw);})();
