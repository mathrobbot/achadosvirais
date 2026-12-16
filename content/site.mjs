// Configurações gerais do blog. Edite aqui nome, domínio e textos fixos.
export const site = {
  name: "Achados Virais",
  domain: "https://achadosvirais.com.br",
  tagline: "Os produtos que estão bombando, garimpados e explicados sem enrolação.",
  description:
    "Achados Virais reúne os produtos de casa, dia a dia e tecnologia que estão viralizando, com dicas honestas e links diretos para comprar no Mercado Livre.",
  instagram: "", // ex.: "https://instagram.com/achadosvirais"
  tiktok: "",
  email: "contato@achadosvirais.com.br",
  // Endereço que recebe os cadastros do alerta semanal (Formspree, Brevo, Google Apps Script...).
  // Vazio = o formulário funciona só como demonstração e não guarda nada.
  signupEndpoint: "",
};

// Categorias do blog. "slug" vira o endereço: achadosvirais.com.br/<slug>/
export const categories = [
  {
    slug: "casa",
    name: "Casa e dia a dia",
    image: "assets/img/cozinha-capa.jpg",
    intro:
      "Organização, cozinha, limpeza e pequenos truques que deixam a rotina mais fácil. Só coisa que viralizou por um bom motivo.",
  },
  {
    slug: "tecnologia",
    name: "Tecnologia",
    image: "assets/img/gadgets-capa.jpg",
    intro:
      "Gadgets, acessórios de celular, fones e casa inteligente. Os eletrônicos que todo mundo está comprando, explicados de forma simples.",
  },
  {
    slug: "games",
    name: "Games",
    image: "assets/img/games-capa.jpg",
    intro:
      "Lançamentos, consoles, controles e acessórios. O que está bombando entre quem joga, com as notícias da semana.",
  },
  {
    slug: "fitness",
    name: "Fitness",
    image: "assets/img/fitness-capa.jpg",
    intro:
      "Roupas de treino, suplementos e acessórios que bombam nos vídeos de academia.",
  },
];
