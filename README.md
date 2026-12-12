# Brava Canecas — Catálogo digital (versão 3.0)

Site estático (HTML, CSS e JavaScript puros), pronto para GitHub Pages.
Domínio: `www.bravacanecas.com.br` (arquivo `CNAME`).

## Arquivos
| Arquivo | Para que serve |
|---|---|
| `index.html` | Página inicial: banner, categorias, destaques, presentes, novidades, catálogo completo e como pedir |
| `produto.html` | Página de cada produto (`produto.html?id=N`) |
| `products.js` | **Produtos e preços.** É o único arquivo a editar para mudar o catálogo |
| `config.js` | **Vitrine:** banner, destaques, sugestões de presente, categorias, faixas de preço |
| `site.js` | Núcleo: busca inteligente, cartões, visão rápida, ampliação de fotos, menu, favoritos |
| `app.js` / `product.js` | Lógica da página inicial / da página de produto |
| `styles.css` | Todo o visual (mobile first) |
| `tools/gerar-sitemap.js` | Gera o `sitemap.xml` (rode após adicionar produtos) |
| `assets/` | Fotos |

## Adicionar ou mudar um produto
1. Coloque a foto em `assets/` (de preferência `.webp`, 600 px de largura).
2. Em `products.js`, copie um produto existente, troque `id` (número novo, nunca repetido), `name`, `price`, `category`, `image`, `tiers` (preços por quantidade) e `description`. `gallery` (fotos extras) é opcional.
3. Ele aparece sozinho no catálogo, na busca e nas **Novidades** (as 4 últimas ids).
4. Opcional: rode `node tools/gerar-sitemap.js` para atualizar o `sitemap.xml`.

## Mudar a vitrine (`config.js`)
- `hero`: fotos do banner (uma por linha, com `productId` ou `href`).
- `destaques`: ids dos produtos em destaque, na ordem desejada.
- `novidades`: `{ ultimos: 4 }` ou `{ ids: [72, 71] }`.
- `presentes`: sugestões por ocasião (`maxPreco`, `categoria` ou `busca` por palavras).
- `categorias` e `ordemCategorias`: foto de capa e ordem dos botões.
- `artesUrl`: link do catálogo de artes (Canva).

## Recursos
- Busca inteligente: ignora acentos, entende sinônimos (casal = namorados, café = coador), tolera erros de digitação e entende preço ("até 50", "acima de 100").
- Filtros por categoria, faixa de preço, favoritos e sugestões de presente; ordenação (padrão: menor preço).
- Visão rápida de cada produto e ampliação das fotos (zoom e deslizar).
- Favoritos salvos no navegador do cliente (os já salvos continuam valendo).
- Pedido pelo WhatsApp com mensagem pronta, em todos os cartões e páginas.
- SEO: títulos e descrições por produto, dados estruturados (schema.org), `sitemap.xml` e `robots.txt`.
- Acessibilidade: navegação por teclado, foco visível, leitores de tela, respeita "reduzir movimento".

## Publicação
Envie todo o conteúdo para a raiz do repositório e ative o GitHub Pages (branch principal, pasta raiz).
Ao alterar `styles.css`, `site.js` etc., aumente o número depois de `?v=` nos arquivos `.html` para o navegador baixar a versão nova.
