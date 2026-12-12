/* ============================================================
   BRAVA CANECAS — página de produto (produto.html?id=N)
   ============================================================ */

(() => {
  Brava.init();
  const { esc, I, CFG, PRODUCTS, priceNum, byId, cardHtml, isFavorite, waLink, toast } = Brava;

  const app = document.querySelector('#app');
  const id = Number(new URLSearchParams(location.search).get('id'));
  const p = byId(id);

  if (!p) {
    document.querySelector('.breadcrumb').hidden = true;
    app.innerHTML = `
      <div class="not-found">
        <h1>Produto não encontrado</h1>
        <p>Esse item pode ter saído do catálogo ou o link está incorreto.</p>
        <a class="btn btn-wa btn-lg" href="index.html#catalogo">Ver o catálogo</a>
      </div>`;
    document.title = 'Produto não encontrado | Brava Canecas';
    return;
  }

  /* ---------- SEO ---------- */
  const url = `${CFG.site}/produto.html?id=${p.id}`;
  const desc = `${p.name} por ${p.price}. ${p.category} da Brava Canecas, personalizado e feito à mão. Peça direto pelo WhatsApp.`;
  document.title = `${p.name} | Brava Canecas`;
  Brava.setMeta('meta[name="description"]', 'content', desc);
  Brava.setMeta('link[rel="canonical"]', 'href', url);
  Brava.setMeta('meta[property="og:title"]', 'content', `${p.name} | Brava Canecas`);
  Brava.setMeta('meta[property="og:description"]', 'content', desc);
  Brava.setMeta('meta[property="og:url"]', 'content', url);
  Brava.setMeta('meta[property="og:image"]', 'content', `${CFG.site}/${Brava.img(p.image)}`);
  Brava.setLd('ld-product', { '@context': 'https://schema.org', ...Brava.productLd(p) });
  Brava.setLd('ld-crumbs', {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Catálogo', item: `${CFG.site}/` },
      { '@type': 'ListItem', position: 2, name: p.category, item: `${CFG.site}/?cat=${encodeURIComponent(p.category)}` },
      { '@type': 'ListItem', position: 3, name: p.name, item: url },
    ],
  });

  const crumbCat = document.querySelector('#crumbCat');
  crumbCat.textContent = p.category;
  crumbCat.href = `index.html?cat=${encodeURIComponent(p.category)}#catalogo`;
  document.querySelector('#crumbName').textContent = p.name;

  /* ---------- relacionados: mesma categoria, preços mais próximos ---------- */
  const related = PRODUCTS
    .filter((x) => x.id !== p.id)
    .map((x) => ({ x, d: (x.category === p.category ? 0 : 1000) + Math.abs(priceNum(x.price) - priceNum(p.price)) }))
    .sort((a, b) => a.d - b.d).slice(0, 8).map((r) => r.x);

  const photos = [p.image, ...(p.gallery || [])];
  const fav = isFavorite(p);
  const chevron = I.down;

  app.innerHTML = `
    <div class="pd-grid">
      <div class="pd-media">
        <button class="pd-main" type="button" id="mainBtn" aria-label="Ampliar foto de ${esc(p.name)}">
          <img id="mainPhoto" src="${Brava.img(photos[0])}" alt="${esc(p.name)}" width="600" height="750" fetchpriority="high" decoding="async">
          <span class="qv-zoom">${I.zoom}Ampliar</span>
        </button>
        ${photos.length > 1 ? `<div class="thumbs" id="thumbs">${photos.map((f, i) => `<button type="button" class="thumb ${i ? '' : 'on'}" data-thumb="${i}" aria-label="Ver foto ${i + 1} de ${photos.length}"><img src="${Brava.img(f)}" alt="" loading="lazy" width="80" height="100"></button>`).join('')}</div>` : ''}
      </div>

      <div class="pd-info">
        <div class="pd-top">
          <a class="card-cat" href="index.html?cat=${encodeURIComponent(p.category)}#catalogo">${esc(p.category)}</a>
          <div class="pd-tools">
            <button class="icon-btn fav ${fav ? 'on' : ''}" type="button" data-fav="${p.id}" aria-pressed="${fav}" aria-label="Favoritar ${esc(p.name)}">${I.heart(fav)}</button>
            <button class="icon-btn" type="button" id="shareBtn" aria-label="Compartilhar produto">${I.share}</button>
          </div>
        </div>
        <h1>${esc(p.name)}</h1>
        <p class="pd-price"><strong>${esc(p.price)}</strong><span>valor unitário</span></p>

        ${p.description ? `<div class="pd-block"><h2 class="pd-h">O que acompanha</h2>${Brava.descListHtml(p)}</div>` : ''}
        ${Brava.tierTableHtml(p) ? `<div class="pd-block">${Brava.tierTableHtml(p)}</div>` : ''}

        <div class="pd-cta">
          <a class="btn btn-wa btn-lg" href="${waLink(p)}" target="_blank" rel="noopener">${I.wa}Pedir pelo WhatsApp</a>
          <a class="btn btn-line" href="${esc(CFG.artesUrl)}" target="_blank" rel="noopener">${I.art}Ver artes para personalizar</a>
        </div>
        ${Brava.personalizeHtml()}

        ${p.pageImage ? `
          <div class="source">
            <button class="source-toggle" id="sourceToggle" type="button" aria-expanded="false" aria-controls="sourceBody">
              Ver página antiga do catálogo (valores desatualizados) ${chevron}
            </button>
            <div class="source-body" id="sourceBody" hidden>
              <p class="note">Imagem de referência do catálogo antigo. Considere somente os preços exibidos nesta página.</p>
              <img src="${Brava.img(p.pageImage)}" alt="Página original do catálogo com ${esc(p.name)}" loading="lazy">
            </div>
          </div>` : ''}
      </div>
    </div>

    ${related.length ? `
      <section class="block related" aria-labelledby="t-rel">
        <header class="block-head"><h2 id="t-rel">Você também pode gostar</h2></header>
        <div class="rail">${related.map((x) => cardHtml(x)).join('')}</div>
      </section>` : ''}`;

  /* ---------- galeria e ampliação ---------- */
  const main = document.querySelector('#mainPhoto');
  let cur = 0;
  document.querySelectorAll('[data-thumb]').forEach((b) => {
    b.addEventListener('click', () => {
      cur = Number(b.dataset.thumb);
      main.src = Brava.img(photos[cur]);
      document.querySelectorAll('#thumbs .thumb').forEach((x) => x.classList.toggle('on', x === b));
    });
  });
  document.querySelector('#mainBtn').addEventListener('click', () => Brava.openLightbox(photos.map(Brava.img), cur, p.name));

  document.querySelector('#shareBtn').addEventListener('click', () => Brava.shareOrCopy(p.name, url));

  const toggle = document.querySelector('#sourceToggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      document.querySelector('#sourceBody').hidden = open;
    });
  }

  /* ---------- barra de pedido fixa no celular ---------- */
  const bar = document.querySelector('#mobileCta');
  bar.hidden = false;
  bar.innerHTML = `
    <div><span>valor unitário</span><strong>${esc(p.price)}</strong></div>
    <a class="btn btn-wa btn-lg" href="${waLink(p)}" target="_blank" rel="noopener">${I.wa}Pedir pelo WhatsApp</a>`;
})();
