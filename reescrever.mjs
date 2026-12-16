// Reescreve as notícias do momento com o nosso jeito de falar, de graça, usando o
// GitHub Models (IA gratuita do GitHub, liberada para o GITHUB_TOKEN do workflow).
//
// Regras de cópia (importante):
//  - A IA só recebe o título e o resumo curto que o próprio site publica no RSS.
//  - O texto precisa ser original: nenhuma frase copiada, sem citações longas.
//  - Conferimos sozinhos: se o texto repetir 7 palavras seguidas do resumo da fonte,
//    ele é descartado e a notícia fica fora do Google (noindex) até a próxima rodada.
//  - A fonte aparece no fim da página, em letra pequena, com link para o original.
//
// Uso: GITHUB_TOKEN=... node reescrever.mjs   (sem token, não faz nada)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { loadTrends } from "./trends.mjs";

const TOKEN = process.env.GITHUB_TOKEN;
const MODEL = process.env.NEWS_MODEL || "openai/gpt-4.1-mini";
const POR_RODADA = +(process.env.NEWS_PER_RUN || 3);
const file = new URL("./content/noticias.json", import.meta.url);
const cacheFile = new URL("./content/cache-tendencias.json", import.meta.url);

const nslug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/, "");
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean);
const grams = (words, n = 7) => new Set(words.map((_, i) => words.slice(i, i + n).join(" ")).filter((g) => g.split(" ").length === n));

// Assuntos que combinam com o blog (o resto fica só na lista "Em alta")
const temas = /celular|smartphone|galaxy|iphone|xiaomi|motorola|fone|caixa de som|smart|alexa|echo|tv|streaming|notebook|tablet|ps5|playstation|xbox|switch|game|jogo|gta|console|controle|oferta|promo|desconto|cupom|lan[cç]a|mouse|teclado|rel[oó]gio|watch|aspirador|air ?fryer|cozinha|casa|fitness|treino|whatsapp|app|ia |intelig[eê]ncia artificial|gemini|chatgpt/i;

if (!TOKEN) {
  console.log("Sem GITHUB_TOKEN: nada a reescrever.");
  process.exit(0);
}

const nossas = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
let trends = await loadTrends();
if (!trends.news.length && existsSync(cacheFile)) trends = JSON.parse(readFileSync(cacheFile, "utf8"));
writeFileSync(cacheFile, JSON.stringify(trends, null, 1));

const fila = trends.news
  .filter((n) => n.desc && n.desc.length > 80 && temas.test(n.title + " " + n.desc))
  .map((n) => ({ ...n, slug: nslug(n.title) }))
  .filter((n) => !nossas[n.slug])
  .slice(0, POR_RODADA);

async function escrever(n) {
  const prompt = `Você escreve para o blog brasileiro Achados Virais (achados de tecnologia, casa, games e fitness).
Escreva uma nota ORIGINAL sobre a notícia abaixo, em português do Brasil, com tom leve e direto, como quem conversa com um amigo.

Regras obrigatórias:
- Use só os fatos que estão no título e no resumo. Não invente números, preços, datas ou nomes.
- Não copie frases da fonte. Reescreva tudo com palavras suas. Nada de citações.
- Entre 150 e 260 palavras no total.
- Termine com um parágrafo curto dizendo o que isso muda para quem compra ou usa tecnologia.
- Sem emojis, sem hashtags, sem mencionar o nome do site de origem no texto.

Responda só com JSON neste formato:
{"title":"título novo, curto e chamativo, diferente do original","intro":"primeiro parágrafo","body":["parágrafo", {"h":"subtítulo opcional"}, "parágrafo"]}

Notícia:
Título: ${n.title}
Resumo: ${n.desc}`;
  const r = await fetch("https://models.github.ai/inference/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json", Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    body: JSON.stringify({ model: MODEL, temperature: 0.7, response_format: { type: "json_object" }, messages: [{ role: "user", content: prompt }] }),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  const raw = await r.text();
  let j;
  try { j = JSON.parse(raw); } catch { throw new Error(`resposta não é JSON (${r.status}): ${raw.slice(0, 160)}`); }
  const content = j.choices?.[0]?.message?.content || "";
  const m = content.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("sem JSON no texto: " + content.slice(0, 120));
  const out = JSON.parse(m[0]);
  if (!out.title || !out.intro || !Array.isArray(out.body)) throw new Error("resposta incompleta");
  // Conferência anticópia: nenhuma sequência de 7 palavras igual ao resumo da fonte.
  const fonte = grams(norm(n.desc));
  const texto = [out.intro, ...out.body.map((x) => (typeof x === "string" ? x : x.h))].join(" ");
  const iguais = [...grams(norm(texto))].filter((g) => fonte.has(g));
  if (iguais.length) throw new Error("texto parecido demais com a fonte, descartado");
  return { title: String(out.title).slice(0, 140), intro: out.intro, body: out.body, source: n.source, url: n.url, date: n.date, written: new Date().toISOString() };
}

let feitas = 0;
for (const n of fila) {
  try {
    nossas[n.slug] = await escrever(n);
    feitas++;
    console.log("Reescrita:", n.title);
  } catch (e) {
    console.warn("Pulei:", n.title, "-", e.message);
    if (/HTTP 429/.test(e.message)) break; // limite grátis do dia: tenta de novo na próxima rodada
  }
}

// Guarda só as 400 mais recentes
const keep = Object.entries(nossas).sort((a, b) => String(b[1].date).localeCompare(String(a[1].date))).slice(0, 400);
writeFileSync(file, JSON.stringify(Object.fromEntries(keep), null, 1));
console.log(`Notícias reescritas nesta rodada: ${feitas}. Total guardado: ${keep.length}.`);
