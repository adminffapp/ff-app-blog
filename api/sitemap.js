// /sitemap-blog.xml: yayındaki tüm yazılar; /sitemap-projeler.xml (?tur=proje): yayındaki tüm projeler.
// Veri dosyasından (yoksa Firestore'dan) okunur ve anında üretilir.
const { posts, projects, esc } = require("./_fs");
const DOMAIN = "https://ffapplabs.com";
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
module.exports = async (req, res) => {
  const proje = (req.query && req.query.tur) === "proje";
  let list = [];
  try { list = proje ? await projects() : await posts(); } catch (e) { res.statusCode = 502; res.setHeader("Cache-Control", "no-store"); return res.end(proje ? "Projeler okunamadı" : "Yazılar okunamadı"); }
  const day = (v) => { const d = new Date(v); return isNaN(d) ? "" : d.toISOString().slice(0, 10); };
  const satir = proje
    ? (p) => { const lm = day(p.updatedAt); return `<url><loc>${DOMAIN}/projeler/${esc(p.slug)}/</loc>${lm ? `<lastmod>${lm}</lastmod>` : ""}<priority>0.7</priority></url>`; }
    : (p) => { const lm = day(p.updatedAt || p.publishedAt); return `<url><loc>${DOMAIN}/blog/${esc(p.slug)}/</loc>${lm ? `<lastmod>${lm}</lastmod>` : ""}<priority>0.6</priority></url>`; };
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    list.filter((p) => SLUG.test(p.slug)).map(satir).join("\n") + "\n</urlset>\n";
  res.statusCode = 200;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");
  res.end(xml);
};
