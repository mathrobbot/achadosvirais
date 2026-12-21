// Gera o site estático em ./dist a partir de ./content.
// Uso: node build.mjs            (versão final para o domínio)
//      PREVIEW=1 node build.mjs  (links terminam em index.html, para prévia sem servidor)
import { mkdirSync, writeFileSync, readFileSync, rmSync, cpSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { site, categories } from "./content/site.mjs";
import { posts } from "./content/posts.mjs";
import { loadTrends } from "./trends.mjs";

const root = dirname(fileURLToPath(import.meta.url));
// Dados reais dos anúncios do Mercado Livre (link de afiliado, foto, ficha), por nome do produto
const mlFile = join(dirname(fileURLToPath(import.meta.url)), "content/ml-produtos.json");
const ml = existsSync(mlFile) ? JSON.parse(readFileSync(mlFile, "utf8")) : {};
for (const post of posts) for (const p of post.products) {
  const m = ml[p.name];
  if (!m) continue;
  if (m.link) p.link = m.link;
  if (m.image) { p.image = m.image; p.pack = true; }
  if (m.specs?.length) p.specs = m.specs;
  if (m.name) p.name = m.name;
  for (const k of ["preco", "preco_antigo", "preco_data"]) if (m[k] != null) p[k] = m[k];
}
// Preços coletados no ML ficam em content/precos.json, por link meli.la: {"https://meli.la/x": {"preco": 99.9, "preco_antigo": 129.9, "data": "2026-12-19T11:00:00Z"}}.
// Trava contra propaganda enganosa: preço com mais de PRECO_MAX_HORAS some sozinho do site (o build roda a cada 3h).
const PRECO_MAX_HORAS = 48;
const precos = (() => { try { return JSON.parse(readFileSync(join(root, "content/precos.json"), "utf8")); } catch { return {}; } })();
const BUILD_NOW = Date.now();
function precoDe(p) {
  const r = p.link && precos[p.link];
  if (!r || !r.data) return null;
  const age = (BUILD_NOW - Date.parse(r.data)) / 36e5;
  if (!(age >= -1 && age <= PRECO_MAX_HORAS)) return null;
  return r;
}
// Fora de estoque no ML (coleta recente): sai das vitrines e não mostra preço
const indisponivel = (link) => precoDe({ link })?.disponivel === false;
const hasImg = (src) => !!src && (/^https?:/.test(src) || existsSync(join(dirname(fileURLToPath(import.meta.url)), src)));
for (const post of posts) {
  if (!hasImg(post.image)) delete post.image;
  for (const p of post.products) if (!hasImg(p.image)) delete p.image;
}
const out = join(root, "dist");
const PREVIEW = !!process.env.PREVIEW;
// Visual 3D (item 7)
const V3D = process.env.VISUAL3D !== "0"; // aprovado pelo Math em 19/12; VISUAL3D=0 desliga

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, "assets"), join(out, "assets"), { recursive: true });
// CSS mais leve no site publicado: tira comentários e espaços (o arquivo original continua legível em assets/)
{
  const css = (readFileSync(join(root, "assets/style.css"), "utf8") + (V3D ? readFileSync(join(root, "assets/v3d.css"), "utf8") : ""))
    .replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{};:,>])\s*/g, "$1").replace(/;}/g, "}").trim();
  writeFileSync(join(out, "assets/style.css"), css);
}

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Tendências e notícias (busca ao vivo; se falhar, usa a última cópia salva)
const cacheFile = join(root, "content", "cache-tendencias.json");
let trends = process.env.SEM_TENDENCIAS ? { searches: [], news: [] } : await loadTrends();
if (!trends.searches.length && !trends.news.length && existsSync(cacheFile)) {
  trends = JSON.parse((await import("node:fs")).readFileSync(cacheFile, "utf8"));
  console.log("Usando cópia salva das tendências");
} else if (trends.searches.length || trends.news.length) {
  // mantém a lista de notícias puladas (usada pelo reescrever.mjs)
  const puladas = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")).puladas : undefined;
  writeFileSync(cacheFile, JSON.stringify(puladas ? { ...trends, puladas } : trends, null, 1));
}
if (process.env.PREVIEW) { trends.news = trends.news.slice(0, 24); trends.searches = trends.searches.slice(0, 4); } // prévia mais leve
const brTime = (iso) => new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const ago = (iso) => {
  const m = Math.max(1, Math.round((Date.parse(trends.updated || iso) - Date.parse(iso)) / 60000));
  return m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} d`;
};
// Cada notícia abre numa página nossa: /noticias/<slug>/
const nslug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/, "");
const newsPages = new Map();
for (const n of trends.news) { n.slug = nslug(n.title); newsPages.set(n.slug, n); }
for (const s of trends.searches) for (const n of s.news) { n.slug = nslug(n.title); n.term = s.term; if (!newsPages.has(n.slug)) newsPages.set(n.slug, n); }
// Texto nosso (feito por reescrever.mjs) em content/noticias.json
const noticiasFile = join(root, "content/noticias.json");
const nossas = existsSync(noticiasFile) ? JSON.parse(readFileSync(noticiasFile, "utf8")) : {};
for (const [slug, o] of Object.entries(nossas)) if (!newsPages.has(slug)) newsPages.set(slug, { title: o.title, url: o.url, source: o.source, date: o.date, slug });
const ntitle = (n) => nossas[n.slug]?.title || n.title;
// Só aparecem no site as notícias completas escritas por nós (nada de texto cortado do RSS).
trends.news = Object.entries(nossas).map(([slug, o]) => ({ ...(newsPages.get(slug) || {}), title: o.title, url: o.url, source: o.source, date: o.date || newsPages.get(slug)?.date, slug, deal: /oferta|promo|desconto|cupom|pre[cç]o|black friday/i.test(o.title) }))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));
newsPages.clear(); for (const n of trends.news) newsPages.set(n.slug, n);
const newsHref = (from, n) => href(from, "noticias/" + n.slug);
function newsItem(n, from = "") {
  return `<li><a href="${newsHref(from, n)}"><span class="n-src">${esc(n.source)} · ${ago(n.date)}</span>${esc(ntitle(n))}</a></li>`;
}
function searchChip(s, i, from = "") {
  const top = s.news[0];
  return `<li class="s-chip"><em>${i + 1}</em><div><b>${esc(s.term)}</b>${s.traffic ? `<small>${esc(s.traffic)} buscas</small>` : ""}${top && nossas[top.slug] ? `<a href="${newsHref(from, top)}">${esc(ntitle(top))}</a>` : ""}</div></li>`;
}

const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
// ---------- Mais vendidos (vitrine com todos os produtos) ----------
const catNames = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
const catAlias = { cozinha: "casa", "casa-e-dia-a-dia": "casa", diaadia: "dia-a-dia", "dia a dia": "dia-a-dia", eletronicos: "tecnologia", celulares: "tecnologia", esportes: "fitness", suplementos: "fitness", saude: "beleza", "cuidados-pessoais": "dia-a-dia", ferramenta: "ferramentas", pet: "pets", animais: "pets", roupas: "moda", calcados: "moda" };
const vitrineFile = join(root, "content/vitrine.json");
const vitrine = (() => {
  const seen = new Set(); const out = [];
  for (const post of sorted) for (const p of post.products) {
    if (!p.link || !p.image || seen.has(p.link)) continue; seen.add(p.link);
    out.push({ name: p.name, cat: post.category, link: p.link, image: p.image, pack: p.pack, specs: p.specs || [], post });
  }
  const extra = existsSync(vitrineFile) ? JSON.parse(readFileSync(vitrineFile, "utf8")) : [];
  for (const v of extra) { if (!v.link || !v.image || seen.has(v.link)) continue; seen.add(v.link); const cat = String(v.cat || "").toLowerCase(); out.push({ ...v, cat: catAlias[cat] || cat, pack: true, specs: v.specs || [] }); }
  return out.filter((v) => !indisponivel(v.link));
})();
// Categorias só aparecem no menu quando já têm pelo menos 4 produtos (nada de página vazia)
const catCount = (slug) => vitrine.filter((v) => v.cat === slug).length + posts.filter((p) => p.category === slug).flatMap((p) => p.products).filter((x) => !x.link || !vitrine.some((v) => v.link === x.link)).length;
const shownCats = categories.filter((c) => catCount(c.slug) >= 4);

// ---------- Vídeos virais (das redes do próprio Achados Virais) ----------
// content/videos.json: [{ "url": "link público do post (TikTok, Instagram Reels ou YouTube Shorts)", "produto": "nome do produto igual ao do site", "titulo": "frase curta (opcional)" }]
// Com VIDEOS_EXEMPLO=1 o build usa content/videos-exemplo.json (só para a prévia).
const videosFile = join(root, process.env.VIDEOS_EXEMPLO ? "content/videos-exemplo.json" : "content/videos.json");
function videoEmbed(url) {
  const u = String(url || "");
  let m;
  if ((m = u.match(/(?:youtube\.com\/(?:shorts\/|watch\?(?:.*&)?v=|embed\/)|youtu\.be\/)([\w-]{11})/))) return { kind: "youtube", id: m[1], src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&playsinline=1&rel=0`, poster: `https://i.ytimg.com/vi/${m[1]}/oar2.jpg`, poster2: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
  if ((m = u.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/))) return { kind: "tiktok", id: m[1], src: `https://www.tiktok.com/embed/v2/${m[1]}` };
  if ((m = u.match(/instagram\.com\/(?:reel|reels|p)\/([\w-]+)/))) return { kind: "instagram", id: m[1], src: `https://www.instagram.com/reel/${m[1]}/embed` };
  return null;
}
const findProduct = (name) => {
  const n = String(name || "").toLowerCase().trim();
  if (!n) return null;
  return vitrine.find((v) => v.name.toLowerCase() === n) || vitrine.find((v) => v.name.toLowerCase().includes(n) || n.includes(v.name.toLowerCase())) || null;
};
const videos = (existsSync(videosFile) ? JSON.parse(readFileSync(videosFile, "utf8")) : [])
  .map((v) => ({ ...v, embed: videoEmbed(v.url), prod: v.link ? { name: v.produto || "", link: v.link, image: v.image || "" } : findProduct(v.produto) }))
  .filter((v) => v.embed && v.prod && v.prod.link);
