// /blog/<yazi-adi>/: her yazı kendi sayfasıdır. blog/yazi/index.html şablonu yazıya özel başlık, açıklama,
// canonical ve JSON-LD ile doldurulur; yazının tamamı sunucuda HTML'e çevrilir (arama motorları JS çalıştırmadan görür).
// Sayfadaki post.js yüklenince yazıyı seçili dilde yeniden çizer ve "Diğer yazılar"ı gösterir.
const fs = require("fs"), path = require("path");
const { posts, md, esc } = require("./_fs");
const DOMAIN = "https://ffapplabs.com";
// Çağrı metni artık yazıların kendi sonunda (panelde); ayrıca kutu eklenmez. Gerekirse buraya yazı adı eklenebilir.
const CTA_SLUGS = new Set([]);
const TITLE_MAX = 60;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const KAPAK_GOVDE = /^\s*!\[[^\]]*\]\(/; // gövde öne çıkan görselle başlıyorsa üstteki kapak resmi ayrıca basılmaz
async function template(req) {
  try { return fs.readFileSync(path.join(process.cwd(), "blog", "yazi", "index.html"), "utf8"); } catch (e) {}
  const r = await fetch(`https://${req.headers["x-forwarded-host"] || req.headers.host}/blog/yazi/`);
  return r.text();
}
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const tarih = (v) => { const d = new Date(v); return isNaN(d) ? "" : d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }); };

