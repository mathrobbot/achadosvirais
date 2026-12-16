// Posts do blog. Para criar um post novo, copie um bloco abaixo e troque os textos.
//
// Campos:
//   slug      -> endereço do post (achadosvirais.com.br/<slug>/), sem acentos e com hífens
//   category  -> "casa" ou "tecnologia" (veja content/site.mjs)
//   date      -> AAAA-MM-DD
//   imageAlt  -> opcional: descrição da foto (ajuda no Google)
//   image     -> foto de capa, ex.: "assets/img/cozinha.jpg" (cada produto também aceita "image")
//   intro     -> parágrafo de abertura
//   products  -> lista de produtos. "link" é o seu link de afiliado do Mercado Livre
//                (gere no painel de Afiliados do Mercado Livre e cole aqui).
//                Se "link" ficar vazio, o botão aparece como "Link em breve".
//   achadinho -> true para o produto aparecer também na página /achadinhos/
//   outro     -> parágrafo de fechamento
//
// Os posts abaixo são EXEMPLOS: troque por produtos reais antes de divulgar.

export const posts = [
  {
    slug: "roupas-de-academia-virais",
    category: "fitness",
    image: "assets/img/fitness-capa.jpg",
    date: "2026-12-16",
    title: "Roupas de academia que viralizaram (e valem cada treino)",
    excerpt: "Legging que não fica transparente, top que segura de verdade e o tênis que todo mundo está usando.",
    intro: "Os looks de treino que mais aparecem nos vídeos de academia.",
    products: [
      { name: "Legging de cintura alta sem costura", image: "assets/img/legging.jpg", why: "Não marca, não fica transparente no agachamento e modela sem apertar.", link: "", achadinho: true },
      { name: "Top esportivo de alta sustentação", image: "assets/img/top.jpg", why: "Segura bem em treino de impacto e tem alça confortável.", link: "" },
      { name: "Tênis de corrida leve com amortecimento", image: "assets/img/tenis.jpg", why: "Leve para correr e confortável para o dia inteiro.", link: "", achadinho: true },
      { name: "Shorts de treino com bolso para celular", image: "assets/img/shorts.jpg", why: "Bolso lateral que segura o celular sem balançar.", link: "" },
    ],
    outro: "",
  },
  {
    slug: "suplementos-mais-vendidos",
    category: "fitness",
    image: "assets/img/suplementos-capa.jpg",
    date: "2026-12-16",
    title: "Suplementos mais vendidos: o que a galera da academia está comprando",
    excerpt: "Whey, creatina e os acessórios que não saem da mochila de treino.",
    intro: "Os suplementos e acessórios mais procurados do momento. Antes de começar, converse com um nutricionista.",
    products: [
      { name: "Whey protein concentrado 900 g", image: "assets/img/whey.jpg", why: "O suplemento mais vendido do Brasil, prático para bater a proteína do dia.", link: "", achadinho: true },
      { name: "Creatina monohidratada 300 g", image: "assets/img/creatina.jpg", why: "Uma das mais estudadas e procuradas por quem treina força.", link: "", achadinho: true },
      { name: "Coqueteleira com compartimento", image: "assets/img/coqueteleira.jpg", why: "Leva o pó separado e mistura sem grumos.", link: "" },
      { name: "Massageador elétrico tipo pistola", image: "assets/img/massageador.jpg", why: "Viral no pós-treino para soltar a musculatura.", link: "", achadinho: true },
    ],
    outro: "",
  },
  {
    slug: "gadgets-casa-inteligente-baratos",
    category: "tecnologia",
    image: "assets/img/smarthome-capa.jpg",
    date: "2026-12-16",
    title: "Casa inteligente barata: os gadgets que viralizaram",
    excerpt: "Lâmpada que muda de cor pelo celular, smartwatch, projetor portátil e mais.",
    intro: "Tecnologia que cabe no bolso e muda a rotina.",
    products: [
      { name: "Lâmpada inteligente Wi-Fi colorida", image: "assets/img/lampada.jpg", why: "Muda de cor e liga pelo celular ou por voz, sem instalar nada.", link: "", achadinho: true },
      { name: "Smartwatch com monitor de sono", image: "assets/img/smartwatch.jpg", why: "Mostra notificações, passos e como foi sua noite.", link: "", achadinho: true },
      { name: "Mini projetor portátil", image: "assets/img/projetor.jpg", why: "Transforma qualquer parede em tela de cinema.", link: "", achadinho: true },
      { name: "Caixa de som inteligente com assistente", image: "assets/img/smartspeaker.jpg", why: "Controla a casa por voz e toca música em qualquer cômodo.", link: "" },
    ],
    outro: "",
  },
  {
    slug: "achadinhos-de-cozinha-que-viralizaram",
    image: "assets/img/cozinha-capa.jpg",
    category: "casa",
    date: "2026-12-16",
    title: "4 achadinhos de cozinha que viralizaram (e valem a pena)",
    excerpt:
      "Da mini processadora ao organizador de geladeira: os utensílios que dominaram os vídeos e realmente ajudam no dia a dia.",
    intro:
      "Se você passou mais de cinco minutos no TikTok, já viu algum desses. Separamos os utensílios de cozinha que mais aparecem nos vídeos e explicamos para quem cada um faz sentido, para você não comprar por impulso.",
    products: [
      {
        name: "Mini processador elétrico recarregável",
        image: "assets/img/processador.jpg",
        why: "Pica alho, cebola e ervas em segundos e carrega por USB. Ideal para quem cozinha todo dia e odeia lavar a faca e a tábua.",
        tip: "Prefira modelos com lâmina de inox e copo que vai na lava-louças.",
        link: "",
        achadinho: true,
      },
      {
        name: "Organizadores transparentes para geladeira",
        image: "assets/img/geladeira.jpg",
        why: "Deixam tudo à vista, evitam desperdício e transformam a geladeira naquele vídeo satisfatório de organização.",
        tip: "Meça as prateleiras antes de comprar o kit.",
        link: "",
        achadinho: true,
      },
      {
        name: "Fritadeira elétrica sem óleo (air fryer)",
        image: "assets/img/airfryer.jpg",
        why: "Continua sendo o eletro mais desejado da cozinha. Frita, assa e reaquece com bem menos óleo.",
        tip: "Para casal, 4 litros basta. Para família, procure 5 litros ou mais.",
        link: "",
      },
      {
        name: "Escorredor de louça retrátil para pia",
        image: "assets/img/escorredor.jpg",
        why: "Fica em cima da pia e enrola quando não está em uso. Ganha espaço em cozinha pequena.",
        tip: "Confira a largura da sua cuba antes de pedir.",
        link: "",
        achadinho: true,
      },
    ],
    outro:
      "Todos esses itens costumam ter bastante variação de preço, então vale clicar e comparar as opções no Mercado Livre. Se comprar por um dos nossos links, você ajuda o blog sem pagar nada a mais.",
  },
  {
    slug: "gadgets-baratos-para-celular",
    image: "assets/img/gadgets-capa.jpg",
    category: "tecnologia",
    date: "2026-12-15",
    title: "Gadgets baratos para celular que todo mundo está comprando",
    excerpt:
      "Suportes, carregadores e acessórios que custam pouco e mudam o jeito de usar o celular.",
    intro:
      "Nem todo achado de tecnologia precisa custar caro. Reunimos os acessórios de celular mais vistos nas redes e que resolvem problemas reais do dia a dia.",
    products: [
      {
        name: "Carregador portátil (power bank) magnético",
        image: "assets/img/powerbank.jpg",
        why: "Gruda atrás do celular e carrega sem fio. Perfeito para quem passa o dia fora de casa.",
        tip: "Confira se é compatível com o seu modelo de celular antes de comprar.",
        link: "",
        achadinho: true,
      },
      {
        name: "Suporte de celular para mesa ajustável",
        image: "assets/img/suporte.jpg",
        why: "Ótimo para chamadas de vídeo, receitas na cozinha ou assistir série no trabalho.",
        tip: "Modelos de alumínio são mais firmes que os de plástico.",
        link: "",
        achadinho: true,
      },
      {
        name: "Ring light com tripé",
        image: "assets/img/ringlight.jpg",
        why: "O acessório que ajudou a criar metade dos vídeos virais. Melhora muito a iluminação de fotos e lives.",
        tip: "Se for gravar em pé, procure tripé de pelo menos 1,6 m.",
        link: "",
      },
    ],
    outro:
      "Esses acessórios saem rápido de estoque quando viralizam. Clique para ver o preço atualizado no Mercado Livre.",
  },
  {
    slug: "organizacao-de-casa-produtos-virais",
    image: "assets/img/organizacao-capa.jpg",
    category: "casa",
    date: "2026-12-14",
    title: "Organização de casa: os produtos virais que realmente funcionam",
    excerpt:
      "Cestos, divisórias e cabides que prometem transformar armários. Separamos os que entregam.",
    intro:
      "Vídeos de organização são viciantes, mas nem todo produto funciona fora da câmera. Aqui estão os que fazem diferença de verdade em casa e apartamento pequeno.",
    products: [
      {
        name: "Cabides de veludo ultrafinos",
        image: "assets/img/cabides.jpg",
        why: "Ocupam metade do espaço de um cabide comum e as roupas não escorregam.",
        tip: "Kits com 50 unidades costumam sair mais em conta por peça.",
        link: "",
        achadinho: true,
      },
      {
        name: "Divisórias de gaveta ajustáveis",
        image: "assets/img/gaveta.jpg",
        why: "Acabam com a bagunça de gaveta de meias, talheres e maquiagem.",
        tip: "As de encaixe se adaptam a gavetas de vários tamanhos.",
        link: "",
      },
      {
        name: "Fita de LED com sensor de presença",
        image: "assets/img/led.jpg",
        why: "Ilumina armários e corredores sozinha quando você passa. Instalação sem furar.",
        tip: "Prefira modelos recarregáveis por USB.",
        link: "",
        achadinho: true,
      },
    ],
    outro:
      "Comece por um cômodo só e vá ampliando. Os links levam direto para o produto no Mercado Livre.",
  },
  {
    slug: "fones-bluetooth-custo-beneficio",
    image: "assets/img/fones-capa.jpg",
    category: "tecnologia",
    date: "2026-12-13",
    title: "Fones Bluetooth com melhor custo-benefício do momento",
    excerpt:
      "Como escolher um fone sem fio bom e barato, e quais tipos estão em alta.",
    intro:
      "Fone Bluetooth é um dos itens mais buscados no Mercado Livre. Explicamos o que observar para não se arrepender e quais tipos estão em alta agora.",
    products: [
      {
        name: "Fone intra-auricular com cancelamento de ruído",
        image: "assets/img/fone-intra.jpg",
        why: "Cancelamento de ruído deixou de ser coisa de fone caro. Ótimo para ônibus, metrô e home office.",
        tip: "Olhe a autonomia com o estojo: 20 horas ou mais é um bom número.",
        link: "",
        achadinho: true,
      },
      {
        name: "Fone de condução óssea para esporte",
        image: "assets/img/fone-esporte.jpg",
        why: "Deixa o ouvido livre para ouvir o trânsito. Queridinho de quem corre ou pedala.",
        tip: "Confira se é resistente a suor e água (IP55 ou mais).",
        link: "",
      },
    ],
    outro:
      "Os preços de fones mudam muito em promoções. Clique para ver o valor atualizado.",
  },
];
