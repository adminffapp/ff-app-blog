(function(){var E=FFB.esc,cur=null,CTA="",SUNUCU="";
function slug(){var p=location.pathname.replace(/\/+$/,"").split("/");var s=p[p.length-1];if(s==="yazi"||s==="index.html"||!s)s=new URLSearchParams(location.search).get("s")||"";try{return decodeURIComponent(s);}catch(e){return s;}}
function draw(){var a=document.getElementById("post");if(!cur){return;}var p=cur,t=FFB.pick(p,"title");
 if(FFB.lang()!=="en"&&SUNUCU){a.innerHTML=SUNUCU;bagla();document.title=FFB.t("pageTitle");return;}
 document.title=(FFB.lang()==="en"?t:(p.seoTitle||t))+" | FF-App Labs";var m=document.querySelector('meta[name="description"]');if(m)m.setAttribute("content",FFB.pick(p,"excerpt"));
 a.innerHTML='<p class="small"><a class="back" href="/blog/">← '+E(FFB.t("allPosts"))+'</a></p><h1>'+E(t)+'</h1><p class="small">'+E(FFB.fmtDate(p.publishedAt))+(p.readMin?' · '+p.readMin+' '+E(FFB.t("min")):'')+'</p>'+(p.cover?'<img class="cover" src="'+E(p.cover)+'" alt="">':'')+'<div class="prose">'+FFB.md(FFB.pick(p,"body")||"")+'</div>'+CTA+'<div class="post-end"><button class="chip" type="button" id="cp">'+E(FFB.t("share"))+'</button></div>';
 bagla();}
function bagla(){var b=document.getElementById("cp");if(b)b.onclick=function(){try{navigator.clipboard.writeText(location.href);b.textContent=FFB.t("copied");}catch(e){}};icindekiler();}
var GOZ=null;
function icindekiler(){var d=document.querySelector(".y-icindekiler");if(GOZ){GOZ.disconnect();GOZ=null;}if(!d)return;
 if(window.matchMedia("(max-width: 1023px)").matches)d.open=false;
 var L={};d.querySelectorAll("a[href^='#']").forEach(function(a){L[a.getAttribute("href").slice(1)]=a;});
 var hs=Object.keys(L).map(function(id){return document.getElementById(id);}).filter(Boolean);if(!hs.length||!("IntersectionObserver" in window))return;
 var aktif=function(id){Object.keys(L).forEach(function(k){if(k===id)L[k].setAttribute("aria-current","true");else L[k].removeAttribute("aria-current");});};
 GOZ=new IntersectionObserver(function(){var son=null;hs.forEach(function(h){if(h.getBoundingClientRect().top<160)son=h;});aktif(son?son.id:"");},{rootMargin:"-120px 0px -60% 0px",threshold:[0,1]});
 hs.forEach(function(h){GOZ.observe(h);});}
function ldjson(p){var o={"@context":"https://schema.org","@type":"BlogPosting",headline:p.title,description:p.excerpt,datePublished:p.publishedAt,inLanguage:"tr",image:(p.cover&&/^(https:|\/)/.test(p.cover))?p.cover:undefined,mainEntityOfPage:location.href,author:{"@type":"Organization",name:"FF-App Labs"},publisher:{"@type":"Organization",name:"FF-App Labs"}};var s=document.createElement("script");s.type="application/ld+json";s.textContent=JSON.stringify(o);document.head.appendChild(s);}
function related(all){var r=document.getElementById("rel"),o=all.filter(function(x){return (x.slug||x.id)!==(cur.slug||cur.id);}).slice(0,3);
 r.innerHTML=o.length?'<nav class="ilgili" aria-label="'+E(FFB.t("related"))+'"><h2>'+E(FFB.t("related"))+'</h2><ul>'+o.map(function(p){return '<li><a href="/blog/'+encodeURIComponent(p.slug||p.id)+'/">'+(p.cover?'<img src="'+E(p.cover)+'" alt="" loading="lazy" width="400" height="225">':'')+'<span>'+E(FFB.pick(p,"title"))+'</span></a></li>';}).join("")+'</ul></nav>':"";}
function init(){var s=slug();FFB.getPosts().then(function(all){var p=all.filter(function(x){return (x.slug||x.id)===s;})[0];
 if(!p){document.getElementById("missing").hidden=false;var m=document.createElement("meta");m.name="robots";m.content="noindex";document.head.appendChild(m);return;}
 cur=p;if(!window.FF_YAZI)ldjson(p);var c=document.getElementById("canon");if(c)c.href="https://ffapplabs.com/blog/"+encodeURIComponent(s)+"/";draw();related(all);FFB.hit(s);});}
document.addEventListener("DOMContentLoaded",function(){var k=document.querySelector("#post .yazi-cta");if(k)CTA=k.outerHTML;if(window.FF_YAZI){var po=document.getElementById("post");if(po&&po.querySelector("h1"))SUNUCU=po.innerHTML;}FFB.applyI18n();init();});
document.addEventListener("ffb:lang",draw);})();
