// Notícias com o nosso jeito de falar, sem copiar ninguém.
// Uma tarefa agendada do Claude roda a cada 3 horas:
//   1) node reescrever.mjs fila            -> atualiza as notícias e mostra até 3 para escrever
//   2) o Claude escreve matérias completas (300-600 palavras) num JSON, com os fatos do campo "materia"
//   3) node reescrever.mjs salvar novas.json -> confere a regra anticópia e guarda em content/noticias.json
//   Pulou alguma da fila (tema sensível, lista de ofertas etc.)? node reescrever.mjs pular <slug> [<slug>...]
//   As puladas ficam em content/cache-tendencias.json ("puladas") e nunca mais voltam para a fila.
//   No "salvar", toda notícia da fila que não foi guardada também conta como pulada (para não travar a fila).
//
// Regras de cópia (importante):
//  - A matéria original é lida só para tirar os fatos. O texto publicado é escrito do zero.
//  - O texto precisa ser original: nenhuma frase copiada, sem citações longas.
//  - Conferência automática: se o texto repetir 7 palavras seguidas do resumo da fonte, ele é recusado.
//  - A fonte aparece no fim da página, em letra pequena, com link para o original.
//
// Formato de novas.json: { "<slug>": { "title": "...", "intro": "...", "body": ["parágrafo", {"h": "subtítulo"}, "parágrafo"] } }
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { loadTrends } from "./trends.mjs";

const POR_RODADA = +(process.env.NEWS_PER_RUN || 3);
const file = new URL("./content/noticias.json", import.meta.url);
const cacheFile = new URL("./content/cache-tendencias.json", import.meta.url);
// Notícias puladas ficam guardadas dentro de content/cache-tendencias.json (chave "puladas"),
// arquivo que a tarefa de 3 em 3h já salva no repositório: assim uma pulada nunca volta para a fila.
const lerCache = () => (existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : {});
const puladas = lerCache().puladas || {};
const salvarPuladas = () => { const c = lerCache(); c.puladas = Object.fromEntries(Object.entries(puladas).sort((a, b) => String(b[1].em).localeCompare(String(a[1].em))).slice(0, 1000)); writeFileSync(cacheFile, JSON.stringify(c, null, 1)); };
// Listas de ofertas de loja (ex.: "ofertas da Amazon") não viram matéria: são puladas sozinhas
const listaOfertas = /(amazon|shopee|magalu|aliexpress|mercado livre)[^.]{0,80}(ofertas?|promo\w*|descontos?|cupo\w+|black friday|liquida\w*|pre[cç]o baixo|baratos?)|(ofertas?|promo\w*|descontos?|cupo\w+|liquida\w*|pre[cç]o baixo|baratos?)[^.]{0,80}(amazon|shopee|magalu|aliexpress)/i;
const selecaoLoja = /sele[cç][aã]o de [^.]{0,80}em (promo|oferta)|dispon[ií]ve(l|is) agora na|(reunimos|separamos|selecionamos) [^.]{0,40}(op[cç][oõ]es|modelos|produtos)[^.]{0,120}(promo|oferta|dispon[ií]ve)/i;

const nslug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/, "");
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean);
const grams = (words, n = 7) => new Set(words.map((_, i) => words.slice(i, i + n).join(" ")).filter((g) => g.split(" ").length === n));
const temas = /celular|smartphone|galaxy|iphone|xiaomi|motorola|fone|caixa de som|smart|alexa|echo|tv|streaming|notebook|tablet|ps5|playstation|xbox|switch|game|jogo|gta|console|controle|oferta|promo|desconto|cupom|lan[cç]a|mouse|teclado|rel[oó]gio|watch|aspirador|air ?fryer|cozinha|casa|fitness|treino|whatsapp|app|intelig[eê]ncia artificial|gemini|chatgpt/i;

const sensivel = /morre|morte|morto|assassin|estupro|tragédia|tragedia|acidente|suic[ií]d|crime|pol[ií]cia|preso|guerra/i;
// Lê o texto da matéria só para tirar os FATOS (o texto publicado é sempre nosso).
async function materia(url) {
  try {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 20000);
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: ctrl.signal }); clearTimeout(t);
    if (!r.ok) return "";
    let h = await r.text();
    h = h.replace(/<(script|style|nav|footer|header|aside|figure)[^>]*>[\s\S]*?<\/\1>/gi, "");
    const ps = [...h.matchAll(/<(?:p|h2|h3|li)[^>]*>([\s\S]*?)<\/(?:p|h2|h3|li)>/gi)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#8217;|&#8216;/g, "'").replace(/\s+/g, " ").trim()).filter((p) => p.length > 60 && !/publicidade|whatsapp|newsletter|cookies|afiliad|comiss[aã]o|prefira o/i.test(p));
    return ps.join("\n").slice(0, 9000);
  } catch { return ""; }
}
const nossas = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
const [cmd, arg] = process.argv.slice(2);

