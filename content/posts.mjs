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
    slug: "arvore-de-natal-inteligente-alexa",
    category: "casa",
    image: "assets/img/lampada.jpg",
    date: "2026-12-16",
    title: "Árvore de Natal inteligente com Alexa gastando uns R$ 100",
    excerpt: "Com um pisca-pisca de LED e uma tomada inteligente, sua árvore acende sozinha no fim da tarde e obedece à sua voz.",
    intro: "Sabe aquele vídeo da árvore que acende quando a pessoa fala \"Alexa, modo Natal\"? Dá para fazer em casa sem trocar nada da decoração.",
    body: [
      { h: "Do que você precisa" },
      "Só duas coisas: um cordão de LED comum (os de 100 luzes saem por volta de R$ 30) e uma tomada inteligente Wi-Fi compatível com Alexa, que fica na faixa dos R$ 70. Não precisa ter Echo: dá para controlar tudo pelo app da Alexa no celular.",
      { h: "Como deixar tudo automático" },
      "Configure a tomada no app da marca, ative a skill dela no app da Alexa e dê um nome fácil, tipo \"Árvore de Natal\". Depois crie duas rotinas: uma que liga às 18h30 e outra que desliga às 23h. Pronto, a árvore se vira sozinha todo dia.",
      "Quer um toque a mais? Crie uma rotina por voz com a frase \"Alexa, modo Natal\" para acender a árvore na hora da visita chegar.",
      { h: "Um cuidado importante" },
      "Confira se o pisca-pisca é da voltagem da sua casa e se a tomada aguenta a carga. Um cordão de LED gasta muito pouco, então qualquer tomada inteligente boa dá conta com folga.",
    ],
    fonte: [{ name: "Canaltech", url: "https://canaltech.com.br/casa-conectada/como-deixar-sua-arvore-de-natal-inteligente-usando-alexa/" }],
    products: [
      { name: "Tomada inteligente Wi-Fi compatível com Alexa", image: "assets/img/lampada.jpg", why: "Liga e desliga qualquer aparelho pelo celular, por voz ou no horário que você escolher.", link: "", achadinho: true },
      { name: "Cordão de luz LED 100 lâmpadas bivolt", image: "assets/img/led.jpg", why: "O pisca-pisca clássico, gastando quase nada de energia.", link: "" },
      { name: "Echo Dot com Alexa", image: "assets/img/smartspeaker.jpg", why: "Para mandar na casa inteira por voz, da árvore às lâmpadas.", link: "" },
    ],
    outro: "",
  },
  {
    slug: "fire-tv-stick-ou-roku-qual-comprar",
    category: "tecnologia",
    image: "assets/img/projetor.jpg",
    date: "2026-12-16",
    title: "Fire TV Stick ou Roku: qual comprar para deixar a TV inteligente",
    excerpt: "Os dois transformam qualquer TV com HDMI em smart TV. A diferença está no assistente de voz e na resolução.",
    intro: "Tem uma TV antiga encostada? Um desses pauzinhos no HDMI resolve e custa bem menos que uma TV nova.",
    body: [
      { h: "Fire TV Stick: para quem já usa Alexa" },
      "A versão HD mais nova é alimentada pela própria TV, sem precisar de tomada extra. O controle tem Alexa para buscar filmes e séries por voz, e já vem com acesso antecipado à Alexa+, a versão mais esperta da assistente.",
      "Se a sua TV é 4K, vá direto no Fire TV Stick 4K: ele junta os apps numa tela só e acha conteúdo em várias plataformas de uma vez.",
      { h: "Roku: para quem não quer ficar preso a uma marca" },
      "O Roku Streaming Stick HD conversa com Alexa, Siri e Google Assistente ao mesmo tempo. Se em casa cada um usa um assistente, ele é o mais tranquilo.",
      { h: "Nosso veredito" },
      "TV 4K e casa com Alexa: Fire TV Stick 4K. TV Full HD e família misturada entre iPhone e Android: Roku. E fique de olho, porque esses aparelhos entram em promoção direto e o estoque some rápido.",
    ],
    fonte: [{ name: "Olhar Digital", url: "https://olhardigital.com.br/2026/12/16/reviews/fire-tv-ou-roku-veja-as-melhores-opcoes-de-streaming-em-promocao-agora/" }],
    products: [
      { name: "Fire TV Stick HD", image: "assets/img/projetor.jpg", why: "O jeito mais barato de deixar a TV inteligente, com Alexa no controle.", link: "", achadinho: true },
      { name: "Fire TV Stick 4K", image: "assets/img/smartspeaker.jpg", why: "Para TV 4K, com controle novo e busca por voz em vários apps.", link: "" },
      { name: "Roku Streaming Stick HD", image: "assets/img/suporte.jpg", why: "Funciona com Alexa, Siri e Google Assistente.", link: "", achadinho: true },
    ],
    outro: "",
  },
  {
    slug: "barbeador-xiaomi-bateria-60-dias",
    category: "tecnologia",
    image: "assets/img/smarthome-capa.jpg",
    date: "2026-12-16",
    title: "O barbeador da Xiaomi que dura 60 dias com uma carga",
    excerpt: "Ele lê a barba 100 vezes por segundo e ajusta a força sozinho. Ainda não chegou ao Brasil, mas já tem alternativa boa por aqui.",
    intro: "A Xiaomi começou a vender na China um barbeador portátil que promete dois meses de uso numa carga só. A gente explica o que ele tem de diferente.",
    body: [
      { h: "O que ele faz" },
      "O Mijia Portable Electric Shaver Pro tem um chip que analisa a densidade da barba umas 100 vezes por segundo e ajusta a potência do motor na hora. A cabeça inclina até 10 graus para cada lado, então acompanha o maxilar e o contorno da boca.",
      "Ele funciona com a pele seca ou molhada, tem resistência à água IPX8 (dá para lavar na torneira) e carrega por USB-C. No kit vêm acessórios para costeletas e pelos do nariz.",
      { h: "Quanto custa e quando chega" },
      "Na China ele sai por ¥ 369, uns R$ 319 na conversão direta. Ainda não tem data para o Brasil.",
      { h: "Enquanto isso" },
      "Se você quer algo parecido agora, procure barbeadores portáteis à prova d'água com carga USB-C. Separamos opções que já estão à venda por aqui.",
    ],
    fonte: [{ name: "Canaltech", url: "https://canaltech.com.br/eletro/novo-barbeador-da-xiaomi-tem-bateria-que-dura-60-dias-veja-o-preco/" }],
    products: [
      { name: "Barbeador elétrico portátil à prova d'água USB-C", image: "assets/img/smartwatch.jpg", why: "Pequeno, lavável e carrega no mesmo cabo do celular.", link: "", achadinho: true },
      { name: "Aparador de pelos de nariz e orelha", image: "assets/img/smarthome-capa.jpg", why: "Aquele item que todo mundo precisa e ninguém lembra de comprar.", link: "" },
    ],
    outro: "",
  },
  {
    slug: "roupas-de-academia-virais",
    category: "fitness",
    image: "assets/img/fitness-capa.jpg",
    date: "2026-12-16",
    title: "Roupas de academia que viralizaram (e valem cada treino)",
    excerpt: "Legging que não fica transparente, top que segura de verdade e o tênis que todo mundo está usando.",
    intro: "Os looks de treino que mais aparecem nos vídeos de academia, e o que faz cada um valer a pena.",
    body: [{"h": "O teste do agachamento"}, "Legging boa não fica transparente quando você agacha. As de cintura alta sem costura são as mais elogiadas porque não marcam e seguram sem apertar.", {"h": "Sustentação de verdade"}, "Para treino de impacto, como corrida e funcional, o top precisa de alta sustentação. Alça larga e confortável faz diferença depois de uma hora de treino.", {"h": "Do treino para a rua"}, "Tênis leve com amortecimento serve para correr e para o dia inteiro. E shorts com bolso lateral resolvem o celular balançando na esteira."],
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
    intro: "Os suplementos e acessórios que não saem da mochila de quem treina. Antes de começar qualquer suplemento, converse com um nutricionista.",
    body: [{"h": "Whey protein"}, "É o suplemento mais vendido do Brasil e ajuda a bater a proteína do dia de um jeito prático. O concentrado costuma ter o melhor custo por dose.", {"h": "Creatina"}, "Uma das mais estudadas e procuradas por quem treina força. Prefira a monohidratada pura e de marca com laudo.", {"h": "Acessórios"}, "Coqueteleira com compartimento leva o pó separado e mistura sem grumos. E o massageador tipo pistola virou febre no pós-treino."],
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
    intro: "Casa inteligente não precisa de reforma nem de muito dinheiro. Esses gadgets cabem no bolso e mudam a rotina.",
    body: [{"h": "O primeiro passo"}, "Lâmpada Wi-Fi colorida é o jeito mais simples de começar: troca no bocal, configura no app e já liga pelo celular ou por voz.", {"h": "No pulso"}, "Smartwatch com monitor de sono mostra notificações, conta passos e conta como foi sua noite. Os modelos de entrada já fazem bem o básico.", {"h": "Cinema e música"}, "Mini projetor transforma qualquer parede em tela. E uma caixa de som com assistente controla a casa por voz e toca música em qualquer cômodo."],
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
    intro: "Se você passou mais de cinco minutos no TikTok, já viu pelo menos um desses. A gente separou os utensílios de cozinha que mais aparecem nos vídeos e diz para quem cada um faz sentido.",
    body: [{"h": "Por que esses viralizaram"}, "Todos resolvem uma chatice real da cozinha em poucos segundos, e isso rende vídeo bom: picar cebola sem chorar, achar tudo na geladeira de primeira, ganhar espaço na pia.", {"h": "Como escolher sem errar"}, "Antes de comprar, meça. Organizador de geladeira e escorredor retrátil precisam caber no espaço que você tem. Na air fryer, pense em quantas pessoas comem em casa: 4 litros servem um casal, família pede 5 litros ou mais.", "No mini processador, prefira lâmina de inox e copo que pode ir na lava-louças. Facilita muito a limpeza, que é o que faz a gente usar todo dia."],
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
    intro: "Nem todo achado de tecnologia precisa custar caro. Esses acessórios de celular aparecem toda hora nas redes e resolvem problemas do dia a dia.",
    body: [{"h": "Bateria que não acaba"}, "O power bank magnético gruda atrás do celular e carrega sem fio. É a salvação de quem passa o dia na rua. Só confira se ele é compatível com o seu modelo.", {"h": "Mãos livres"}, "Suporte de mesa serve para chamada de vídeo, receita na cozinha e série no trabalho. Os de alumínio são mais firmes que os de plástico.", {"h": "Para quem grava conteúdo"}, "O ring light ajudou a criar metade dos vídeos virais que você já viu. Se for gravar em pé, escolha um tripé de pelo menos 1,6 metro."],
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
    intro: "Vídeo de organização é viciante, mas nem todo produto funciona fora da câmera. Esses fazem diferença de verdade, principalmente em apartamento pequeno.",
    body: [{"h": "Comece pelo armário"}, "Trocar cabides comuns pelos de veludo ultrafinos libera quase metade do espaço do cabideiro, e a roupa para de escorregar.", {"h": "Depois, as gavetas"}, "Divisórias ajustáveis acabam com a bagunça de meias, talheres e maquiagem. As de encaixe se adaptam a gavetas de vários tamanhos.", {"h": "O toque final"}, "Fita de LED com sensor de presença ilumina o armário sozinha quando você abre a porta, e instala sem furar a parede."],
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
    intro: "Fone Bluetooth é um dos itens mais procurados do Mercado Livre. Antes de escolher, vale saber o que olhar para não se arrepender.",
    body: [{"h": "Cancelamento de ruído ficou barato"}, "Há pouco tempo, ANC era coisa de fone caro. Hoje dá para achar intra-auriculares com cancelamento por bem menos, ótimos para ônibus, metrô e home office.", {"h": "O que conferir"}, "Olhe a bateria somando o estojo: 20 horas ou mais é um bom número. Para treino, procure resistência a suor e água, IP55 ou maior.", {"h": "Para quem corre"}, "Os fones de condução óssea deixam o ouvido livre para ouvir o trânsito. Viraram os queridinhos de quem corre e pedala na rua."],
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