const redeNome = { youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram" };
function videoCard(from, v) {
  const p = v.prod;
  const local = `assets/img/videos/${v.embed.id}.jpg`;
  if (existsSync(join(root, local))) return videoCardWith(from, v, `<img class="vid-poster" src="${href(from, local)}" alt="" loading="lazy">`);
  const poster = v.embed.poster ? `<img class="vid-poster" src="${v.embed.poster}" onerror="this.onerror=null;this.src='${v.embed.poster2}'" alt="" loading="lazy">` : (p.image ? `<img class="vid-poster vid-poster-prod" src="${href(from, p.image)}" alt="" loading="lazy">` : "");
  return videoCardWith(from, v, poster);
}
function videoCardWith(from, v, poster) {
  const p = v.prod;
  return `<article class="vid-card">
  <button class="vid-frame" type="button" data-src="${esc(v.embed.src)}" aria-label="Ver vídeo: ${esc(v.titulo || p.name)}">${poster}<span class="vid-shade"></span><span class="vid-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span><span class="vid-cap"><small>${esc(v.perfil ?? "@achadosvirais")} · ${redeNome[v.embed.kind]}</small><b>${esc(v.titulo || p.name)}</b></span></button>
  <a class="vid-prod" href="${esc(buyUrl(p))}" target="_blank" rel="sponsored nofollow noopener">${p.image ? `<img src="${href(from, p.image)}" alt="" loading="lazy">` : ""}<span><b>${esc(p.name)}</b><small><i class="ml-ic" aria-hidden="true"></i>Compre aqui</small></span></a>
</article>`;
}
const videoScript = `<script>document.querySelectorAll('.vid-frame').forEach(b=>b.addEventListener('click',()=>{const f=document.createElement('iframe');f.src=b.dataset.src;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title=b.getAttribute('aria-label');f.className='vid-iframe';b.replaceWith(f)},{once:true}))</script>`;
function vitrineCard(from, v) {
  const img = `<img class="product-img pack" src="${href(from, v.image)}" alt="${esc(v.name)}" loading="lazy" width="600" height="600">`;
  const pic = v.post ? `<a href="${productAnchor(from, v.post, v)}">${img}</a>` : `<a href="${esc(v.link)}" target="_blank" rel="sponsored nofollow noopener">${img}</a>`;
  return `<div class="strip-item" data-cat="${esc(v.cat)}">${pic}<small class="v-cat">${esc(catNames[v.cat] || v.cat)}</small><b>${esc(v.name)}</b>${v.specs.length ? `<ul class="v-specs">${v.specs.slice(0, 2).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${priceTag(v)}${productButton(v, "btn-sm")}</div>`;
}

const fmtDate = (d) =>
  new Date(d + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

// Link relativo a partir de uma página em "from" (ex.: "", "casa", "post-x")
function href(from, to) {
  if (/^https?:/.test(to)) return to;
  const depth = from ? from.split("/").length : 0;
  const up = depth ? "../".repeat(depth) : "./";
  if (to.startsWith("assets/")) return up + to;
  const target = to ? to + "/" : "";
  return up + target + (PREVIEW ? "index.html" : "");
}

// Link de compra: o link de afiliado do produto ou, enquanto ele não existe, a busca do produto no Mercado Livre.
function buyUrl(p) {
  if (p.link) return p.link;
  const q = p.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\(.*?\)/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `https://lista.mercadolivre.com.br/${q}`;
}
function productButton(p, extraClass = "") {
  return `<a class="btn ${extraClass}" href="${esc(buyUrl(p))}" target="_blank" rel="sponsored nofollow noopener"><i class="ml-ic" aria-hidden="true"></i>Compre aqui<svg class="arw" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5l7 7-7 7-1.4-1.4 4.6-4.6H4v-2h12.2l-4.6-4.6z"/></svg></a>`;
}
// Preço: só aparece quando o dado existe (campos preco, preco_antigo, preco_data no produto). Nunca inventar.
const brl = (n) => "R$ " + Number(n).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function priceTag(p) {
  const r = precoDe(p);
  if (!r) return "";
  if (r.disponivel === false) return `<div class="price"><small>Indisponível no Mercado Livre agora</small></div>`;
  if (!Number(r.preco)) return "";
  p = { preco: r.preco, preco_antigo: r.preco_antigo, preco_data: new Date(r.data).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }) };
  const now = Number(p.preco);
  if (!now) return "";
  const old = Number(p.preco_antigo);
  const off = old > now ? Math.round((1 - now / old) * 100) : 0;
  const d = p.preco_data ? `${String(p.preco_data).slice(8, 10)}/${String(p.preco_data).slice(5, 7)}` : "";
  return `<div class="price"><b>${brl(now)}</b>${off ? `<s>${brl(old)}</s><em class="off"><span data-count="${off}">${off}</span>% OFF</em>` : ""}${d ? `<small>preço no Mercado Livre em ${d}, pode mudar</small>` : ""}</div>`;
}
// Aviso curto de afiliado, uma vez por seção com botões de compra
const affNote = (from) => `<p class="aff-note">Links de afiliado: podemos ganhar comissão, sem custo extra pra você. <a href="${href(from, "aviso-de-afiliados")}">Saiba mais</a></p>`;
// Endereço de um produto dentro do post dele
function productAnchor(from, post, p) {
  return href(from, post.slug) + "#p" + (post.products.findIndex((x) => x.name === p.name) + 1);
}

// Foto de capa. "image" é um caminho dentro do site, ex.: "assets/img/cozinha.jpg".
// Sem foto, mostra um bloco neutro com o nome da categoria.
function cover(from, post, size = "", avoid = null) {
  const cat = catBySlug[post.category];
  if (post.image) return `<div class="cover ${size}"><img src="${href(from, post.image)}" alt="${esc(post.imageAlt || post.title)}" loading="lazy" width="1200" height="800"></div>`;
  const withImg = post.products.filter((x) => x.image);
  const fresh = avoid ? withImg.filter((x) => !avoid.has(x.link || "n:" + x.name.toLowerCase())) : withImg;
  const pics = (fresh.length ? fresh : withImg).slice(0, 3);
  if (pics.length) return `<div class="cover ${size} cover-prods n${pics.length}">${pics.map((x) => `<img src="${href(from, x.image)}" alt="${esc(x.name)}" loading="lazy" width="400" height="600">`).join("")}</div>`;
  return `<div class="cover ${size} ctile ptile-${post.category}" aria-hidden="true"><small>${esc(cat?.name || "")}</small><b class="ctile-logo">achados<span>virais</span></b></div>`;
}

function productImage(from, p, post) {
  if (p.image) return `<img class="product-img${p.pack ? " pack" : ""}" src="${href(from, p.image)}" alt="${esc(p.name)}" loading="lazy" width="600" height="600">`;
  return `<div class="product-img ptile ptile-${post.category}" aria-hidden="true"><b>${esc(p.name.replace(/\s*\(.*?\)/g, "").split(/\s+/).slice(0, 4).join(" "))}</b><small>${esc(catBySlug[post.category]?.name || "")}</small></div>`;
}

function card(from, post, avoid = null) {
  const cat = catBySlug[post.category];
  return `<article class="card">
  <a href="${href(from, post.slug)}" class="card-link">
    ${cover(from, post, "", avoid)}
    <div class="card-body">
      <span class="tag">${esc(cat.name)}</span>
      <h3>${esc(post.title)}</h3>
    </div>
  </a>
</article>`;
}

