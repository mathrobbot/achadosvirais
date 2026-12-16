// Fontes de notícias e tendências. O site busca tudo sozinho a cada publicação automática
// (o GitHub roda isso várias vezes por dia). Só usamos título, fonte, data e link para a matéria original.
export const sources = {
  // Google Trends: o que o Brasil está pesquisando agora
  trends: "https://trends.google.com/trending/rss?geo=BR",
  // Portais de tecnologia e consumo, pelos feeds RSS oficiais deles
  news: [
    { name: "Tecnoblog", url: "https://tecnoblog.net/feed/" },
    { name: "Canaltech", url: "https://canaltech.com.br/rss/" },
    { name: "Olhar Digital", url: "https://olhardigital.com.br/feed/" },
    { name: "g1 Tecnologia", url: "https://g1.globo.com/rss/g1/tecnologia/" },
  ],
};

// Palavras que marcam notícia com cara de achado (ofertas, lançamentos, virais)
export const dealWords = /oferta|promo|desconto|barat|lançamento|lança|viral|achad|black friday|natal|cupom|preço|vale a pena|melhores/i;
