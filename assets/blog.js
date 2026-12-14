(function(){var E=FFB.esc,tag="",DATA=null;
var TONES=[["#3A2C1E","#E4D5B7"],["#E4D5B7","#1E160F"],["#2A1F15","#E4D5B7"],["#CDBE9F","#1E160F"]];
function tone(i){var t=TONES[i%TONES.length];return '--c1:'+t[0]+';--c2:'+t[1];}
function meta(p,views){var v=views[p.slug||p.id]||0;return E(FFB.fmtDate(p.publishedAt))+(p.readMin?' · '+p.readMin+' '+E(FFB.t("min")):'')+(v?' · '+E(FFB.nf(v))+' '+E(FFB.t("reads")):'');}
FFB.extend({tr:{bRead:"Yazıyı oku"},en:{bRead:"Read the post"}});
function card(p,i,views,top){var s=p.slug||p.id,c=(p.tags||[])[0];return '<article class="brow rv" id="p-'+E(s)+'"><div class="bd"><span class="meta">'+(top?'<b class="hot">'+E(FFB.t("mostRead"))+'</b><br>':'')+meta(p,views)+'</span><a class="lnk" href="/blog/'+encodeURIComponent(s)+'/"><h3>'+E(FFB.pick(p,"title"))+'</h3><p>'+E(FFB.pick(p,"excerpt"))+'</p><span class="rd">'+E(FFB.t("bRead"))+' →</span></a>'+(c?'<button class="cat" type="button" data-t="'+E(c)+'">'+E(c)+'</button>':'')+'</div><a class="th" href="/blog/'+encodeURIComponent(s)+'/" tabindex="-1" aria-hidden="true" style="'+tone(i)+'">'+(p.cover?'<img src="'+E(p.cover)+'" alt="" loading="lazy">':'')+'</a></article>';}
function draw(){if(!DATA)return;var posts=DATA.posts,views=DATA.views;
 var cats={};posts.forEach(function(p){var c=(p.tags||[])[0];if(c)cats[c]=1;});var keys=Object.keys(cats);
 document.getElementById("chips").innerHTML=keys.length?['<button class="chip" type="button" data-t="" aria-pressed="'+(tag===""?'true':'false')+'">'+E(FFB.t("all"))+'</button>'].concat(keys.map(function(t){return '<button class="chip" type="button" data-t="'+E(t)+'" aria-pressed="'+(tag===t?'true':'false')+'">'+E(t)+'</button>';})).join(""):"";
 var list=tag?posts.filter(function(p){return (p.tags||[])[0]===tag;}):posts;
 var f=document.getElementById("feat"),pl=document.getElementById("plist");
 if(!list.length){f.innerHTML="";pl.innerHTML='<p class="small">'+E(FFB.t("empty"))+'</p>';return;}
 var top=FFB.popular(list,views,1)[0];f.innerHTML="";
 pl.innerHTML=[top].concat(list.filter(function(p){return p!==top;})).map(function(p,i){return card(p,i,views,i===0&&list.length>1);}).join("");FFB.reveal(document.getElementById("main"));}
// eski /blog/#yazi-adi bağlantıları yazının kendi sayfasına yönlenir (yalnız gerçekten bir yazının adıysa)
function load(){var h="";try{h=decodeURIComponent((location.hash||"").slice(1));}catch(x){}
 Promise.all([FFB.getPosts(),FFB.getViews()]).then(function(x){if(h&&x[0].some(function(p){return (p.slug||p.id)===h;})){location.replace("/blog/"+encodeURIComponent(h)+"/");return;}DATA={posts:x[0],views:x[1]};draw();});}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".chip,.cat");if(b){var t=b.getAttribute("data-t");tag=t;draw();window.scrollTo({top:0,behavior:"smooth"});}});
document.addEventListener("DOMContentLoaded",function(){FFB.applyI18n();FFB.reveal();load();});
document.addEventListener("ffb:lang",draw);})();
