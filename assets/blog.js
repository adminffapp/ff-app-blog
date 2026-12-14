(function(){var E=FFB.esc,tag="",ara="",DATA=null;
FFB.extend({tr:{bRead:"Yazıyı oku"},en:{bRead:"Read the post"}});
function href(p){return "/blog/"+encodeURIComponent(p.slug||p.id)+"/";}
function konu(p){return (p.tags||[])[0]||"";}
var OK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
// arşiv kartı: görsel, konu · süre, başlık, özet, tarih + ok
function card(p){var k=konu(p),t=FFB.pick(p,"title");
 return '<article class="bk rv"><a class="bk-gorsel" href="'+href(p)+'" tabindex="-1" aria-hidden="true">'+(p.cover?'<img src="'+E(p.cover)+'" alt="" loading="lazy" width="400" height="225">':'')+'</a>'+
 '<div class="bk-ic"><p class="bk-ust">'+(k?'<button class="cat" type="button" data-t="'+E(k)+'">'+E(k)+'</button>':'')+(p.readMin?'<span>'+p.readMin+' '+E(FFB.t("min"))+'</span>':'')+'</p>'+
 '<h3><a class="lnk" href="'+href(p)+'">'+E(t)+'</a></h3><p class="bk-ozet">'+E(FFB.pick(p,"excerpt"))+'</p>'+
 '<p class="bk-alt"><time datetime="'+E(String(p.publishedAt||"").slice(0,10))+'">'+E(FFB.fmtDate(p.publishedAt))+'</time><a class="bk-ok" href="'+href(p)+'" aria-label="'+E(t)+' — '+E(FFB.t("bRead"))+'">'+OK+'</a></p></div></article>';}
// öne çıkan yazı: en çok okunan
function feat(p){var k=konu(p);
 return '<article class="bl-one"><div class="bl-one-ic"><p class="bl-etiket"><i class="bl-nokta" aria-hidden="true"></i>'+E(FFB.t("featured"))+'</p>'+
 '<h2><a href="'+href(p)+'">'+E(FFB.pick(p,"title"))+'</a></h2><p class="bl-one-ozet">'+E(FFB.pick(p,"excerpt"))+'</p>'+
 '<p class="bl-one-alt"><a class="bt" href="'+href(p)+'">'+E(FFB.t("readPost"))+OK+'</a>'+(p.readMin?'<span>'+p.readMin+' '+E(FFB.t("minRead"))+'</span>':'')+'</p></div>'+
 '<a class="bl-one-gorsel" href="'+href(p)+'" tabindex="-1" aria-hidden="true">'+(p.cover?'<img src="'+E(p.cover)+'" alt="" width="1200" height="675">':'')+(k?'<span>'+E(k)+'</span>':'')+'</a></article>';}
function kucuk(s){return String(s||"").toLocaleLowerCase("tr");}
function draw(){if(!DATA)return;var posts=DATA.posts,views=DATA.views;
 var cats={};posts.forEach(function(p){var c=konu(p);if(c)cats[c]=1;});var keys=Object.keys(cats);
 var sy=document.getElementById("blSayi");if(sy)sy.textContent=posts.length+" "+FFB.t("posts")+(keys.length?" / "+keys.length+" "+FFB.t("topics"):"");
 document.getElementById("chips").innerHTML=keys.length?['<button class="chip" type="button" data-t="" aria-pressed="'+(tag===""?'true':'false')+'">'+E(FFB.t("all"))+'</button>'].concat(keys.map(function(t){return '<button class="chip" type="button" data-t="'+E(t)+'" aria-pressed="'+(tag===t?'true':'false')+'">'+E(t)+'</button>';})).join(""):"";
 var top=FFB.popular(posts,views,1)[0]||posts[0];
 document.getElementById("feat").innerHTML=top?feat(top):"";
 var q=kucuk(ara).trim(),list=posts.filter(function(p){return (!tag||konu(p)===tag)&&(!q||kucuk(FFB.pick(p,"title")+" "+FFB.pick(p,"excerpt")+" "+konu(p)).indexOf(q)>=0);});
 var ad=document.getElementById("blAdet");if(ad)ad.textContent=list.length+" "+FFB.t("posts");
 var pl=document.getElementById("plist");
 pl.innerHTML=list.length?list.map(card).join(""):'<p class="bl-bos">'+E(FFB.t(posts.length?"noMatch":"empty"))+'</p>';
 FFB.reveal(document.getElementById("main"));}
// eski /blog/#yazi-adi bağlantıları yazının kendi sayfasına yönlenir (yalnız gerçekten bir yazının adıysa)
function load(){var h="";try{h=decodeURIComponent((location.hash||"").slice(1));}catch(x){}
 Promise.all([FFB.getPosts(),FFB.getViews()]).then(function(x){if(h&&x[0].some(function(p){return (p.slug||p.id)===h;})){location.replace("/blog/"+encodeURIComponent(h)+"/");return;}DATA={posts:x[0],views:x[1]};draw();});}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".chip,.cat");if(b){tag=b.getAttribute("data-t")||"";draw();var a=document.querySelector(".bl-arsiv");if(a&&b.classList.contains("cat"))a.scrollIntoView({behavior:"smooth"});}});
document.addEventListener("input",function(e){if(e.target&&e.target.id==="blAra"){ara=e.target.value;draw();}});
document.addEventListener("DOMContentLoaded",function(){FFB.applyI18n();FFB.reveal();load();});
document.addEventListener("ffb:lang",draw);})();