module.exports = async (req, res) => {
  const slug = String((req.query && req.query.slug) || "").replace(/\/+$/, "").toLowerCase();
  let html = await template(req);
  let all = null, failed = false;
  if (SLUG.test(slug)) { try { all = await posts(); } catch (e) { failed = true; } }
  const p = all ? all.find((x) => x.slug === slug) || null : null;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (failed) { // veri geçici olarak okunamadı: 404 değil 503 dön, arama motoru yazıyı dizinden çıkarmasın
    res.statusCode = 503; res.setHeader("Retry-After", "120"); res.setHeader("Cache-Control", "no-store");
    return res.end(html);
  }
  if (!p) { // şablon zaten noindex; "bulunamadı" mesajı görünür olur
    html = html.replace('hidden id="missing"', 'id="missing"');
    res.statusCode = 404; res.setHeader("Cache-Control", "public, s-maxage=60");
    return res.end(html);
  }
  const url = `${DOMAIN}/blog/${slug}/`, desc = String(p.excerpt || "").replace(/\s+/g, " ").trim().slice(0, 300);
  // başlık + marka 60 karakteri aşıyorsa marka eki düşer (arama sonucunda kesilmesin)
  // sekme ve arama sonucu başlığı: panelde "SEO başlığı" girildiyse o, yoksa yazının başlığı
  const seo = String(p.seoTitle || p.title).trim();
  const title = (seo.length + 14 > TITLE_MAX) ? seo : `${seo} | FF-App Labs`;
  const tEn = p.titleEn || p.title, titleEn = (tEn.length + 14 > TITLE_MAX) ? tEn : `${tEn} | FF-App Labs`;
  // /assets/blog/ altındaki kapaklar WebP; paylaşım önizlemesi için aynı görselin 1200x630 JPG kopyası /assets/blog/og/<slug>.jpg
  const img = p.cover && p.cover.startsWith("/assets/blog/") ? `${DOMAIN}/assets/blog/og/${slug}.jpg` : p.cover && /^https:/.test(p.cover) ? p.cover : p.cover && /^\/[^/]/.test(p.cover) ? DOMAIN + p.cover : DOMAIN + "/assets/og.png";
  html = html
    .replace(/<meta name="robots" content="noindex,follow">\s*/, "")
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`)
    .replace(/<link rel="canonical" href="[^"]*" id="canon">/, `<link rel="canonical" href="${url}" id="canon">`)
    .replace(/<meta property="og:type" content="website">/, '<meta property="og:type" content="article">')
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(img)}">`)
    // dil sözlüğündeki genel "Yazı" başlığı istemci tarafında yazının başlığını ezmesin
    .replace(/("tr": \{[^]*?)"pageTitle": "[^"]*"/, (m, a) => `${a}"pageTitle": ${json(title)}`)
    .replace(/("tr": \{[^]*?)"metaDesc": "[^"]*"/, (m, a) => `${a}"metaDesc": ${json(desc)}`)
    .replace(/("en": \{[^]*?)"pageTitle": "[^"]*"/, (m, a) => `${a}"pageTitle": ${json(titleEn)}`)
    .replace(/("en": \{[^]*?)"metaDesc": "[^"]*"/, (m, a) => `${a}"metaDesc": ${json(String(p.excerptEn || desc).slice(0, 300))}`);
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "BlogPosting", headline: p.title, description: desc, datePublished: p.publishedAt, dateModified: p.updatedAt || p.publishedAt, inLanguage: "tr", image: img, mainEntityOfPage: url,
      author: { "@type": "Organization", "@id": DOMAIN + "/#org", name: "FF-App Labs", url: DOMAIN + "/" }, publisher: { "@type": "Organization", "@id": DOMAIN + "/#org", name: "FF-App Labs", url: DOMAIN + "/" } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "FF-App Labs", item: DOMAIN + "/" },
      { "@type": "ListItem", position: 2, name: "Blog", item: DOMAIN + "/blog/" },
      { "@type": "ListItem", position: 3, name: p.title, item: url }] }] };
  html = html.replace("</head>", `<script type="application/ld+json">${json(ld)}</script><script>window.FF_YAZI=${json(slug)};</script></head>`);

  // yazının kendisi (JS çalışmasa da tam metin görünür; post.js yüklenince seçili dilde yeniden çizer)
  const cta = CTA_SLUGS.has(slug) ? '<aside class="yazi-cta"><h3>Projenizi konuşalım</h3><p>Aklınızda bir site, uygulama ya da işinizi kolaylaştıracak bir araç varsa ihtiyacınızı birlikte netleştirelim.</p><a class="btn" href="/iletisim/?konu=is">İletişime geçin</a></aside>' : "";
  let govdeHtml = md(p.body);
  // öne çıkan görsel (metnin ilk bloğu) yazı başlığının yanına alınır
  let kapak = "";
  govdeHtml = govdeHtml.replace(/^<figure class="kapak">[\s\S]*?<\/figure>\n?/, (m) => { kapak = m; return ""; });
  if (!kapak && p.cover) kapak = `<figure class="kapak"><img src="${esc(p.cover)}" alt="" width="1200" height="675" fetchpriority="high"></figure>`;
  const OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const SAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  // İçindekiler: metindeki ara başlıklar (h2) — md() her başlığa bağlantı kimliği verir
  const bas = [...govdeHtml.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], t: m[2].replace(/<[^>]+>/g, "") }));
  const iki = (n) => String(n).padStart(2, "0");
  const toc = bas.length > 1 ? `<aside class="y-yan" aria-label="Bu yazıda"><nav class="y-icindekiler"><p class="y-etiket">Bu yazıda</p><ol>${bas.map((h, i) => `<li><a href="#${h.id}"><span>${iki(i + 1)}</span>${h.t}</a></li>`).join("")}</ol></nav></aside>` : "";
  const tocMobil = bas.length > 1 ? `<details class="y-mobil-ic"><summary>Bu yazıda</summary><ol>${bas.map((h, i) => `<li><a href="#${h.id}"><span>${iki(i + 1)}</span>${h.t}</a></li>`).join("")}</ol></details>` : "";
  // başlık kartındaki iki kısayol: ilk bölüm ve (varsa) kontrol listesi / sık sorulan sorular
  const son = bas.find((h) => /kontrol listesi/i.test(h.t)) || bas.find((h) => /sık sorulan/i.test(h.t));
  const kisayol = bas.length ? `<p class="y-dugmeler"><a class="bt" href="#${bas[0].id}">Okumaya başla${SAG}</a>${son ? `<a class="bt bt-ikinci" href="#${son.id}">${/kontrol/i.test(son.t) ? "Kontrol listesine git" : "Sık sorulan sorular"}${SAG}</a>` : ""}</p>` : "";
  const sira = all.filter((x) => SLUG.test(x.slug)), no = sira.findIndex((x) => x.slug === slug);
  const konu = (p.tags || [])[0];
  const ust = `<nav class="y-ust" aria-label="Blog"><a class="back" href="/blog/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Tüm yazılar</a>${no >= 0 ? `<span>Yazı ${iki(no + 1)} / ${iki(sira.length)}</span>` : ""}</nav>`;
  const meta = [tarih(p.publishedAt), p.readMin ? `${p.readMin} dakika okuma` : ""].filter(Boolean).map(esc).join('<span aria-hidden="true">/</span>');
  const baslik = `<header class="y-bas${kapak ? "" : " y-bas-tek"}"><div class="y-bas-ic">${konu ? `<p class="y-konu"><span>${esc(konu)}</span></p>` : ""}<h1>${esc(p.title)}</h1>` +
    (p.excerpt ? `<p class="y-ozet">${esc(p.excerpt)}</p>` : "") + (meta ? `<p class="y-meta">${meta}</p>` : "") + kisayol + `</div>${kapak}</header>` + tocMobil;
  const govde = '<div class="y-ilerleme" aria-hidden="true"><span></span></div>' + ust + baslik + `<div class="y-duzen${toc ? "" : " y-duzen-tek"}">${toc}<div class="prose">${govdeHtml}</div></div>${cta}`;
  // önceki / sonraki yazı
  const onc = no > 0 ? sira[no - 1] : null, snr = no >= 0 && no < sira.length - 1 ? sira[no + 1] : null;
  const gezinti = (onc || snr) ? `<nav class="y-gezinti" aria-label="Önceki ve sonraki yazı">${onc ? `<a class="onc" href="/blog/${esc(onc.slug)}/"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Önceki yazı</span>${esc(onc.title)}</a>` : "<span></span>"}${snr ? `<a class="snr" href="/blog/${esc(snr.slug)}/"><span>${SAG}Sonraki yazı</span>${esc(snr.title)}</a>` : ""}</nav>` : "";
  // 3 ilgili yazı: etiket örtüşmesi, sonra yenilik
  const mine = new Set(p.tags || []);
  const ilgili = sira.filter((x) => x.slug !== slug)
    .map((x) => ({ x, n: (x.tags || []).filter((t) => mine.has(t)).length }))
    .sort((a, b) => b.n - a.n || String(b.x.publishedAt).localeCompare(String(a.x.publishedAt))).slice(0, 3).map((o) => o.x);
  const kart = (x) => { const u = `/blog/${esc(x.slug)}/`, k = (x.tags || [])[0];
    return `<article class="bk"><a class="bk-gorsel" href="${u}" tabindex="-1" aria-hidden="true">${x.cover ? `<img src="${esc(x.cover)}" alt="" loading="lazy" width="400" height="225">` : ""}</a><div class="bk-ic"><p class="bk-ust">${k ? `<span class="cat">${esc(k)}</span>` : ""}${x.readMin ? `<span>${x.readMin} dakika</span>` : ""}</p><h3><a class="lnk" href="${u}">${esc(x.title)}</a></h3><p class="bk-alt"><time datetime="${esc(String(x.publishedAt || "").slice(0, 10))}">${esc(tarih(x.publishedAt))}</time><a class="bk-ok" href="${u}" aria-label="${esc(x.title)} — Yazıyı oku">${OK}</a></p></div></article>`; };
  const rel = gezinti + (ilgili.length ? `<section class="ilgili" aria-labelledby="ilgiliH"><h2 id="ilgiliH">Diğer yazılar</h2><div class="bgrid">${ilgili.map(kart).join("")}</div></section>` : "");
  html = html.replace(/<article class="card post" id="post">[\s\S]*?<\/article><div id="rel"><\/div>/, () =>
    `<article class="card post" id="post"><p class="small" data-i18n="missing" hidden id="missing">Bu yazı bulunamadı.</p>${govde}</article><div id="rel">${rel}</div>`);
  res.statusCode = 200;
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
  res.end(html);
};
