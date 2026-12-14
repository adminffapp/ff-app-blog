(function(){var E=FFB.esc;
FFB.extend({tr:{prMore:"Ayrıntılar",prVisit:"Projeye git",prAll:"← Tüm projeler"},en:{prMore:"Details",prVisit:"Visit project",prAll:"← All projects"}});
// Liste: her kart projenin kendi sayfasına (/projeler/<proje>/) gider. Proje sayfası (window.FF_PROJE): tek proje, ayrıntılar açık.
var TEK=window.FF_PROJE||"";
function slugOf(p){return String(p.slug||p.id||"").toLowerCase();}
function href(p){return "/projeler/"+slugOf(p)+"/";}
function sq(p){return p.cover?'<img src="'+E(p.cover)+'" alt="" loading="lazy">':'<span class="ini">'+E((FFB.pick(p,"name")||"?").charAt(0))+'</span>';}
function render(){FFB.getProjects().then(function(l){var r=document.getElementById("rows");
 if(TEK){l=l.filter(function(p){return slugOf(p)===TEK;});if(!l.length)return;}
 if(!l.length){r.innerHTML='<p class="small">'+E(FFB.t("empty"))+'</p>';return;}
 r.innerHTML=l.map(function(p){var live=p.status==="live",b=FFB.pick(p,"brief"),d=FFB.pick(p,"desc"),dt=FFB.pick(p,"detail")||d,wide=p.wide||p.cover,name=E(FFB.pick(p,"name"));
  return '<article class="prj'+(TEK?' open':' p-link')+(wide?'':' nowide')+'"'+(TEK?'':' data-href="'+E(href(p))+'" style="cursor:pointer"')+'>'
   +'<div class="p-thumb">'+sq(p)+'</div>'
   +(wide?'<div class="p-wide"><img src="'+E(wide)+'" alt="" loading="lazy"></div>':'')
   +'<div class="p-main"><h2>'+(TEK?name:'<a href="'+E(href(p))+'">'+name+'</a>')+'</h2><p class="p-short">'+E(d)+'</p>'
   +(TEK?'<div class="p-long prose" style="white-space:normal">'+FFB.md(dt)+'</div>':'')+'</div>'
   +'<div class="p-state"><span class="badge'+(live?' live':'')+'">'+E(FFB.t(live?"stLive":"stDev"))+'</span>'+(b?'<span class="small">'+E(b)+'</span>':'')+'</div>'
   +'<div class="p-act">'+(TEK?'':'<a class="btn" href="'+E(href(p))+'">'+E(FFB.t("prMore"))+' →</a>')+((live&&p.url)?'<a class="btn pri" href="'+E(p.url)+'" target="_blank" rel="noopener">'+E(FFB.t("prVisit"))+' →</a>':'')+'</div>'
   +'</article>';}).join("")+(TEK?'<p class="small" style="margin-top:14px"><a href="/projeler/">'+E(FFB.t("prAll"))+'</a></p>':'');FFB.reveal(r);});}
// Kartın boş bir yerine tıklamak da proje sayfasını açar (bağlantı ve düğmeler kendi işini yapar)
document.addEventListener("click",function(e){if(!e.target.closest||e.target.closest("a,button"))return;var a=e.target.closest(".prj[data-href]");if(!a)return;
 if(e.ctrlKey||e.metaKey){window.open(a.getAttribute("data-href"),"_blank");return;}location.href=a.getAttribute("data-href");});
document.addEventListener("DOMContentLoaded",function(){FFB.applyI18n();FFB.reveal();render();});
document.addEventListener("ffb:lang",render);})();
