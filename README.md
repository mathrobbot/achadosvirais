# Achados Virais

Blog estático de achadinhos virais (achadosvirais.com.br).

- Posts e produtos: `content/posts.mjs` (campos `link`, `image`, `video`)
- Configurações: `content/site.mjs` (inclui `signupEndpoint` do formulário de alertas)
- Fotos: `assets/img/` (créditos e licenças em `assets/img/creditos.json`)
- Gerar localmente: `node build.mjs` (saída em `dist/`)

Cada push na branch `main` publica o site pelo GitHub Pages.
