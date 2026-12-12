/* ============================================================
   BRAVA CANECAS — configurações da vitrine
   Edite este arquivo para mudar destaques, categorias e sugestões
   de presentes SEM mexer em HTML, CSS ou nos produtos (products.js).
   Os números abaixo são os "id" dos produtos em products.js.
   ============================================================ */
window.CATALOG_CONFIG = {
  site: 'https://www.bravacanecas.com.br',

  // Link do catálogo de artes (Canva) usado para personalização
  artesUrl: 'https://canva.link/ahxp8y3r3so7f2g',

  // Banner principal: fotos em assets/. Use productId OU href.
  hero: [
    { image: 'hero-fundo-cafe.webp',   alt: 'Kit Café Meu Momento aberto, com xícara personalizada, coador de inox e base de madeira', label: 'Kit em destaque', productId: 72 },
    { image: 'hero-caneca-frase.webp', alt: 'Mão segurando uma caneca de cerâmica com frase personalizada', label: 'Caneca com a sua frase', productId: 71 },
    { image: 'hero-amigas-irmas.webp', alt: 'Kit presente com caneca e laço dentro de uma necessaire transparente', label: 'Kits na necessaire', href: 'index.html?q=necessaire#catalogo' },
  ],

  // Ordem dos botões de categoria (as que não estiverem aqui entram no fim)
  ordemCategorias: ['Kits Casal', 'Xícaras & Kits', 'Canecas & Kits', 'Decoração e Papelaria'],

  // Foto de capa de cada categoria (id de um produto) e texto curto
  categorias: {
    'Kits Casal':            { capa: 63, texto: 'Presentes para dois' },
    'Xícaras & Kits':        { capa: 55, texto: 'Xícaras, pires e caixas' },
    'Canecas & Kits':        { capa: 34, texto: 'Canecas com mimos' },
    'Decoração e Papelaria': { capa: 1,  texto: 'Pequenos detalhes' },
  },

  // Produtos em destaque (ordem de exibição)
  destaques: [61, 36, 55, 53, 34, 60, 63, 72],

  // Novidades: { ultimos: N } mostra os N últimos cadastrados,
  // ou liste os ids: { ids: [72, 71, 70] }
  novidades: { ultimos: 4 },

  // Sugestões de presentes. Cada regra pode usar:
  // categoria, maxPreco, busca (lista de palavras; vale qualquer uma)
  presentes: [
    { id: 'ate50',  titulo: 'Até R$ 50',        texto: 'Lembranças que cabem em qualquer orçamento', maxPreco: 50 },
    { id: 'casal',  titulo: 'Para casais',      texto: 'Kits para dois, prontos para presentear',    categoria: 'Kits Casal' },
    { id: 'cafe',   titulo: 'Para o café',      texto: 'Para quem ama uma pausa com café',           busca: ['café', 'coador'] },
    { id: 'doces',  titulo: 'Com doces',        texto: 'Chocolates e biscoito amanteigado',          busca: ['chocolate', 'amanteigado', 'biscoito'] },
    { id: 'fotos',  titulo: 'Com fotos',        texto: 'Porta-retrato e polaroids para guardar',     busca: ['foto', 'retrato', 'polaroid'] },
  ],

  // Buscas rápidas exibidas na busca do topo
  buscasPopulares: ['casal', 'café', 'chocolate', 'foto', 'até 50'],

  // Faixas de preço do filtro: [rótulo, mínimo, máximo]
  faixasPreco: [
    ['Até R$ 50', 0, 50],
    ['R$ 50 a R$ 80', 50, 80],
    ['R$ 80 a R$ 120', 80, 120],
    ['Acima de R$ 120', 120, Infinity],
  ],
};