// ---------- Alerta semanal (formulário + pop-up) ----------
const bell = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.8V3a1.5 1.5 0 0 0-3 0v1.2A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2z"/></svg>';
function signupForm(id, from = "") {
  return `<form class="signup" data-signup id="${id}">
  <div class="field"><label for="${id}-nome">Nome</label><input id="${id}-nome" name="nome" autocomplete="given-name" required></div>
  <div class="field"><label for="${id}-email">E-mail</label><input id="${id}-email" name="email" type="email" autocomplete="email" required></div>
  <div class="field"><label for="${id}-whats">WhatsApp <small>(opcional)</small></label><input id="${id}-whats" name="whatsapp" type="tel" autocomplete="tel" placeholder="(11) 99999-9999"></div>
  <fieldset class="chips"><legend>Quero receber</legend>
    ${shownCats.map((c) => `<label><input type="checkbox" name="interesses" value="${c.slug}" checked><span>${esc(c.name)}</span></label>`).join("")}
  </fieldset>
  <label class="consent"><input type="checkbox" name="consentimento" required> <span>Aceito receber os achadinhos por e-mail ou WhatsApp. Posso cancelar quando quiser. <a href="${href(from, "privacidade")}">Política de privacidade</a></span></label>
  <button class="btn btn-block" type="submit">Quero receber</button>
  <p class="signup-msg" role="status" hidden></p>
</form>`;
}
function popup(from) {
  return `<div class="pop" id="pop" hidden>
  <div class="pop-card" role="dialog" aria-modal="true" aria-labelledby="pop-title">
    <button class="pop-x" type="button" aria-label="Fechar" data-close>×</button>
    <div class="pop-head"><img class="pop-av" src="${href(from, "assets/img/vivi-rosto.jpg")}" alt="" width="48" height="48"><div><h2 id="pop-title">Os achadinhos da semana, direto pra você</h2><p>Toda semana, os produtos que mais viralizaram. Sem spam.</p></div></div>
    ${signupForm("pop-form", from)}
  </div>
</div>
<button class="bell-fab" type="button" data-open aria-label="Criar alerta de achadinhos">${bell}<span>Criar alerta</span></button>`;
}
const signupScript = `<script>{
const ENDPOINT=${JSON.stringify(site.signupEndpoint || "")};
const pop=document.getElementById('pop');
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
function open(){if(!pop)return;pop.hidden=false;requestAnimationFrame(()=>pop.classList.add('on'));const f=pop.querySelector('input');f&&f.focus()}
function close(){if(!pop)return;pop.classList.remove('on');setTimeout(()=>pop.hidden=true,250);store.set('av-pop','fechado')}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',open));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',close));
if(pop){pop.addEventListener('click',e=>{if(e.target===pop)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden)close()});
if(!store.get('av-pop')){let shown=false;const show=()=>{if(!shown){shown=true;open()}};setTimeout(show,12000);addEventListener('scroll',()=>{if(scrollY>document.body.scrollHeight*.45)show()},{passive:true})}}
document.querySelectorAll('[data-signup]').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();
const msg=f.querySelector('.signup-msg'),btn=f.querySelector('button[type=submit]');const data=new FormData(f);
data.set('interesses',data.getAll('interesses').join(','));data.set('origem',location.pathname);
btn.disabled=true;msg.hidden=false;msg.className='signup-msg';
if(!ENDPOINT){msg.textContent='Prévia: o cadastro ainda não está ligado a um serviço de e-mail, então nada foi enviado.';btn.disabled=false;return}
let url=ENDPOINT,body=data;
if(/sibforms\.com/.test(ENDPOINT)){body=new FormData();body.set('EMAIL',data.get('email')||'');body.set('FIRSTNAME',data.get('nome')||'');body.set('OPT_IN','1');body.set('email_address_check','');body.set('locale','pt');url+=(url.includes('?')?'&':'?')+'isAjax=1'}
try{const r=await fetch(url,{method:'POST',body,headers:{Accept:'application/json'}});if(!r.ok)throw 0;const j=await r.json().catch(()=>({}));if(j&&j.success===false)throw 0;
f.reset();msg.textContent='Pronto! Você vai receber os próximos achadinhos.';msg.classList.add('ok');store.set('av-pop','cadastrado');setTimeout(close,2500)}
catch(err){msg.textContent='Não deu certo agora. Tente de novo em instantes.';msg.classList.add('err')}
btn.disabled=false}));
}</script>`;

function searchIndex(from) {
  return [
    ...sorted.map((p) => ({ t: p.title, c: catBySlug[p.category].name, u: href(from, p.slug), i: p.image ? href(from, p.image) : "" })),
    ...sorted.flatMap((p) => p.products.map((x) => ({ t: x.name, c: catBySlug[p.category].name, u: productAnchor(from, p, x), i: x.image ? href(from, x.image) : "" }))),
  ];
}
const redes = [["Instagram", site.instagram], ["TikTok", site.tiktok], ["YouTube", site.youtube], ["Pinterest", site.pinterest]].filter(([, u]) => u);
const wppBox = site.whatsappCanal ? `<p class="wpp-box"><a href="${esc(site.whatsappCanal)}" target="_blank" rel="noopener">Entre no canal de ofertas do WhatsApp</a> e receba os achados do dia com o preço.</p>` : "";
function layout({ from, path, title, description, body, type = "website", jsonld, noindex = false, image }) {
  const ogImg = site.domain + "/" + (image && !/^https?:/.test(image) ? image : "assets/og.jpg");
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name} | ${site.tagline}`;
  const canonical = site.domain + "/" + (path ? path + "/" : "");
  const link = ([p, label]) => `<a href="${href(from, p)}"${p === from ? ' aria-current="page"' : ""}>${esc(label)}</a>`;
  const isCat = categories.some((c) => c.slug === from);
  const nav = link(["", "Início"])
    + `<div class="nav-drop"><button type="button" class="nav-drop-btn${isCat ? " on" : ""}" aria-haspopup="true">Categorias<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg></button><div class="nav-menu">${shownCats.map((c) => link([c.slug, c.name])).join("")}</div></div>`
    + [["mais-vendidos", "Mais vendidos"], ...(videos.length ? [["videos", "Vídeos"]] : []), ["achadinhos", "Achadinhos"], ["em-alta", "Em alta"]].map(link).join("");
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>/* foto que falhar: tenta de novo (servidor oscilou) e depois a versão .jpg/.png original */addEventListener('error',function(e){var t=e.target;if(!t||t.tagName!=='IMG')return;var n=+(t.dataset.fb||0),s=(t.dataset.src0=t.dataset.src0||t.getAttribute('src')||'');t.dataset.fb=n+1;if(n===0)setTimeout(function(){t.src=s+(s.indexOf('?')<0?'?':'&')+'r=1'},900);else if(n===1&&/\.webp$/.test(s))t.src=s.replace(/\.webp$/,'.jpg');else if(n===2&&/\.webp$/.test(s))t.src=s.replace(/\.webp$/,'.png')},true)</script>
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || site.description)}">
<link rel="canonical" href="${canonical}">${noindex ? '\n<meta name="robots" content="noindex,follow">' : ""}
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title || site.name)}">
<meta property="og:description" content="${esc(description || site.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="pt_BR">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:alt" content="${esc(title || site.name)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${href(from, "assets/favicon.png")}" type="image/png"><link rel="apple-touch-icon" href="${href(from, "assets/apple-touch-icon.png")}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Inter:wght@400;500;600&display=swap" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Inter:wght@400;500;600&display=swap"></noscript>
<link rel="stylesheet" href="${href(from, "assets/style.css")}">${V3D ? `
<script>addEventListener('load',function(){setTimeout(function(){var s=document.createElement('script');s.src='${href(from, "assets/v3d.js")}';document.body.appendChild(s)},700)})</script>` : ""}
${site.goatcounter ? `<script data-goatcounter="https://${site.goatcounter}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
<script>document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[rel~=sponsored]');if(!a||!window.goatcounter||!goatcounter.count)return;var n=(a.querySelector('b')||a.closest('[data-produto]')||a).textContent.trim().slice(0,80);goatcounter.count({path:'clique/'+a.href.replace(/^https?:\/\//,'').slice(0,120),title:'Compre aqui: '+n,event:true})})</script>` : ""}
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ""}
</head>
<body${V3D ? ' class="v3d"' : ""}>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="logo" href="${href(from, "")}"><img class="logo-av" src="${href(from, "assets/img/vivi-busto.webp")}" alt="Vivi" width="100" height="82"><em class="logo-word">achados<span>virais</span></em></a>
    <nav class="nav">${nav}</nav>
    <div class="head-actions">
      <button class="icon-btn" type="button" aria-label="Buscar" data-search-open><svg viewBox="0 0 24 24"><path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.8 4.8-1.4 1.4-4.8-4.8A7.5 7.5 0 1 1 10.5 3zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z"/></svg></button>
      <a class="alert-pill${from === "alertas" ? " on" : ""}" href="${href(from, "alertas")}">${bell}<span>Alertas</span></a>
      <button class="menu-btn" aria-label="Abrir menu" aria-expanded="false" onclick="this.setAttribute('aria-expanded', document.body.classList.toggle('menu-open'))"><svg viewBox="0 0 24 24"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg></button>
    </div>
  </div>
  <div class="search-box" hidden>
    <div class="wrap"><input type="search" placeholder="Buscar achados: legging, air fryer, fone..." aria-label="Buscar achados" data-search-input><ul class="search-res" data-search-res></ul></div>
  </div>
