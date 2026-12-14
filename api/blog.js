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
  const govdeHtml = md(p.body);
  // İçindekiler: metindeki ara başlıklar (h2) — md() her başlığa bağlantı kimliği verir
  const basliklar = [...govdeHtml.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => `<li><a href="#${m[1]}">${m[2].replace(/<[^>]+>/g, "")}</a></li>`);
  const konu = (p.tags || [])[0];
  const kunye = [["Yayın", tarih(p.publishedAt)], ["Okuma", p.readMin ? `${p.readMin} dakika` : ""], ["Konu", konu || ""]].filter((x) => x[1])
    .map((x) => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join("");
  const yan = `<aside class="y-yan" aria-label="Yazı bilgileri"><div class="y-yapis"><a class="back" href="/blog/">← Tüm yazılar</a>` +
    (kunye ? `<dl class="y-kunye">${kunye}</dl>` : "") +
    (basliklar.length > 1 ? `<details class="y-icindekiler" open><summary>Bu yazıda</summary><ul>${basliklar.join("")}</ul></details>` : "") + `</div></aside>`;
  const govde = yan + `<header class="y-bas"><h1>${esc(p.title)}</h1>${p.excerpt ? `<p class="y-ozet">${esc(p.excerpt)}</p>` : ""}</header>` +
    (p.cover && !KAPAK_GOVDE.test(p.body || "") ? `<img class="cover" src="${esc(p.cover)}" alt="">` : "") + `<div class="prose">${govdeHtml}</div>${cta}`;
  // 3 ilgili yazı: etiket örtüşmesi, sonra yenilik
  const mine = new Set(p.tags || []);
  const ilgili = all.filter((x) => x.slug !== slug && SLUG.test(x.slug))
    .map((x) => ({ x, n: (x.tags || []).filter((t) => mine.has(t)).length }))
    .sort((a, b) => b.n - a.n || String(b.x.publishedAt).localeCompare(String(a.x.publishedAt))).slice(0, 3).map((o) => o.x);
  const rel = ilgili.length ? `<nav class="ilgili" aria-label="Diğer yazılar"><h2>Diğer yazılar</h2><ul>${ilgili.map((x) => `<li><a href="/blog/${esc(x.slug)}/">${x.cover ? `<img src="${esc(x.cover)}" alt="" loading="lazy" width="400" height="225">` : ""}<span>${esc(x.title)}</span></a></li>`).join("")}</ul></nav>` : "";
  html = html.replace(/<article class="card post" id="post">[\s\S]*?<\/article><div id="rel"><\/div>/, () =>
    `<article class="card post" id="post"><p class="small" data-i18n="missing" hidden id="missing">Bu yazı bulunamadı.</p>${govde}</article><div id="rel">${rel}</div>`);
  res.statusCode = 200;
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
  res.end(html);
};
