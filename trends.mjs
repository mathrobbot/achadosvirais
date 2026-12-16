// Busca tendências e notícias nas fontes de content/fontes.mjs.
// Sem dependências: lê o RSS com expressões simples. Se uma fonte falhar, segue com as outras.
import { sources, dealWords } from "./content/fontes.mjs";

const UA = { "User-Agent": "Mozilla/5.0 (compatible; AchadosViraisBot/1.0; +https://achadosvirais.com.br)" };

const decode = (s = "") =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .trim();

const ENT = { aacute: "á", acirc: "â", atilde: "ã", agrave: "à", eacute: "é", ecirc: "ê", iacute: "í", oacute: "ó", ocirc: "ô", otilde: "õ", uacute: "ú", uuml: "ü", ccedil: "ç", Aacute: "Á", Acirc: "Â", Atilde: "Ã", Eacute: "É", Ecirc: "Ê", Iacute: "Í", Oacute: "Ó", Ocirc: "Ô", Otilde: "Õ", Uacute: "Ú", Ccedil: "Ç", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", quot: '"', amp: "&", laquo: "«", raquo: "»", ordm: "º", ordf: "ª", deg: "°" };
const named = (s = "") => s.replace(/&([a-zA-Z]+);/g, (m, n) => ENT[n] ?? m).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/<[^>]+>/g, "");
const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? decode(m[1]) : "";
};
const items = (xml) => xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];

async function get(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 20000);
  try {
    const r = await fetch(url, { headers: UA, signal: ctrl.signal, redirect: "follow" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.text();
  } finally {
    clearTimeout(t);
  }
}

const safeUrl = (u) => (/^https:\/\//i.test(u) ? u : "");

export async function loadTrends() {
  const out = { updated: new Date().toISOString(), searches: [], news: [] };

  try {
    const xml = await get(sources.trends);
    for (const it of items(xml).slice(0, 20)) {
      const term = tag(it, "title");
      const news = (it.match(/<ht:news_item>[\s\S]*?<\/ht:news_item>/gi) || []).map((n) => ({
        title: tag(n, "ht:news_item_title"),
        url: safeUrl(tag(n, "ht:news_item_url")),
        source: tag(n, "ht:news_item_source"),
      })).filter((n) => n.title && n.url);
      // Só buscas com notícia de site brasileiro (o feed às vezes traz assuntos de fora)
      const br = news.filter((n) => /\.br\/|\/\/(www\.)?(g1\.)?globo\.com|uol\.com|terra\.com|cnnbrasil|metropoles|estadao|folha|band\.com|r7\.com|sbt\.com|ge\.globo/i.test(n.url));
      if (term && br.length) out.searches.push({ term, traffic: tag(it, "ht:approx_traffic"), news: br.slice(0, 2) });
    }
  } catch (e) {
    console.warn("Google Trends indisponível:", e.message);
  }

  const weekAgo = Date.now() - 7 * 864e5;
  const results = await Promise.allSettled(sources.news.map(async (s) => {
    const xml = await get(s.url);
    return items(xml).map((it) => {
      const date = new Date(tag(it, "pubDate") || tag(it, "dc:date"));
      const title0 = tag(it, "title");
      let desc = named(named(tag(it, "description"))).replace(title0, "").replace(/\s+/g, " ").replace(/(O post|The post|Leia mais|Continue lendo)[\s\S]*$/i, "").trim();
      if (desc.length > 320) desc = desc.slice(0, 320).replace(/\s+\S*$/, "") + "…";
      return { title: tag(it, "title"), url: safeUrl(tag(it, "link")), source: s.name, date: isNaN(date) ? null : date.toISOString(), desc };
    });
  }));
  results.forEach((r, i) => { if (r.status === "rejected") console.warn(`${sources.news[i].name} indisponível:`, r.reason?.message); });

  const seen = new Set();
  out.news = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []))
    .filter((n) => n.title && n.url && n.date && Date.parse(n.date) > weekAgo)
    .filter((n) => { const k = n.title.toLowerCase().slice(0, 60); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((n) => ({ ...n, deal: dealWords.test(n.title) }));

  console.log(`Tendências: ${out.searches.length} buscas, ${out.news.length} notícias`);
  return out;
}