</header>
<main>
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <a class="logo" href="${href(from, "")}"><img class="logo-av" src="${href(from, "assets/img/vivi-busto.webp")}" alt="Vivi" width="100" height="82"><em class="logo-word">achados<span>virais</span></em></a>
      <p>Toda semana a Vivi garimpa os produtos que viralizam nas redes sociais e mostra onde comprar, pelo nosso parceiro <span class="ml-name"><i class="ml-ic" aria-hidden="true"></i>Mercado Livre</span>.</p>
      <a class="footer-cta" href="${href(from, "alertas")}">Receber os achados da semana</a>
      ${site.whatsappCanal ? `<a class="footer-cta footer-wpp" href="${esc(site.whatsappCanal)}" target="_blank" rel="noopener">Ofertas no WhatsApp</a>` : ""}
      ${redes.length ? `<div class="footer-social">${redes.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener me">${n}</a>`).join("")}</div>` : ""}
    </div>
    <div>
      <h4>Categorias</h4>
      <div class="footer-cats">${shownCats.map((c) => `<a href="${href(from, c.slug)}">${esc(c.name)}</a>`).join("")}</div>
    </div>
    <div>
      <h4>Explore</h4>
      <a href="${href(from, "mais-vendidos")}">Mais vendidos</a>
      ${videos.length ? `<a href="${href(from, "videos")}">Vídeos</a>` : ""}
      <a href="${href(from, "achadinhos")}">Achadinhos</a>
      <a href="${href(from, "em-alta")}">Em alta</a>
      <a href="${href(from, "alertas")}">Alertas</a>
    </div>
    <div>
      <h4>O blog</h4>
      <a href="${href(from, "sobre")}">Sobre</a>
      <a href="${href(from, "aviso-de-afiliados")}">Aviso de afiliados</a>
      <a href="${href(from, "privacidade")}">Privacidade</a>
    </div>
  </div>
  <div class="wrap footer-note">
    <p>© ${new Date().getFullYear()} ${esc(site.name)}</p>
    <p>achadosvirais.com.br</p>
  </div>
</footer>
${popup(from)}
${signupScript}
<script>{
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
const els=document.querySelectorAll('.section,.lead-story,.cat-banners,.stories,.alert-band,.product,.trend-cols');
if(!still&&'IntersectionObserver' in window){els.forEach(e=>e.classList.add('rv'));const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e))}
if(!still&&fine&&!document.body.classList.contains('v3d')){
document.querySelectorAll('.card,.deal,.strip-item,.cat-banner,.lead-img,.next-post').forEach(c=>{c.classList.add('tilt');
c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(900px) rotateX('+(-y*7)+'deg) rotateY('+(x*9)+'deg) translateY(-4px)';c.style.setProperty('--gx',(x+.5)*100+'%');c.style.setProperty('--gy',(y+.5)*100+'%')});
c.addEventListener('pointerleave',()=>{c.style.transform=''})});
const hero=document.querySelector('.feed-hero'),wrap=document.querySelector('.phone-wrap');
if(hero&&wrap)hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;wrap.style.setProperty('--rx',(-y*8)+'deg');wrap.style.setProperty('--ry',(-16+x*14)+'deg')});
}
}</script>
<script>{
const IDX=${JSON.stringify(searchIndex(from)).replace(/</g, "\\u003c")};
const box=document.querySelector('.search-box'),inp=document.querySelector('[data-search-input]'),res=document.querySelector('[data-search-res]');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.querySelector('[data-search-open]').addEventListener('click',()=>{box.hidden=!box.hidden;if(!box.hidden)inp.focus()});
inp.addEventListener('input',()=>{const q=norm(inp.value.trim());if(q.length<2){res.innerHTML='';return}
const hits=IDX.filter(x=>norm(x.t+' '+x.c).includes(q)).slice(0,8);
res.innerHTML=hits.length?hits.map(x=>'<li><a href="'+x.u+'">'+(x.i?'<img src="'+x.i+'" alt="">':'')+'<span><small>'+esc(x.c)+'</small>'+esc(x.t)+'</span></a></li>').join(''):'<li class="none">Nada encontrado ainda.</li>'});
document.addEventListener('keydown',e=>{if(e.key==='Escape')box.hidden=true});
}</script>
</body>
</html>`;
}

