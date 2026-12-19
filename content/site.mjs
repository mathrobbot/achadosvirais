// Configurações gerais do blog. Edite aqui nome, domínio e textos fixos.
export const site = {
  name: "Achados Virais",
  domain: "https://achadosvirais.com.br",
  tagline: "Os produtos que estão bombando, garimpados e explicados sem enrolação.",
  description:
    "Achados Virais reúne os produtos de casa, dia a dia e tecnologia que estão viralizando, com dicas honestas e links diretos para comprar no Mercado Livre.",
  // Redes sociais: cole o endereço completo do perfil. Vazio = o link não aparece no site.
  instagram: "", // ex.: "https://instagram.com/achadosvirais"
  tiktok: "", // ex.: "https://www.tiktok.com/@achadosvirais"
  youtube: "", // ex.: "https://www.youtube.com/@achadosvirais"
  pinterest: "", // ex.: "https://br.pinterest.com/achadosvirais"
  // Link de convite do Canal do WhatsApp (ex.: "https://whatsapp.com/channel/0029Va...").
  // Preenchido = botão "Ofertas no WhatsApp" no rodapé, na página de alertas e no fim dos posts.
  whatsappCanal: "",
  // GoatCounter (estatística sem cookies): só o código da conta, ex.: "achadosvirais"
  // para achadosvirais.goatcounter.com. Preenchido = conta visitas e cliques em "Compre aqui".
  goatcounter: "",
  email: "contato@achadosvirais.com.br",
  // Endereço que recebe os cadastros do alerta semanal (Formspree, Brevo, Google Apps Script...).
  // Brevo: cole o endereço do formulário (https://xxxx.sibforms.com/serve/...), o site manda os campos no formato do Brevo.
  // Vazio = o formulário funciona só como demonstração e não guarda nada.
  signupEndpoint: "",
  // Nome do serviço de e-mail/WhatsApp que guarda os cadastros (ex.: "Brevo"). Aparece na política de privacidade.
  newsletterServico: "",
  // Ferramenta de estatística de visitas. Vazio = o site não usa nenhuma (e não precisa de banner de cookies).
  estatistica: "",
};

// Categorias do blog. "slug" vira o endereço: achadosvirais.com.br/<slug>/
export const categories = [
  {
    slug: "casa",
    name: "Casa",
    image: "assets/img/cozinha-capa.jpg",
    intro:
      "Cozinha, organização, limpeza e decoração. Os achados para a casa que viralizaram por um bom motivo.",
  },
  {
    slug: "dia-a-dia",
    name: "Dia a dia",
    image: "assets/img/dia-a-dia-capa.jpg",
    intro:
      "Cuidados pessoais, bolsas, garrafas e pequenos itens que facilitam a rotina de quem vive correndo.",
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
  {
    slug: "moda",
    name: "Moda",
    image: "assets/img/moda-capa.jpg",
    intro:
      "Roupas, tênis, bolsas e acessórios que estão em alta nas redes e entre os mais vendidos do Brasil.",
  },
  {
    slug: "beleza",
    name: "Beleza",
    image: "",
    intro:
      "Maquiagem, skincare, cabelo e perfumes que viralizaram nos vídeos de rotina e resenha.",
  },
  {
    slug: "pets",
    name: "Pets",
    image: "assets/img/pets-capa.jpg",
    intro:
      "Brinquedos, camas, comedouros e acessórios que os donos de cães e gatos estão comprando.",
  },
  {
    slug: "ferramentas",
    name: "Ferramentas",
    image: "assets/img/ferramentas-capa.jpg",
    intro:
      "Parafusadeiras, kits de ferramentas e utilidades para quem gosta de resolver as coisas em casa.",
  },
];
