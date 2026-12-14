// Firestore (site-biolink) okuma yardımcıları: yayındaki yazıları getirir.
const PROJECT = "site-biolink", KEY = "AIzaSyB1_1SFf59n3dtsrwlQOAZ8v9O2Ip0lzgA";
function dec(v) {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(dec);
  if ("mapValue" in v) { const o = {}; for (const k in (v.mapValue.fields || {})) o[k] = dec(v.mapValue.fields[k]); return o; }
  return null;
}
// Önce sitenin veri dosyası (panel yazar, git ile yayınlanır); yoksa sitenin kendi adresinden; o da yoksa Firestore.
const fsys = require("fs"), path = require("path");
async function filePosts() {
  let d = null;
  try { d = JSON.parse(fsys.readFileSync(path.join(process.cwd(), "veri", "icerik.json"), "utf8")); } catch (e) {}
  if (!d) { try { const r = await fetch("https://ffapplabs.com/veri/icerik.json", { cache: "no-store" }); if (r.ok) d = await r.json(); } catch (e) {} }
  if (!d || !Array.isArray(d.posts)) return null;
  return d.posts.filter((p) => p.published !== false).map((p) => Object.assign({}, p, { slug: p.slug || p.id }));
}
async function posts() {
  const f = await filePosts(); if (f) return f;
  return firestorePosts();
}
async function firestorePosts() {
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents:runQuery?key=${KEY}`;
  const q = { structuredQuery: { from: [{ collectionId: "posts" }], where: { fieldFilter: { field: { fieldPath: "published" }, op: "EQUAL", value: { booleanValue: true } } }, limit: 300 } };
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(q) });
  if (!r.ok) throw new Error("firestore " + r.status);
  const rows = await r.json();
  return rows.filter((x) => x.document).map((x) => {
    const o = {}, f = x.document.fields || {};
    for (const k in f) o[k] = dec(f[k]);
    o.id = String(x.document.name || "").split("/").pop();
    o.slug = o.slug || o.id;
    return o;
  });
}
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Projeler: yalnız sitenin veri dosyasından (panel yazar). Gizli (active:false) projeler dahil edilmez.
// Adres: /projeler/<slug>/ ; slug yoksa id kullanılır.
async function projects() {
  let d = null;
  try { d = JSON.parse(fsys.readFileSync(path.join(process.cwd(), "veri", "icerik.json"), "utf8")); } catch (e) {}
  if (!d) { try { const r = await fetch("https://ffapplabs.com/veri/icerik.json", { cache: "no-store" }); if (r.ok) d = await r.json(); } catch (e) {} }
  if (!d || !Array.isArray(d.projects)) throw new Error("projeler okunamadı");
  return d.projects.filter((p) => p && p.active !== false).map((p) => Object.assign({}, p, { slug: String(p.slug || p.id || "").toLowerCase() }))
    .filter((p) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)).sort((a, b) => (a.order || 0) - (b.order || 0));
}

// Güvenli Markdown (assets/brand.js içindeki md() ile aynı kurallar; sunucuda HTML üretmek için)
function inline(s) {
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)/g, '<img src="$2" alt="$1" loading="lazy">');
  s = s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/|#|mailto:)[^\s)]*)\)/g, (m, a, u) => '<a href="' + u + '"' + (/^https?:/.test(u) ? ' rel="noopener"' : "") + ">" + a + "</a>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  return s;
}
// Başlıklara bağlantı verilebilir kimlik: "VPN nasıl çalışır?" -> "vpn-nasil-calisir"
function anchor(t, used) {
  const tr = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" };
  let id = String(t).replace(/\*\*|`|\[|\]\([^)]*\)/g, "").replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase().replace(/[çğıöşüâîû]/g, (c) => tr[c]).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  if (!id) return ""; let n = id, k = 2; while (used.has(n)) n = id + "-" + k++; used.add(n); return n;
}
function md(src) {
  const ids = new Set();
  const lines = String(src || "").replace(/\r/g, "").split("\n"), out = [];
  let i = 0, buf = [];
  const para = () => { if (buf.length) out.push("<p>" + inline(buf.join(" ")) + "</p>"); buf = []; };
  while (i < lines.length) {
    const l = lines[i]; let m;
    if (/^```/.test(l)) { para(); const code = []; i++; while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]); i++; out.push("<pre><code>" + esc(code.join("\n")) + "</code></pre>"); continue; }
    // Tek başına satırdaki resim → <figure>. Hemen alt satır (boş değilse) resim altı yazısıdır.
    // ![alt](/assets/blog/x.webp "title")  — yazının ilk bloğu resimse öne çıkan görseldir (16:9, hemen yüklenir).
    if ((m = /^!\[([^\]]*)\]\(((?:https:\/\/|\/)[^\s)"]+)(?:\s+"([^"]*)")?\)\s*$/.exec(l))) {
      para(); i++; let cap = "";
      if (i < lines.length && lines[i].trim() && !/^(#|!\[|>|\||```|\s*[-*]\s|\s*\d+\.\s)/.test(lines[i])) cap = lines[i++].trim();
      const ilk = !out.length, w = 1200, h = ilk ? 675 : 800;
      out.push('<figure class="' + (ilk ? "kapak" : "gorsel") + '"><img src="' + esc(m[2]) + '" alt="' + esc(m[1]) + '"' + (m[3] ? ' title="' + esc(m[3]) + '"' : "") +
        ' width="' + w + '" height="' + h + '"' + (ilk ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">' + (cap ? "<figcaption>" + inline(cap) + "</figcaption>" : "") + "</figure>");
      continue;
    }
    if ((m = /^(#{1,3})\s+(.*)$/.exec(l))) { para(); const lv = m[1].length + 1, id = anchor(m[2], ids); out.push("<h" + lv + (id ? ' id="' + id + '"' : "") + ">" + inline(m[2]) + "</h" + lv + ">"); i++; continue; }
    if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) { // | a | b | tablo
      para(); const cells = (r) => r.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => inline(c.trim().replace(/\\\|/g, "|")));
      const head = cells(l); i += 2; const rows = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      out.push('<div class="tablo"><table><thead><tr>' + head.map((c) => "<th>" + c + "</th>").join("") + "</tr></thead><tbody>" + rows.map((r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>");
      continue;
    }
    if (/^>\s?/.test(l)) { para(); const q = []; while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, "")); out.push("<blockquote>" + inline(q.join(" ")) + "</blockquote>"); continue; }
    if (/^\s*([-*])\s+/.test(l)) { para(); const u = []; while (i < lines.length && /^\s*([-*])\s+/.test(lines[i])) u.push("<li>" + inline(lines[i++].replace(/^\s*[-*]\s+/, "")) + "</li>"); out.push("<ul>" + u.join("") + "</ul>"); continue; }
    if (/^\s*\d+\.\s+/.test(l)) { para(); const o = []; while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) o.push("<li>" + inline(lines[i++].replace(/^\s*\d+\.\s+/, "")) + "</li>"); out.push("<ol>" + o.join("") + "</ol>"); continue; }
    if (/^---+\s*$/.test(l)) { para(); out.push("<hr>"); i++; continue; }
    if (!l.trim()) { para(); i++; continue; }
    buf.push(l.trim()); i++;
  }
  para(); return out.join("\n");
}
module.exports = { posts, projects, md, esc };