// Usa a versão WebP de uma foto .jpg/.png quando ela existe em assets (mais leve)
const webpCache = new Map();
function preferWebp(html) {
  return html.replace(/((?:src|href)=")((?:\.\.\/|\.\/)*)(assets\/img\/[^"]+?)\.(jpe?g|png)"/g, (m, a, up, path, ext) => {
    const k = path;
    if (!webpCache.has(k)) webpCache.set(k, existsSync(join(root, path + ".webp")));
    return webpCache.get(k) ? `${a}${up}${path}.webp"` : m;
  });
}
function write(path, html) {
  html = preferWebp(html);
  const dir = join(out, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

// Coleta os achadinhos de todos os posts
const achadinhos = sorted.flatMap((post) =>
  post.products.filter((p) => p.achadinho && !indisponivel(p.link)).map((p) => ({ ...p, post }))
);

function achadinhoCard(from, a) {
  const pic = a.post ? `<a class="deal-img" href="${href(from, a.post.slug)}">` : `<a class="deal-img" href="${esc(buyUrl(a))}" target="_blank" rel="sponsored nofollow noopener">`;
  return `<div class="deal">
  ${pic}${productImage(from, a, a.post || { category: a.cat })}</a>
  <div class="deal-body">
    <h3>${esc(a.name)}</h3>
    ${priceTag(a)}
    ${productButton(a, "btn-sm")}
  </div>
</div>`;
}

// Celular com feed vertical (estilo Reels/Shorts) mostrando os achadinhos.
// Cada produto pode ter "video" (mp4 curto, vertical, ex.: "assets/video/x.mp4") ou "image".
const icon = {
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.9 2 11.6c0 2.4 1.2 4.6 3.1 6.1L4.3 21l4-1.9c1.2.4 2.4.6 3.7.6 5.5 0 10-3.9 10-8.6S17.5 3 12 3z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M14 4l8 7.5-8 7.5v-4.6c-5.5 0-9 1.6-12 5.6 1-5.7 4.5-10.6 12-11.5V4z"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M6 7V6a6 6 0 0 1 12 0v1h3l-1.5 14h-15L3 7h3zm2 0h8V6a4 4 0 0 0-8 0v1z"/></svg>',
};
function feedSlide(from, a) {
  const cat = catBySlug[a.post.category];
  let media = `<div class="slide-bg ph-video-${a.post.category}"></div>`;
  if (a.video) media = `<video class="slide-bg" src="${href(from, a.video)}" muted loop playsinline preload="metadata"${a.image ? ` poster="${href(from, a.image)}"` : ""}></video>`;
  else if (a.image) media = `<img class="slide-bg kb" src="${href(from, a.image)}" alt="${esc(a.name)}"${a.first ? ' fetchpriority="high"' : ' loading="lazy"'} width="300" height="600">`;
  const tags = ["achadinhos", cat.slug, "viral"].map((t) => "#" + t).join(" ");
  const buy = `<a class="slide-buy" href="${esc(buyUrl(a))}" target="_blank" rel="sponsored nofollow noopener"><i class="ml-ic" aria-hidden="true"></i>Compre aqui</a>`;
  return `<div class="slide">
  ${media}
  <div class="slide-shade"></div>
  <div class="slide-rail"><span>${icon.heart}</span><span>${icon.chat}</span><span>${icon.share}</span></div>
  <div class="slide-info">
    <b>@achadosvirais</b>
    <p>${esc(a.name)}</p>
    <small>${tags}</small>
    ${buy}
  </div>
</div>`;
}
function phoneFeed(from, items) {
  return `<div class="phone" aria-label="Achadinhos em vídeo">
  <div class="phone-notch"></div>
  <div class="phone-top"><span>Seguindo</span><b>Para você</b></div>
  <div class="phone-bars">${items.map(() => "<i><u></u></i>").join("")}</div>
  <div class="feed">${items.map((a, k) => feedSlide(from, { ...a, first: k === 0 })).join("")}</div>
</div>`;
}
const feedScript = `<script>{
const feed=document.querySelector('.feed');if(feed){
const slides=[...feed.children],bars=[...document.querySelectorAll('.phone-bars i')];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let i=0,t;
function show(n){i=(n+slides.length)%slides.length;feed.scrollTo({top:slides[i].offsetTop,behavior:still?'auto':'smooth'});
bars.forEach((b,k)=>b.className=k<i?'done':k===i?'on':'');
slides.forEach((s,k)=>{const v=s.querySelector('video');if(v){k===i?v.play().catch(()=>{}):v.pause()}});
clearTimeout(t);if(!still)t=setTimeout(()=>show(i+1),4000)}
let st;feed.addEventListener('scroll',()=>{clearTimeout(st);st=setTimeout(()=>{const n=Math.round(feed.scrollTop/feed.clientHeight);if(n!==i)show(n)},150)});
show(0)}}</script>`;

function shortName(n) {
  const w = n.replace(/\(.*?\)/g, "").trim().split(/\s+/);
  const out = w.slice(0, 2);
  while (out.length > 1 && /^(de|da|do|para|com|e)$/i.test(out[out.length - 1])) out.pop();
  return out.join(" ");
}

// ---------- Início ----------
{
  const [hero, ...rest] = sorted;
  const heroCat = catBySlug[hero.category];
  const allProducts = sorted.flatMap((post) => post.products.filter((p) => !indisponivel(p.link)).map((p) => ({ ...p, post })));
  const prodImg = allProducts.filter((p) => p.image);
  const achImg = achadinhos.filter((p) => p.image);
  const thumb = (from, img) => href(from, img);
  // Cada produto aparece no máximo uma vez na home: a seção mais acima tem prioridade
  // e, se faltar item, completa com o próximo produto ainda não usado.
  const keyOf = (p) => p.link || "n:" + p.name.toLowerCase();
  const catOf = (p) => p.post?.category || p.cat;
  const pool = [...prodImg, ...vitrine.filter((v) => !v.post)];
  const used = new Set();
  const take = (list, n) => {
    const got = [];
    for (const p of [...list, ...pool]) {
      if (got.length >= n) break;
      const k = keyOf(p);
      if (!p.image || used.has(k)) continue;
      used.add(k); got.push(p);
    }
    return got;
  };
  const takeOnly = (list, n) => { const got = []; for (const p of list) { if (got.length >= n) break; const k = keyOf(p); if (!p.image || used.has(k)) continue; used.add(k); got.push(p); } return got; };
  const prodLink = (from, p) => (p.post ? `href="${productAnchor(from, p.post, p)}"` : `href="${esc(buyUrl(p))}" target="_blank" rel="sponsored nofollow noopener"`);
  const tickerItems = take(vitrine.filter((v) => !v.post), 10);
  const feedItems = take(achImg, 6);
  const thumbItems = take(vitrine.filter((v) => !v.post), 4);
  const spinItem = V3D ? take(vitrine.filter((v) => !v.post), 1)[0] : null;
  const leadItems = take([...hero.products.filter((x) => x.image && x.link).map((x) => ({ ...x, post: hero })), ...pool.filter((x) => catOf(x) === hero.category)], 3);
  const dealItems = take(achImg, 12);
  const topItems = take(vitrine, 12);
  const hotItems = take(vitrine, 6);
  const tabCats = categories.map((c) => ({ c, items: takeOnly(pool.filter((p) => catOf(p) === c.slug), 12) })).filter((t) => t.items.length >= 4);
  const ticker = tickerItems.map((p) => `<a ${prodLink("", p)}><img src="${thumb("", p.image)}" alt="" decoding="async" width="28" height="28">${esc(p.name)}</a>`).join("");
  const body = `
<div class="ticker" aria-label="Em alta"><b><i></i>Em alta agora</b><div class="ticker-track"><div class="ticker-move">${ticker}${ticker}</div></div></div>
<section class="feed-hero">
  <div class="wrap feed-hero-inner">
    <div class="feed-copy">
      <p class="hero-eyebrow"><i></i> Atualizado toda semana</p>
      <h1>O que viralizou essa semana.</h1>
      <p class="hero-sub">Os achados de casa, tecnologia, games e fitness que estão em todo feed.</p>
      <p class="vivi-note"><img src="${href("", "assets/img/vivi-avatar.jpg")}" alt="Vivi" width="44" height="44"><span>Toda semana a <b>Vivi</b>, nossa IA, garimpa os produtos que viralizam nas redes sociais. A compra é pelo nosso parceiro <b class="ml-name"><i class="ml-ic" aria-hidden="true"></i>Mercado Livre</b>.</span></p>
      <div class="hero-cta"><a class="btn" href="${href("", "achadinhos")}">Ver achadinhos</a><button class="btn-ghost-dark" type="button" data-open>Criar alerta</button></div>
      <div class="hero-thumbs">${thumbItems.map((a) => `<a ${prodLink("", a)}><img src="${thumb("", a.image)}" alt="${esc(a.name)}" width="52" height="52"></a>`).join("")}<span>+<b data-count="${pool.length}">${pool.length}</b> achados</span></div>
    </div>
    <div class="phone-wrap">
      ${phoneFeed("", feedItems)}
    </div>
    ${spinItem ? `<div class="spin-card">
        <div class="spin-stage" aria-hidden="true"><div class="spin-obj"><img class="spin-front" src="${href("", spinItem.image)}" alt="" width="160" height="160" loading="lazy" decoding="async"><img class="spin-back" src="${href("", spinItem.image)}" alt="" width="160" height="160" loading="lazy" decoding="async"></div><i class="spin-floor"></i></div>
        <div class="spin-info"><small>Achado da semana</small><b>${esc(spinItem.name)}</b>${priceTag(spinItem)}${productButton(spinItem, "btn-sm")}</div>
      </div>` : ""}
  </div>
</section>
<section class="wrap alert-card">
  <img class="alert-vivi" src="${href("", "assets/img/vivi.webp")}" alt="Vivi" width="190" height="216">
  <div class="alert-text">
    <p class="alert-kicker">Alerta semanal</p>
    <h2>Os virais da semana, antes de todo mundo.</h2>
    <p>Toda sexta a Vivi manda uma seleção curta, só com o que vale a pena. No e-mail ou no WhatsApp.</p>
  </div>
  <button class="alert-btn" type="button" data-open>Quero receber</button>
</section>
<section class="wrap lead-story">
  <div class="lead-card">
    <a class="lead-img" href="${href("", hero.slug)}">${cover("", hero, "cover-lg")}<span class="badge">Viral</span><span class="lead-over"><span class="lead-ex">${esc(hero.excerpt || "")}</span><span class="lead-read">Ler o post</span></span></a>
    <div class="lead-prods">${leadItems.map((x) => `<a class="lead-prod" href="${esc(buyUrl(x))}" target="_blank" rel="sponsored nofollow noopener"><img src="${href("", x.image)}" alt="${esc(x.name)}" loading="lazy" width="120" height="84"><span><b>${esc(x.name)}</b>${priceTag(x)}<small><i class="ml-ic" aria-hidden="true"></i>Compre aqui</small></span></a>`).join("")}</div>
    ${affNote("")}
  </div>
  <div class="lead-text">
    <p class="kicker">${esc(heroCat.name)}</p>
    <h1><a href="${href("", hero.slug)}">${esc(hero.title)}</a></h1>
    <ol class="rank">
      ${rest.slice(0, 3).map((p, k) => `<li><a href="${href("", p.slug)}"><em>${k + 1}</em><span><small>${esc(catBySlug[p.category].name)}</small>${esc(p.title)}</span>${(() => { const im = p.image || (p.products.find((x) => x.image && !used.has(keyOf(x))) || p.products.find((x) => x.image))?.image; return im ? `<img src="${thumb("", im)}" alt="" loading="lazy" width="72" height="54">` : ""; })()}</a></li>`).join("")}
    </ol>
  </div>
</section>
${videos.length ? `<section class="wrap section vid-home">
  <div class="section-head"><h2>Vídeos virais</h2><a href="${href("", "videos")}">Ver todos</a></div>
  <div class="vid-grid vid-row">${videos.slice(0, 4).map((v) => videoCard("", v)).join("")}</div>
  ${affNote("")}
</section>${videoScript}` : ""}
<section class="wrap section">
  <div class="section-head"><h2>Achadinhos da semana</h2><a href="${href("", "achadinhos")}">Ver todos</a></div>
  <div class="deals">${dealItems.map((a) => achadinhoCard("", a)).join("")}</div>
  ${affNote("")}
</section>
<section class="wrap section">
  <div class="section-head"><h2>Mais vendidos do Brasil</h2><a href="${href("", "mais-vendidos")}">Ver os ${vitrine.length}</a></div>
  <div class="strip">${topItems.map((v) => vitrineCard("", { ...v, cat: catOf(v), specs: v.specs || [] })).join("")}</div>
  ${affNote("")}
</section>
${trends.searches.length || trends.news.length ? `<section class="band"><div class="wrap section">
  <div class="section-head"><h2>Em alta agora</h2><a href="${href("", "em-alta")}">Ver tudo</a></div>
  <div class="trend-cols">
    <div>${trends.searches.length ? `<h3 class="col-h">O Brasil está buscando</h3><ol class="s-tags">${trends.searches.slice(0, 8).map((s, i) => `<li><em>${i + 1}</em>${esc(s.term)}${s.traffic ? `<small>${esc(s.traffic)}</small>` : ""}</li>`).join("")}</ol>` : ""}
      <h3 class="col-h">Mais procurados na loja</h3>
      <ol class="hot-list">${hotItems.map((v, i) => `<li><em>${i + 1}</em><a class="hot-img" href="${esc(buyUrl(v))}" target="_blank" rel="sponsored nofollow noopener"><img src="${href("", v.image)}" alt="${esc(v.name)}" loading="lazy" width="52" height="52"></a><div><a href="${esc(buyUrl(v))}" target="_blank" rel="sponsored nofollow noopener"><b>${esc(v.name)}</b></a><small>${esc(catNames[catOf(v)] || catOf(v))}</small></div><a class="hot-buy" href="${esc(buyUrl(v))}" target="_blank" rel="sponsored nofollow noopener"><i class="ml-ic" aria-hidden="true"></i>Compre aqui</a></li>`).join("")}</ol>
      ${affNote("")}
      <a class="read-more" href="${href("", "mais-vendidos")}">Ver os ${vitrine.length} mais vendidos</a>
    </div>
    <div><h3 class="col-h">Notícias de hoje</h3><ul class="n-list">${trends.news.slice(0, 6).map((n) => newsItem(n, "")).join("")}</ul></div>
  </div>
  <p class="upd">Atualizado em ${brTime(trends.updated)}</p>
</div></section>` : ""}
<section class="wrap section tabs-sec">
  <div class="section-head"><h2>Explore por categoria</h2></div>
  <div class="tabs" role="tablist">${tabCats.map(({ c }, k) => `<button role="tab" type="button" aria-selected="${k === 0}" data-tab="${c.slug}">${esc(c.name)}</button>`).join("")}</div>
  ${tabCats.map(({ c, items }, k) => `<div class="tab-panel" data-panel="${c.slug}"${k ? " hidden" : ""}>${productStrip("", items)}<a class="read-more" href="${href("", c.slug)}">Ver tudo de ${esc(c.name.toLowerCase())}</a></div>`).join("")}
</section>
<script>{document.querySelectorAll('[data-tab]').forEach(t=>t.addEventListener('click',()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===t));document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==t.dataset.tab)}))}</script>
<section class="wrap cat-banners">
  ${shownCats.filter((c) => c.image).map((c) => `<a class="cat-banner${c.image ? "" : " ctile ptile-" + c.slug}" href="${href("", c.slug)}">${c.image ? `<img src="${thumb("", c.image)}" alt="" loading="lazy" width="600" height="400">` : ""}<span><b>${esc(c.name)}</b><i>Ver tudo</i></span></a>`).join("")}
</section>

<section class="wrap section">
  <div class="section-head"><h2>Últimos posts</h2></div>
  <div class="grid">${rest.slice(0, Math.max(3, rest.length - (rest.length % 3))).map((p) => card("", p, used)).join("")}</div>
</section>
${feedScript}`;
  write("", layout({
    from: "", path: "", body,
    jsonld: { "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.domain },
  }));
}

// ---------- Categorias ----------
function productStrip(from, list) {
  return `<div class="strip">${list.map((p) => {
    const open = p.post ? `<a href="${productAnchor(from, p.post, p)}">` : `<a href="${esc(buyUrl(p))}" target="_blank" rel="sponsored nofollow noopener">`;
    return `<div class="strip-item">${open}${productImage(from, p, p.post || { category: p.cat })}<b>${esc(p.name)}</b></a>${priceTag(p)}${productButton(p, "btn-sm")}</div>`;
  }).join("")}</div>${affNote(from)}`;
}
for (const c of categories) {
  const list = sorted.filter((p) => p.category === c.slug);
  const prods = list.flatMap((post) => post.products.map((p) => ({ ...p, post })));
  const [top, ...others] = list;
  const techNews = c.slug === "tecnologia" ? trends.news.slice(0, 8) : [];
  const vit = vitrine.filter((v) => v.cat === c.slug && !v.post);
  const total = prods.length + vit.length;
  const body = `
<section class="cat-hero">
  ${c.image ? `<img src="${href(c.slug, c.image)}" alt="" width="1600" height="900" fetchpriority="high">` : ""}
  <div class="wrap"><h1>${esc(c.name)}</h1><p>${esc(c.intro)}</p><span class="cat-count">${list.length ? `${list.length} ${list.length === 1 ? "post" : "posts"} · ` : ""}${total} ${total === 1 ? "achado" : "achados"}</span></div>
</section>
${top ? `<section class="wrap lead-story">
  <a class="lead-img" href="${href(c.slug, top.slug)}">${cover(c.slug, top, "cover-lg")}<span class="badge">Novo</span></a>
  <div class="lead-text"><p class="kicker">${esc(c.name)}</p><h1><a href="${href(c.slug, top.slug)}">${esc(top.title)}</a></h1><p class="lead">${esc(top.excerpt)}</p><a class="btn" href="${href(c.slug, top.slug)}">Ler agora</a></div>
</section>` : ""}
${prods.length ? `<section class="wrap section">
  <div class="section-head"><h2>Achados de ${esc(c.name.toLowerCase())} nos nossos posts</h2></div>
  ${productStrip(c.slug, prods)}
</section>` : ""}
${vit.length ? `<section class="wrap section">
  <div class="section-head"><h2>Mais vendidos em ${esc(c.name.toLowerCase())}</h2><a href="${href(c.slug, "mais-vendidos")}">Ver todos</a></div>
  <div class="strip">${vit.map((v) => vitrineCard(c.slug, v)).join("")}</div>
  ${affNote(c.slug)}
</section>` : ""}
${!total ? `<section class="wrap section"><div class="empty-cat"><img src="${href(c.slug, "assets/img/vivi.webp")}" alt="Vivi" width="90" height="102"><div><h2>A Vivi está garimpando os primeiros achados de ${esc(c.name.toLowerCase())}</h2><p>Os produtos mais vendidos e virais dessa categoria entram aqui nos próximos dias. Quer ser avisado?</p><button class="btn" type="button" data-open>Criar alerta</button></div></div></section>` : ""}
${others.length ? `<section class="wrap section"><div class="section-head"><h2>Mais posts</h2></div><div class="grid">${others.map((p) => card(c.slug, p)).join("")}</div></section>` : ""}
${techNews.length ? `<section class="band"><div class="wrap section"><div class="section-head"><h2>Notícias de tecnologia</h2><a href="${href(c.slug, "em-alta")}">Ver tudo</a></div><ul class="n-list n-cols">${techNews.map((n) => newsItem(n, c.slug)).join("")}</ul></div></section>` : ""}`;
  write(c.slug, layout({ from: c.slug, path: c.slug, title: c.name, description: c.intro, body }));
}

// ---------- Achadinhos ----------
{
  const from = "achadinhos";
  const body = `
<section class="page-head">
  <div class="wrap"><h1>Achadinhos</h1></div>
</section>
<section class="wrap section">
  <div class="deals">${achadinhos.map((a) => achadinhoCard(from, a)).join("")}</div>
  ${affNote(from)}
</section>`;
  write(from, layout({ from, path: from, title: "Achadinhos", description: "Lista rápida dos produtos virais mais legais de casa e tecnologia.", body }));
}

{
  const from = "mais-vendidos";
  const cats = [...new Set(vitrine.map((v) => v.cat))];
  const body = `
<section class="page-head">
  <div class="wrap"><h1>Mais vendidos</h1><p class="vivi-line"><img src="${href(from, "assets/img/vivi-rosto.jpg")}" alt="" width="30" height="30"><span>${vitrine.length} produtos que estão bombando no Brasil, escolhidos pela Vivi entre os mais vendidos do nosso parceiro <span class="ml-name"><i class="ml-ic" aria-hidden="true"></i>Mercado Livre</span>.</span></p></div>
</section>
<section class="wrap section">
  <div class="v-filter" role="tablist"><button class="on" data-f="">Todos</button>${cats.map((c) => `<button data-f="${esc(c)}">${esc(catNames[c] || c)}</button>`).join("")}</div>
  <div class="strip v-grid">${vitrine.map((v) => vitrineCard(from, v)).join("")}</div>
  ${affNote(from)}
</section>
<script>document.querySelectorAll('.v-filter button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.v-filter button').forEach(x=>x.classList.toggle('on',x===b));const f=b.dataset.f;document.querySelectorAll('.v-grid .strip-item').forEach(i=>i.hidden=!!f&&i.dataset.cat!==f)})</script>`;
  write(from, layout({ from, path: from, title: "Mais vendidos", description: "Os produtos mais vendidos e virais do Brasil, reunidos num lugar só.", body }));
}

if (videos.length) {
  const from = "videos";
  const body = `
<section class="page-head">
  <div class="wrap"><h1>Vídeos virais</h1><p class="vivi-line"><img src="${href(from, "assets/img/vivi-rosto.jpg")}" alt="" width="30" height="30"><span>Os achados que bombam nas nossas redes, testados em vídeo. Gostou? O link está logo embaixo, pelo nosso parceiro <span class="ml-name"><i class="ml-ic" aria-hidden="true"></i>Mercado Livre</span>.</span></p></div>
</section>
<section class="wrap section">
  <div class="vid-grid">${videos.map((v) => videoCard(from, v)).join("")}</div>
  ${affNote(from)}
</section>${videoScript}`;
  write(from, layout({ from, path: from, title: "Vídeos virais", description: "Vídeos curtos dos produtos úteis que viralizaram, com o link para comprar logo embaixo.", body }));
}

// ---------- Link da bio (/links/) ----------
// content/bio.json: [{ "n": número que aparece no vídeo, "produto": "nome igual ao da vitrine" }]
// O vídeo diz "produto 12 no link da bio"; a página lista do mais novo para o mais antigo e tem busca pelo número.
{
  const bioFile = join(root, "content/bio.json");
  const bio = (existsSync(bioFile) ? JSON.parse(readFileSync(bioFile, "utf8")) : [])
    .map((b) => ({ ...b, prod: b.link ? { name: b.produto || "", link: b.link, image: b.image || "" } : findProduct(b.produto) }))
    .filter((b) => b.prod && b.prod.link)
    .sort((a, b) => b.n - a.n);
  const from = "links";
  const body = `
<section class="bio wrap-narrow">
  <div class="bio-head"><img src="${href(from, "assets/img/vivi-rosto.jpg")}" alt="" width="64" height="64"><h1>Achados dos vídeos</h1><p>Viu um achado no vídeo? Procure pelo número.</p>
  <input class="bio-busca" type="search" inputmode="numeric" placeholder="Número do vídeo" aria-label="Número do vídeo" data-bio-busca></div>
  ${site.whatsappCanal ? `<a class="bio-wpp" href="${esc(site.whatsappCanal)}" target="_blank" rel="noopener">Ofertas do dia no WhatsApp</a>` : ""}
  <ol class="bio-list">${bio.map((b) => `<li data-n="${b.n}"><a href="${esc(buyUrl(b.prod))}" target="_blank" rel="sponsored nofollow noopener"><em>${b.n}</em>${b.prod.image ? `<img src="${href(from, b.prod.image)}" alt="" loading="lazy" width="64" height="64">` : ""}<span><b>${esc(b.prod.name)}</b><small><i class="ml-ic" aria-hidden="true"></i>Compre aqui</small></span></a></li>`).join("")}</ol>
  <p class="bio-mais"><a href="${href(from, "")}">Ver todos os achados no site</a></p>
</section>
<script>{const i=document.querySelector('[data-bio-busca]');i&&i.addEventListener('input',()=>{const q=i.value.replace(/\\D/g,'');document.querySelectorAll('.bio-list li').forEach(li=>{li.hidden=!!q&&li.dataset.n!==q})})}</script>`;
  write(from, layout({ from, path: from, title: "Achados dos vídeos", description: "Os produtos que aparecem nos vídeos do Achados Virais, pelo número do vídeo.", body, noindex: true }));
}

// ---------- Posts ----------
for (const post of sorted) {
  const from = post.slug;
  const cat = catBySlug[post.category];
  const idx = sorted.indexOf(post);
  const next = sorted[(idx + 1) % sorted.length];
  const related = sorted.filter((p) => p.slug !== post.slug && p.slug !== next.slug).slice(0, 3);
  const moreProds = sorted.filter((p) => p.slug !== post.slug).flatMap((p) => p.products.map((x) => ({ ...x, post: p })))
    .sort((a, b) => (a.post.category === post.category ? 0 : 1) - (b.post.category === post.category ? 0 : 1)).slice(0, 8);
  const body = `
<article class="post">
  <header class="post-head wrap-narrow">
    <a class="kicker" href="${href(from, cat.slug)}">${esc(cat.name)}</a>
    <h1>${esc(post.title)}</h1>
    <p class="post-meta">${post.date.split("-").reverse().join("/")} · ${Math.max(2, Math.round(([post.intro, ...(post.body || []).map((x) => (typeof x === "string" ? x : x.h)), ...post.products.map((p) => p.why + " " + (p.specs || []).join(" "))].join(" ").split(/\s+/).length) / 200))} min de leitura</p>
  </header>
  <div class="wrap-wide">${cover(from, post, "cover-lg")}</div>
  <div class="wrap-narrow">
    ${post.body ? `<div class="prose post-body"><p class="post-intro">${esc(post.intro)}</p>${post.body.map((x) => (typeof x === "string" ? `<p>${esc(x)}</p>` : `<h2>${esc(x.h)}</h2>`)).join("")}</div><h2 class="picks-h">Nossas escolhas</h2>` : ""}
    ${post.products
      .map(
        (p, i) => `<section class="product" id="p${i + 1}">
      <a href="${esc(buyUrl(p))}" target="_blank" rel="sponsored nofollow noopener" class="product-img-link">${productImage(from, p, post)}</a>
      <div class="product-body">
        <p class="product-num">${i + 1}.</p>
        <h2>${esc(p.name)}</h2>
        <p>${esc(p.why)}</p>
        ${p.specs ? `<ul class="specs">${p.specs.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
        ${p.tip ? `<p class="tip"><b>Dica:</b> ${esc(p.tip)}</p>` : ""}
        ${priceTag(p)}
        ${productButton(p)}
      </div>
    </section>`
      )
      .join("")}
    ${wppBox}
    ${affNote(from)}
    ${post.fonte ? `<p class="fonte">Fonte: ${post.fonte.map((f) => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.name)}</a>`).join(", ")}</p>` : ""}
  </div>
</article>
${next ? `<section class="wrap-narrow"><a class="next-post" href="${href(from, next.slug)}">${cover(from, next)}<span><small>Continue lendo</small><b>${esc(next.title)}</b></span></a></section>` : ""}
<section class="wrap section"><div class="section-head"><h2>Você também vai gostar</h2></div>${productStrip(from, moreProds)}</section>
${related.length ? `<section class="wrap section"><div class="section-head"><h2>Leia também</h2></div><div class="grid">${related.map((p) => card(from, p)).join("")}</div></section>` : ""}
<div class="read-bar" aria-hidden="true"><i></i></div>
<script>{const i=document.querySelector('.read-bar i');addEventListener('scroll',()=>{const h=document.documentElement;i.style.width=Math.min(100,100*h.scrollTop/(h.scrollHeight-h.clientHeight))+'%'},{passive:true})}</script>`;
  write(from, layout({
    from, path: from, title: post.title, description: post.excerpt, body, type: "article", image: post.image || post.products.find((x) => x.image)?.image,
    jsonld: {
      "@context": "https://schema.org", "@type": "Article", headline: post.title,
      datePublished: post.date, dateModified: post.date,
      publisher: { "@type": "Organization", name: site.name },
      mainEntityOfPage: `${site.domain}/${post.slug}/`,
    },
  }));
}

// ---------- Em alta (tendências e notícias) ----------
{
  const from = "em-alta";
  const deals = trends.news.filter((n) => n.deal).slice(0, 15);
  const rest = trends.news.filter((n) => !n.deal).slice(0, 20);
  const body = `
<section class="page-head"><div class="wrap"><h1>Em alta agora</h1><p class="upd">Atualizado em ${brTime(trends.updated || new Date().toISOString())}</p></div></section>
<section class="wrap section">
  ${trends.searches.length ? `<div class="section-head"><h2>O Brasil está buscando</h2></div><ol class="s-list s-grid">${trends.searches.slice(0, 12).map((s, i) => searchChip(s, i, "em-alta")).join("")}</ol>` : ""}
</section>
<section class="wrap section trend-cols">
  ${deals.length ? `<div><div class="section-head"><h2>Ofertas e lançamentos</h2></div><ul class="n-list">${deals.map((n) => newsItem(n, "em-alta")).join("")}</ul></div>` : ""}
  ${rest.length ? `<div><div class="section-head"><h2>Tecnologia hoje</h2></div><ul class="n-list">${rest.map((n) => newsItem(n, "em-alta")).join("")}</ul></div>` : ""}
</section>`;
  write(from, layout({
    from, path: from, title: "Em alta agora: buscas e notícias do momento",
    description: "O que o Brasil está buscando agora e as notícias de tecnologia, ofertas e lançamentos do dia, atualizado várias vezes por dia.",
    body,
    jsonld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Em alta agora", dateModified: trends.updated,
      mainEntity: { "@type": "ItemList", itemListElement: trends.news.slice(0, 20).map((n, i) => ({ "@type": "ListItem", position: i + 1, url: site.domain + "/noticias/" + n.slug + "/", name: n.title })) } },
  }));
}

