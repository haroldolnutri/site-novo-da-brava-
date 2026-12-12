/* ============================================================
   BRAVA CANECAS — página inicial (index.html)
   Banner, categorias, destaques, presentes, novidades e catálogo
   completo com busca, filtros, ordenação e "mostrar mais".
   ============================================================ */

(() => {
  Brava.init();
  const { esc, I, CFG, PRODUCTS, priceNum, byId, cardHtml, search, occasionProducts, categoryList } = Brava;
  const $ = (s) => document.querySelector(s);
  const PAGE = 24;

  /* ---------- ícones da faixa de confiança ---------- */
  $('#icoHeart').innerHTML = I.heart(false);
  $('#icoPen').innerHTML = I.pen;
  $('#icoGift').innerHTML = I.gift;
  $('#icoWa').innerHTML = I.wa;
  $('#statTotal').textContent = PRODUCTS.length;
  $('#artesLink').href = CFG.artesUrl;
  $('#ctaWa').href = Brava.waGeneric('Olá! Vi o catálogo da Brava Canecas e gostaria de ajuda para escolher meu presente.');
  $('#emptyWa').href = Brava.waGeneric('Olá! Não encontrei o que procurava no catálogo da Brava Canecas. Podem me ajudar?');

  /* ============================================================
     BANNER PRINCIPAL (vitrine rotativa)
     ============================================================ */
  const heroEl = $('#heroSlides');
  const badge = $('#heroBadge');
  const dots = $('#heroDots');
  const slides = CFG.hero || [];
  let cur = 0, timer = null;

  function initHero() {
    if (!slides.length) return;
    slides.slice(1).forEach((s, idx) => {
      const im = document.createElement('img');
      im.className = 'hero-slide';
      im.dataset.slideIndex = String(idx + 1);
      im.dataset.heroImage = s.image;
      im.src = Brava.img(s.image); im.alt = s.alt || '';
      im.loading = 'lazy'; im.decoding = 'async'; im.width = 1080; im.height = 1350;
      heroEl.appendChild(im);
    });
    const all = [...heroEl.querySelectorAll('.hero-slide')];
    dots.innerHTML = slides.length > 1 ? slides.map((s, i) => `<button type="button" class="${i ? '' : 'on'}" aria-label="Ver destaque ${i + 1}: ${esc(s.label || '')}" aria-current="${i ? 'false' : 'true'}"></button>`).join('') : '';
    const dotBtns = [...dots.querySelectorAll('button')];

    function show(i) {
      cur = (i + slides.length) % slides.length;
      all.forEach((el, k) => el.classList.toggle('on', k === cur));
      dotBtns.forEach((b, k) => { b.classList.toggle('on', k === cur); b.setAttribute('aria-current', String(k === cur)); });
      const s = slides[cur];
      const p = s.productId != null ? byId(s.productId) : null;
      badge.hidden = false;
      badge.href = p ? `produto.html?id=${p.id}` : (s.href || '#catalogo');
      badge.innerHTML = `<small>${esc(s.label || '')}</small>${p ? `<strong>${esc(p.name)}</strong><span>${esc(p.price)}</span>` : '<strong>Ver kits</strong>'}`;
    }
    function play() {
      stop();
      if (slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer = setInterval(() => show(cur + 1), 6500);
    }
    function stop() { clearInterval(timer); timer = null; }

    dotBtns.forEach((b, i) => { b.onclick = () => { show(i); play(); }; });
    const card = $('.hero-card');
    card.addEventListener('mouseenter', stop);
    card.addEventListener('mouseleave', play);
    card.addEventListener('focusin', stop);
    card.addEventListener('focusout', play);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
    show(0); play();
  }

  /* ============================================================
     SEÇÕES DA VITRINE
     ============================================================ */
  function renderCategories() {
    $('#catGrid').innerHTML = categoryList().map((c) => {
      const items = PRODUCTS.filter((p) => p.category === c);
      const conf = (CFG.categorias || {})[c] || {};
      const cover = byId(conf.capa) || items[0];
      const from = Math.min(...items.map((p) => priceNum(p.price)));
      const fromTxt = items.find((p) => priceNum(p.price) === from).price;
      return `
        <a class="cat-tile reveal" href="index.html?cat=${encodeURIComponent(c)}#catalogo">
          <img src="${Brava.img(cover.image)}" alt="" loading="lazy" decoding="async" width="600" height="750">
          <span class="cat-info">
            <strong>${esc(c)}</strong>
            <small>${esc(conf.texto || `${items.length} modelos`)}</small>
            <em>${items.length} modelos, a partir de ${esc(fromTxt)}</em>
          </span>
        </a>`;
    }).join('');
  }

  function renderRail(sel, list, badgeText) {
    const el = $(sel);
    el.innerHTML = list.map((p) => cardHtml(p, badgeText ? { badge: badgeText } : {})).join('');
  }

  let giftActive = (CFG.presentes || [])[0]?.id;
  function renderGifts() {
    const rules = CFG.presentes || [];
    if (!rules.length) { $('#presentes').hidden = true; return; }
    $('#giftTabs').innerHTML = rules.map((r) => `<button type="button" role="tab" class="chip ${r.id === giftActive ? 'on' : ''}" aria-selected="${r.id === giftActive}" data-gift="${r.id}">${esc(r.titulo)}</button>`).join('');
    const rule = rules.find((r) => r.id === giftActive) || rules[0];
    const list = occasionProducts(rule);
    $('#giftPanel').innerHTML = `
      <div class="gift-head">
        <p>${esc(rule.texto || '')}</p>
        <button type="button" class="link-more" data-gift-all="${rule.id}">Ver todos (${list.length})</button>
      </div>
      <div class="rail">${list.slice(0, 4).map((p) => cardHtml(p)).join('')}</div>`;
    Brava.reveal();
  }
  $('#giftTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-gift]');
    if (b) { giftActive = b.dataset.gift; renderGifts(); }
  });
  $('#giftPanel').addEventListener('click', (e) => {
    const b = e.target.closest('[data-gift-all]');
    if (b) route({ occasion: b.dataset.giftAll }, true);
  });

  /* ============================================================
     CATÁLOGO COMPLETO
     ============================================================ */
  const state = { cat: 'Todos', term: '', fav: false, faixa: '', occasion: '', sort: 'menor', touched: false, page: 1 };
  const faixas = CFG.faixasPreco || [];
  const q = $('#q'), sortSel = $('#sort'), faixaSel = $('#faixa');

  faixaSel.innerHTML = `<option value="">Todos os preços</option>${faixas.map((f, i) => `<option value="${i}">${esc(f[0])}</option>`).join('')}`;

  function readUrl(url) {
    const sp = url.searchParams;
    state.cat = sp.get('cat') && categoryList().includes(sp.get('cat')) ? sp.get('cat') : 'Todos';
    state.term = sp.get('q') || '';
    state.fav = sp.get('fav') === '1';
    state.faixa = sp.get('faixa') || '';
    state.occasion = sp.get('ocasiao') || '';
    state.sort = sp.get('ordem') || (state.term ? 'relevancia' : 'menor');
    state.touched = !!sp.get('ordem');
    state.page = 1;
    syncControls();
  }

  function writeUrl() {
    const sp = new URLSearchParams();
    if (state.cat !== 'Todos') sp.set('cat', state.cat);
    if (state.term) sp.set('q', state.term);
    if (state.fav) sp.set('fav', '1');
    if (state.faixa !== '') sp.set('faixa', state.faixa);
    if (state.occasion) sp.set('ocasiao', state.occasion);
    if (state.touched) sp.set('ordem', state.sort);
    const qs = sp.toString();
    history.replaceState(null, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`);
  }

  function syncControls() {
    q.value = state.term;
    $('#searchBox').classList.toggle('has-value', !!state.term);
    sortSel.value = state.sort;
    faixaSel.value = state.faixa;
  }

  /** aplica filtros vindos de links, busca e cartões de categoria */
  function route(patch, scroll) {
    Object.assign(state, { cat: 'Todos', term: '', fav: false, faixa: '', occasion: '', touched: false }, patch, { page: 1 });
    if (!state.touched) state.sort = state.term ? 'relevancia' : 'menor';
    syncControls();
    render();
    if (scroll) scrollToCatalog();
  }

  function scrollToCatalog() {
    $('#catalogo').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  function filtered() {
    let list;
    let order = null;
    if (state.term) {
      const res = search(state.term);
      list = res.items;
      order = new Map(list.map((p, i) => [p.id, i]));
    } else list = PRODUCTS.slice();

    if (state.cat !== 'Todos') list = list.filter((p) => p.category === state.cat);
    if (state.fav) list = list.filter((p) => Brava.isFavorite(p));
    if (state.faixa !== '' && faixas[state.faixa]) {
      const [, min, max] = faixas[state.faixa];
      list = list.filter((p) => { const v = priceNum(p.price); return v >= min && (max === Infinity ? true : v <= max); });
    }
    if (state.occasion) {
      const rule = (CFG.presentes || []).find((r) => r.id === state.occasion);
      if (rule) { const ids = new Set(occasionProducts(rule).map((p) => p.id)); list = list.filter((p) => ids.has(p.id)); }
    }

    const price = (p) => priceNum(p.price);
    const sorters = {
      menor: (a, b) => price(a) - price(b) || a.name.localeCompare(b.name, 'pt-BR'),
      maior: (a, b) => price(b) - price(a),
      novos: (a, b) => b.id - a.id,
      az: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
      relevancia: (a, b) => (order ? (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999) : price(a) - price(b)),
    };
    return list.sort(sorters[state.sort] || sorters.menor);
  }

  function renderChips() {
    const cats = ['Todos', ...categoryList()];
    const favN = Brava.getFavorites().size;
    $('#chips').innerHTML = cats.map((c) => `
      <button type="button" class="chip ${!state.fav && state.cat === c ? 'on' : ''}" data-cat="${esc(c)}" aria-pressed="${!state.fav && state.cat === c}">
        ${esc(c)} <span class="n">${c === 'Todos' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c).length}</span>
      </button>`).join('') + `
      <button type="button" class="chip chip-fav ${state.fav ? 'on' : ''}" data-favs aria-pressed="${state.fav}">${I.heart(state.fav)} Favoritos${favN ? ` <span class="n">${favN}</span>` : ''}</button>`;
  }

  function renderActive() {
    const pills = [];
    if (state.term) pills.push(['term', `Busca: ${state.term}`]);
    if (state.cat !== 'Todos' && !state.fav) pills.push(['cat', state.cat]);
    if (state.faixa !== '' && faixas[state.faixa]) pills.push(['faixa', faixas[state.faixa][0]]);
    if (state.occasion) { const r = (CFG.presentes || []).find((x) => x.id === state.occasion); if (r) pills.push(['occasion', `Presente: ${r.titulo}`]); }
    const el = $('#active');
    el.hidden = !pills.length;
    el.innerHTML = pills.map(([k, t]) => `<button type="button" class="pill" data-rm="${k}">${esc(t)}${I.close}<span class="sr">remover filtro</span></button>`).join('') +
      (pills.length > 1 ? '<button type="button" class="pill-clear" data-clear>Limpar tudo</button>' : '');
  }

  function render() {
    const list = filtered();
    const shown = list.slice(0, state.page * PAGE);
    $('#count').textContent = `${list.length} produto${list.length === 1 ? '' : 's'}${state.fav ? ' nos favoritos' : ''}`;
    $('#empty').hidden = !!list.length;
    $('#grid').innerHTML = shown.map((p) => cardHtml(p)).join('');
    const rest = list.length - shown.length;
    $('#moreWrap').hidden = rest <= 0;
    $('#moreBtn').textContent = `Mostrar mais ${Math.min(rest, PAGE)} de ${rest}`;
    renderChips();
    renderActive();
    writeUrl();
    Brava.reveal();
    $('#grid').querySelectorAll('.card').forEach((c, i) => { c.style.setProperty('--i', String(Math.min(i % PAGE, 8))); });
  }

  /* ---------- eventos do catálogo ---------- */
  $('#chips').addEventListener('click', (e) => {
    const c = e.target.closest('[data-cat]');
    const f = e.target.closest('[data-favs]');
    if (c) { state.cat = c.dataset.cat; state.fav = false; state.page = 1; render(); }
    if (f) { state.fav = !state.fav; state.page = 1; render(); }
  });
  $('#active').addEventListener('click', (e) => {
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      const k = rm.dataset.rm;
      if (k === 'term') { state.term = ''; q.value = ''; }
      if (k === 'cat') state.cat = 'Todos';
      if (k === 'faixa') { state.faixa = ''; faixaSel.value = ''; }
      if (k === 'occasion') state.occasion = '';
      if (!state.touched) state.sort = state.term ? 'relevancia' : 'menor';
      syncControls(); state.page = 1; render();
    }
    if (e.target.closest('[data-clear]')) route({});
  });
  q.addEventListener('input', () => {
    state.term = q.value.trim();
    if (!state.touched) state.sort = state.term ? 'relevancia' : 'menor';
    sortSel.value = state.sort;
    $('#searchBox').classList.toggle('has-value', !!q.value);
    state.page = 1;
    render();
  });
  $('#clearSearch').addEventListener('click', () => { q.value = ''; q.dispatchEvent(new Event('input')); q.focus(); });
  sortSel.addEventListener('change', () => { state.sort = sortSel.value; state.touched = true; state.page = 1; render(); });
  faixaSel.addEventListener('change', () => { state.faixa = faixaSel.value; state.page = 1; render(); });
  $('#resetFilters').addEventListener('click', () => route({}));
  $('#moreBtn').addEventListener('click', () => { state.page += 1; render(); });
  document.addEventListener('brava:fav', () => { renderChips(); if (state.fav) render(); });

  /* links internos para o catálogo não recarregam a página */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/(^|\/)(index\.html)?$/.test(url.pathname)) return;
    const raw = a.getAttribute('href') || '';
    if (!raw.includes('?') && !url.hash) return; // link simples para a página inicial
    e.preventDefault();
    if (raw.includes('?')) { readUrl(url); render(); }
    history.replaceState(null, '', location.pathname + location.search + url.hash);
    (url.hash ? $(url.hash) : document.body)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  document.addEventListener('brava:route', (e) => { readUrl(e.detail); render(); scrollToCatalog(); });

  /* ---------- dados estruturados da lista de produtos ---------- */
  Brava.setLd('ld-list', {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Catálogo Brava Canecas',
    itemListElement: PRODUCTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: Brava.productLd(p) })),
  });

  /* ---------- início ---------- */
  initHero();
  renderCategories();
  renderRail('#destGrid', (CFG.destaques || []).map(byId).filter(Boolean));
  renderRail('#newGrid', Brava.newestProducts(), 'Novo');
  renderGifts();
  readUrl(new URL(location.href));
  render();
  Brava.reveal();
  if (location.search && location.hash === '#catalogo') setTimeout(scrollToCatalog, 80);
})();