if (cmd === "fila") {
  let trends = await loadTrends();
  if (!trends.news.length && existsSync(cacheFile)) trends = JSON.parse(readFileSync(cacheFile, "utf8"));
  else writeFileSync(cacheFile, JSON.stringify({ ...trends, puladas }, null, 1));
  const cands = trends.news
    .filter((n) => n.desc && n.desc.length > 80 && temas.test(n.title + " " + n.desc) && !sensivel.test(n.title + " " + n.desc))
    .map((n) => ({ slug: nslug(n.title), title: n.title, desc: n.desc, source: n.source, url: n.url }))
    .filter((n) => !nossas[n.slug] && !puladas[n.slug]);
  const fila = [];
  for (const n of cands) {
    if (fila.length >= POR_RODADA) break;
    if (listaOfertas.test(n.title + " " + n.desc) || selecaoLoja.test(n.title + " " + n.desc)) { puladas[n.slug] = { motivo: "lista de ofertas", em: new Date().toISOString() }; continue; }
    const texto = await materia(n.url);
    if (texto.split(/\s+/).length < 150) continue; // sem a matéria completa não dá para escrever direito
    fila.push({ ...n, materia: texto });
  }
  salvarPuladas();
  writeFileSync(new URL("./content/.fila-fontes.json", import.meta.url), JSON.stringify(Object.fromEntries(fila.map((n) => [n.slug, n.materia]))));
  console.log(JSON.stringify(fila, null, 1));
} else if (cmd === "salvar" && arg) {
  const cache = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : { news: [] };
  const bySlug = Object.fromEntries(cache.news.map((n) => [nslug(n.title), n]));
  const novas = JSON.parse(readFileSync(arg, "utf8"));
  const fontesFila = existsSync(new URL("./content/.fila-fontes.json", import.meta.url)) ? JSON.parse(readFileSync(new URL("./content/.fila-fontes.json", import.meta.url), "utf8")) : {};
  let ok = 0;
  for (const [slug, o] of Object.entries(novas)) {
    const n = bySlug[slug];
    if (!n) { console.warn("Recusada (notícia não encontrada):", slug); continue; }
    if (!o.title || !o.intro || !Array.isArray(o.body)) { console.warn("Recusada (faltam campos):", slug); continue; }
    const texto = [o.intro, ...o.body.map((x) => (typeof x === "string" ? x : x.h))].join(" ");
    const fontes = existsSync(new URL("./content/.fila-fontes.json", import.meta.url)) ? JSON.parse(readFileSync(new URL("./content/.fila-fontes.json", import.meta.url), "utf8")) : {};
    const fonte = grams(norm((n.desc || "") + " " + (fontes[slug] || "")));
    const iguais = [...grams(norm(texto))].filter((g) => fonte.has(g));
    if (iguais.length) { console.warn("Recusada (parecida demais com a fonte):", slug, iguais[0]); continue; }
    const palavras = norm(texto).length;
    if (palavras < 280) { console.warn("Recusada (curta demais):", slug, palavras); continue; }
    nossas[slug] = { title: String(o.title).slice(0, 140), intro: o.intro, body: o.body, source: n.source, url: n.url, date: n.date, written: new Date().toISOString() };
    ok++;
  }
  for (const slug of Object.keys(fontesFila)) if (!nossas[slug] && !puladas[slug]) puladas[slug] = { motivo: "não escrita na rodada", em: new Date().toISOString() };
  salvarPuladas();
  const keep = Object.entries(nossas).sort((a, b) => String(b[1].date).localeCompare(String(a[1].date))).slice(0, 400);
  writeFileSync(file, JSON.stringify(Object.fromEntries(keep), null, 1));
  console.log(`Guardadas: ${ok}. Total: ${keep.length}.`);
} else if (cmd === "pular" && arg) {
  for (const slug of process.argv.slice(3)) puladas[slug] = { motivo: "pulada na rodada", em: new Date().toISOString() };
  salvarPuladas();
  console.log("Puladas:", process.argv.slice(3).length);
} else {
  console.log("Uso: node reescrever.mjs fila | node reescrever.mjs salvar novas.json | node reescrever.mjs pular <slug>...");
}