// ---------- Notícias (abrem no nosso blog) ----------
{
  const allProds = sorted.flatMap((post) => post.products.map((p) => ({ ...p, post })));
  const list = [...newsPages.values()];
  for (const n of list) {
    const from = "noticias/" + n.slug;
    const ours = nossas[n.slug];
    const words = n.title.toLowerCase().split(/[^a-z0-9à-ú]+/).filter((w) => w.length > 3);
    const score = (t) => words.filter((w) => t.toLowerCase().includes(w)).length;
    const rel = [...allProds].sort((a, b2) => score(b2.name + " " + b2.post.title) - score(a.name + " " + a.post.title)).slice(0, 8);
    const relPosts = [...sorted].sort((a, b2) => score(b2.title + " " + b2.excerpt) - score(a.title + " " + a.excerpt)).slice(0, 3);
    const more = list.filter((x) => x !== n && x.date).slice(0, 6);
    const text = ours
      ? `<p class="post-intro">${esc(ours.intro)}</p>${(ours.body || []).map((x) => (typeof x === "string" ? `<p>${esc(x)}</p>` : `<h2>${esc(x.h)}</h2>`)).join("")}`
      : "";
    const body = `
<article class="post">
  <header class="post-head wrap-narrow">
    <p class="kicker"><a href="${href(from, "em-alta")}">Em alta</a></p>
    <h1>${esc(ntitle(n))}</h1>
    ${n.date ? `<p class="post-meta">${brTime(n.date)}</p>` : ""}
  </header>
  <div class="wrap-narrow"><div class="prose post-body">${text}</div></div>
</article>
<section class="wrap section"><div class="section-head"><h2>Achados para você</h2></div>${productStrip(from, rel)}</section>
<section class="wrap section"><div class="section-head"><h2>Leia no blog</h2></div><div class="grid">${relPosts.map((p) => card(from, p)).join("")}</div></section>
${more.length ? `<section class="wrap section"><div class="section-head"><h2>Mais notícias</h2><a href="${href(from, "em-alta")}">Ver tudo</a></div><ul class="n-list n-cols">${more.map((x) => newsItem(x, from)).join("")}</ul></section>` : ""}
<div class="wrap-narrow"><p class="fonte-mini">Fonte: ${esc(n.source)}. <a href="${esc(n.url)}" rel="nofollow noopener" target="_blank">original</a></p></div>`;
    write(from, layout({ from, path: from, title: ntitle(n), description: (ours?.intro || n.desc || n.title).slice(0, 155), body, type: "article", noindex: !ours }));
  }
}

