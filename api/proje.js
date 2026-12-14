// /projeler/<proje>/: projeler sayfasını tek projeye özel başlık, açıklama, JSON-LD ve tam metinle sunar.
// Metin (panelde yazılan "detail" Markdown'ı) sunucuda HTML'e çevrilir; arama motorları JavaScript çalıştırmadan görür.
// Sayfadaki projects.js yüklenince aynı projeyi seçili dilde yeniden çizer.
const fs = require("fs"), path = require("path");
const { projects, md, esc } = require("./_fs");
const DOMAIN = "https://ffapplabs.com";
const TITLE_MAX = 60;
const HUB_ID = "ff-app-labs-hub";
async function template(req) {
  try { return fs.readFileSync(path.join(process.cwd(), "projeler", "index.html"), "utf8"); } catch (e) {}
  const r = await fetch(`https://${req.headers["x-forwarded-host"] || req.headers.host}/projeler/`);
  return r.text();
}
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const abs = (u) => (/^https:/.test(u || "") ? u : /^\/[^/]/.test(u || "") ? DOMAIN + u : "");

module.exports = async (req, res) => {
  const slug = String((req.query && req.query.slug) || "").replace(/\/+$/, "").toLowerCase();
  let html = await template(req);
  let list = null, failed = false;
  try { list = await projects(); } catch (e) { failed = true; }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (failed) { // veri geçici olarak okunamadı: 503, arama motoru sayfayı dizinden çıkarmasın
    res.statusCode = 503; res.setHeader("Retry-After", "120"); res.setHeader("Cache-Control", "no-store");
    return res.end(html);
  }
  const p = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? list.find((x) => x.slug === slug) : null;
  if (!p) {
    html = html.replace("</head>", '<meta name="robots" content="noindex"></head>');
    res.statusCode = 404; res.setHeader("Cache-Control", "public, s-maxage=60");
    return res.end(html);
  }
  const url = `${DOMAIN}/projeler/${slug}/`, name = String(p.name || slug);
  const desc = String(p.desc || p.brief || "").replace(/\s+/g, " ").trim().slice(0, 300);
  const title = (name.length + 14 > TITLE_MAX) ? name : `${name} | FF-App Labs`;
  const img = abs(p.wide) || abs(p.cover) || DOMAIN + "/assets/og.png";
  const live = p.status === "live" && /^https?:\/\//.test(p.url || "");

  html = html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(img)}">`);
  // ana başlık projenin adı olur; dil sözlüğündeki "Projeler" başlığı/açıklaması istemci tarafında bunu ezmesin
  const enTitle = (p.nameEn || name).length + 14 > TITLE_MAX ? (p.nameEn || name) : `${p.nameEn || name} | FF-App Labs`;
  html = html.replace('<h1 data-i18n="h">Projeler</h1>', () => `<h1>${esc(name)}</h1>`)
    .replace(/<p data-i18n="lead">[^<]*<\/p>/, () => `<p>${esc(desc)}</p>`)
    .replace(/("tr": \{[^]*?)"pageTitle": "[^"]*"/, (m, a) => `${a}"pageTitle": ${json(title)}`)
    .replace(/("tr": \{[^]*?)"metaDesc": "[^"]*"/, (m, a) => `${a}"metaDesc": ${json(desc)}`)
    .replace(/("en": \{[^]*?)"pageTitle": "[^"]*"/, (m, a) => `${a}"pageTitle": ${json(enTitle)}`)
    .replace(/("en": \{[^]*?)"metaDesc": "[^"]*"/, (m, a) => `${a}"metaDesc": ${json(String(p.descEn || desc).slice(0, 300))}`);

  // yapılandırılmış veri: konum + proje (yayındaysa uygulama olarak)
  const graph = [
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "FF-App Labs", item: DOMAIN + "/" },
      { "@type": "ListItem", position: 2, name: "Projeler", item: DOMAIN + "/projeler/" },
      { "@type": "ListItem", position: 3, name, item: url }] },
    Object.assign({ "@type": live ? "WebApplication" : "CreativeWork", "@id": url + "#proje", name, description: desc, image: img, mainEntityOfPage: url, inLanguage: "tr",
      publisher: { "@type": "Organization", "@id": DOMAIN + "/#org", name: "FF-App Labs", url: DOMAIN + "/" } },
      live ? { url: p.url, applicationCategory: "UtilitiesApplication", operatingSystem: "Any (web browser)", offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" } } : {}),
  ];
  html = html.replace("</head>", `<script type="application/ld+json">${json({ "@context": "https://schema.org", "@graph": graph })}</script><script>window.FF_PROJE=${json(slug)};</script></head>`);

  // proje metni (JS çalışmayan tarayıcılar ve arama botları için; projects.js yüklenince seçili dilde yeniden çizer)
  const durum = live ? '<span class="badge live">Yayında</span>' : '<span class="badge">Hazırlanıyor</span>';
  const git = live ? `<p><a class="btn pri" href="${esc(p.url)}" rel="noopener">Projeye git →</a></p>` : "";
  const digerler = list.filter((x) => x.slug !== slug);
  const diger = digerler.length ? `<nav class="ilgili" aria-label="Diğer projeler"><h3>Diğer projeler</h3><ul>${digerler.map((x) => `<li><a href="/projeler/${esc(x.slug)}/">${esc(x.name)}</a></li>`).join("")}</ul></nav>` : "";
  const govde = `<article class="card prose proje-detay"><p>${durum}${p.brief ? ` <span class="small">${esc(p.brief)}</span>` : ""}</p>${md(p.detail || p.desc)}${git}<p><a href="/projeler/">← Tüm projeler</a></p>${diger}</article>`;
  html = html.replace(/<div class="plist" id="rows">[\s\S]*?<!--\/PROJE-LISTESI--><\/div>|<div class="plist" id="rows"><\/div>/, () => `<div class="plist" id="rows">${govde}</div>`);
  // Hub'ın öne çıkan araç bağlantıları yalnız Hub sayfasında (ve proje listesinde) kalır
  if (slug !== HUB_ID) html = html.replace(/<!--HUB-ARACLAR-->[\s\S]*?<!--\/HUB-ARACLAR-->/, "");

  res.statusCode = 200;
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
  res.end(html);
};