// ---------- Alertas ----------
{
  const from = "alertas";
  const body = `
<section class="alert-page">
  <div class="wrap alert-inner">
    <div class="alert-copy">
      <span class="pop-bell big">${bell}</span>
      <h1>Crie seu alerta de achadinhos</h1>
      <p class="lead">Uma vez por semana, os produtos que mais bombaram no TikTok e no Reels, separados por categoria.</p>
      <ul class="alert-points"><li>Um e-mail por semana</li><li>Só as categorias que você escolher</li><li>Cancele com um clique</li></ul>
      ${wppBox}
    </div>
    <div class="alert-form">${signupForm("page-form", from)}</div>
  </div>
</section>`;
  write(from, layout({ from, path: from, title: "Alertas", description: "Receba toda semana os produtos que estão viralizando.", body }));
}

// ---------- Páginas institucionais ----------
const credits = JSON.parse(readFileSync(join(root, "assets/img/creditos.json"), "utf8"));
const pages = [
  {
    slug: "sobre",
    title: "Sobre o Achados Virais",
    html: `<p>O ${esc(site.name)} nasceu para responder uma pergunta simples: <b>aquele produto que está bombando nas redes vale mesmo a pena?</b></p>
<p>Todos os dias aparecem dezenas de "achadinhos" no TikTok, no Instagram e no Kwai. A gente garimpa os que mais chamam atenção, pesquisa o que os compradores estão dizendo e explica, em linguagem simples, para quem cada produto faz sentido.</p>
<p>Nosso foco são produtos de <b>casa e dia a dia</b> e de <b>tecnologia</b>, sempre com link direto para comprar no <span class="ml-name"><i class="ml-ic" aria-hidden="true"></i>Mercado Livre</span>.</p>
<h2>Como o blog se mantém</h2>
<p>Quando você compra por um dos nossos links, o Mercado Livre nos paga uma pequena comissão. Isso não muda o preço para você e não influencia o que recomendamos. Veja o <a href="${href("sobre", "aviso-de-afiliados")}">aviso de afiliados</a>.</p>
<h2>Fale com a gente</h2>
<p>Sugestões de produtos, parcerias ou correções: <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>.</p>
<h2>Créditos das fotos</h2>
<p>Usamos fotos com licença livre. Obrigado aos autores:</p>
<ul class="credits">${credits.map((c) => `<li>${esc(c.titulo || c.arquivo.split("/").pop())}${c.autor ? `, de ${esc(c.autor)}` : ""} (${esc(String(c.licenca).toUpperCase())})${c.origem ? `: <a href="${esc(c.origem)}" target="_blank" rel="noopener">fonte</a>` : ""}</li>`).join("")}</ul>`,
  },
  {
    slug: "aviso-de-afiliados",
    title: "Aviso de afiliados",
    html: `<p>O ${esc(site.name)} participa do <b>Programa de Afiliados do <span class="ml-name"><i class="ml-ic" aria-hidden="true"></i>Mercado Livre</span></b>. Isso significa que alguns links do site são links de afiliado: se você clicar e fizer uma compra, podemos receber uma comissão.</p>
<ul>
<li><b>Você não paga nada a mais.</b> O preço é exatamente o mesmo de quem entra direto no Mercado Livre.</li>
<li><b>A compra é feita no Mercado Livre.</b> Pagamento, entrega, garantia e trocas são responsabilidade do Mercado Livre e do vendedor.</li>
<li><b>Preços mudam.</b> Valores, estoque e promoções podem mudar a qualquer momento. Sempre confira as informações na página do produto antes de comprar.</li>
<li><b>Nossas opiniões são nossas.</b> A comissão não define quais produtos recomendamos.</li>
</ul>
<p>Links de afiliado do site são marcados com o atributo <code>rel="sponsored"</code>, como recomendam os mecanismos de busca.</p>`,
  },
  {
    slug: "privacidade",
    title: "Política de privacidade",
    html: `<p>Esta política explica como o ${esc(site.name)} trata dados pessoais, de acordo com a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018). Última atualização: ${fmtDate(new Date().toISOString().slice(0, 10))}.</p>
<h2>Navegar pelo site</h2>
<p>Para ler o blog você não precisa se cadastrar. ${(site.estatistica || (site.goatcounter && "GoatCounter")) ? `Usamos o <b>${esc(site.estatistica || "GoatCounter")}</b> para contar visitas de forma agregada (páginas vistas, tipo de aparelho e cidade aproximada), sem identificar você.` : "No momento não usamos nenhuma ferramenta de estatística, pixel de anúncio nem cookies de rastreamento no nosso site."} Guardamos no seu próprio navegador (armazenamento local) apenas um aviso de que você já fechou ou respondeu o convite do alerta semanal, para não mostrar de novo.</p>
<h2>Alerta semanal (newsletter)</h2>
<p>Se você se cadastrar no alerta "Os achadinhos da semana", coletamos:</p>
<ul>
<li><b>Nome</b>, para personalizar a mensagem;</li>
<li><b>E-mail</b>, para enviar o alerta;</li>
<li><b>WhatsApp</b> (opcional), só se você quiser receber por lá;</li>
<li>As <b>categorias</b> que você escolheu, a página onde se cadastrou e a data do cadastro.</li>
</ul>
<p><b>Para quê:</b> enviar uma vez por semana os produtos e ofertas que estão viralizando, nas categorias escolhidas. Não vendemos nem repassamos seus dados para anunciantes. A base legal é o seu consentimento, dado ao marcar a caixa do formulário, que nunca vem marcada.</p>
<p><b>Onde ficam:</b> ${site.newsletterServico ? `os dados ficam guardados no <b>${esc(site.newsletterServico)}</b>, serviço que usamos para enviar os alertas.` : "o envio do alerta ainda está sendo ligado a um serviço de e-mail. Até isso acontecer, o formulário não guarda nenhum dado. Quando o serviço for ativado, o nome dele vai aparecer aqui."}</p>
<p><b>Por quanto tempo:</b> enquanto você estiver inscrito. Se você se descadastrar, apagamos seus dados em até 30 dias.</p>
<p><b>Como sair ou apagar seus dados:</b> todo alerta tem um link para cancelar. Você também pode pedir o descadastro, a correção ou a exclusão dos seus dados pelo e-mail <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>.</p>
<h2>Links para o Mercado Livre</h2>
<p>Ao clicar em "Compre aqui", você vai para o site do Mercado Livre, que pode usar cookies para registrar que a visita veio do ${esc(site.name)} (é assim que funciona o programa de afiliados). O tratamento de dados no Mercado Livre segue a política de privacidade deles. Veja também o <a href="${href("privacidade", "aviso-de-afiliados")}">aviso de afiliados</a>.</p>
<h2>Vídeos</h2>
<p>Os vídeos só carregam o player do YouTube, TikTok ou Instagram quando você clica para assistir. Antes do clique, mostramos só a imagem de capa do vídeo, que pode vir dos servidores da própria plataforma. A partir do clique, vale a política de privacidade da plataforma do vídeo.</p>
<h2>Seus direitos</h2>
<p>Pela LGPD você pode pedir a confirmação de que tratamos seus dados, acesso, correção, exclusão e a revogação do consentimento a qualquer momento, pelo e-mail <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>.</p>`,
  },
];
for (const p of pages) {
  write(p.slug, layout({
    from: p.slug, path: p.slug, title: p.title, description: `${p.title} do ${site.name}.`,
    body: `<article class="post"><header class="post-head wrap-narrow"><h1>${esc(p.title)}</h1></header><div class="wrap-narrow prose">${p.html}</div></article>`,
  }));
}

// ---------- 404, sitemap, robots ----------
writeFileSync(join(out, "404.html"), layout({
  from: "", path: "404", title: "Página não encontrada",
  body: `<section class="wrap section center"><h1>Ops, esse achado sumiu</h1><p>A página que você procura não existe mais.</p><a class="btn" href="/">Voltar para o início</a></section>`,
}).replaceAll('href="./', 'href="/'));

const urls = ["", ...categories.map((c) => c.slug), "achadinhos", "mais-vendidos", ...(videos.length ? ["videos"] : []), "em-alta", "alertas", ...sorted.map((p) => p.slug), ...pages.map((p) => p.slug), ...[...newsPages.values()].filter((n) => nossas[n.slug]).map((n) => "noticias/" + n.slug)];
writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site.domain}/${u ? u + "/" : ""}</loc>${u === "" || u === "em-alta" ? `<lastmod>${(trends.updated || new Date().toISOString()).slice(0, 10)}</lastmod><changefreq>hourly</changefreq>` : ""}</url>`).join("\n")}
</urlset>
`);
writeFileSync(join(out, "CNAME"), new URL(site.domain).hostname + "\n");
writeFileSync(join(out, ".nojekyll"), "");
writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n`);

console.log(`OK: ${urls.length} páginas geradas em dist/${PREVIEW ? " (modo prévia)" : ""}`);
