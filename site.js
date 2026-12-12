/* ============================================================
   BRAVA CANECAS — núcleo compartilhado
   Usado por index.html (app.js) e produto.html (product.js):
   dados, favoritos, busca, cartões, visão rápida, ampliação de
   fotos, cabeçalho, menu, rodapé e botão do WhatsApp.
   ============================================================ */

const Brava = (() => {
  const CFG = window.CATALOG_CONFIG || {};
  const PRODUCTS = window.PRODUCTS || [];
  const FAV_KEY = 'brava_favoritos';
  const IS_HOME = document.body.dataset.page === 'home';

  /* ---------- utilitários ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const priceNum = (s) => Number(String(s).replace(/[^\d,]/g, '').replace(',', '.')) || 0;
  const byId = (id) => PRODUCTS.find((p) => p.id === Number(id));
  const img = (f) => `assets/${f}`;
  const idOf = (p) => p.name; // mantém os favoritos já salvos pelos clientes

  /* ---------- favoritos ---------- */
  function getFavorites() {
    try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]')); } catch { return new Set(); }
  }
  function saveFavorites(set) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...set])); } catch { /* sem armazenamento */ }
  }
  const isFavorite = (p) => getFavorites().has(idOf(p));
  function toggleFavorite(p) {
    const favs = getFavorites();
    const id = idOf(p);
    const was = favs.has(id);
    was ? favs.delete(id) : favs.add(id);
    saveFavorites(favs);
    document.dispatchEvent(new CustomEvent('brava:fav'));
    return !was;
  }

  /* ---------- WhatsApp ---------- */
  const waMessage = (p) => `Olá! 😊 Vi o catálogo da Brava Canecas e gostaria de pedir: ${p.name} (${p.price}). Poderia me passar mais informações?`;
  const waLink = (p) => `https://wa.me/${window.WA}?text=${encodeURIComponent(waMessage(p))}`;
  const waGeneric = (text) => `https://wa.me/${window.WA}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

  /* ---------- faixas de preço por quantidade ---------- */
  function dedupeTiers(tiers) {
    if (!tiers || !tiers.length) return [];
    const map = new Map();
    tiers.forEach((t) => {
      const cur = map.get(t.qty);
      if (!cur || priceNum(t.price) < priceNum(cur.price)) map.set(t.qty, t);
    });
    return [...map.values()].sort((a, b) => a.qty - b.qty);
  }
  const qtyTiers = (p) => dedupeTiers(p.tiers);
  const discountPct = (p, tier) => {
    const base = priceNum(p.price);
    const v = priceNum(tier.price);
    return base && v < base ? Math.round((1 - v / base) * 100) : 0;
  };
  function bestDeal(p) {
    const tiers = qtyTiers(p);
    if (!tiers.length) return null;
    const t = tiers.reduce((m, x) => (priceNum(x.price) < priceNum(m.price) ? x : m), tiers[0]);
    const off = discountPct(p, t);
    return off ? { tier: t, off } : null;
  }
  const tierLabel = (t) => t.label || `A partir de ${t.qty} peças`;

  /* ---------- ícones ---------- */
  const I = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm5.7 14.2c-.2.6-1.4 1.2-2 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5.2.6.7 1.9.8 2 .1.2.1.4 0 .6-.6 1.2-1.2 1.1-.6 2 .9 1.6 1.7 2.1 3.1 2.8.2.1.4.1.5-.1.2-.2.7-.8.9-1.1.2-.3.4-.2.6-.1.2.1 1.5.7 1.8.9.3.1.5.2.5.4.1.2.1.7-.1 1.2Z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    heart: (f) => `<svg viewBox="0 0 24 24" fill="${f ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7.5-4.6-10-9.1C.5 8.4 2.3 5 5.8 5c2 0 3.4 1 6.2 3.8C14.8 6 16.2 5 18.2 5c3.5 0 5.3 3.4 3.8 6.9C19.5 16.4 12 21 12 21Z"/></svg>`,
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-3.9M8.6 13.5l6.8 3.9"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    art: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="1.6"/><path d="M3 12h18M12 8v13"/><path d="M7.5 8c-1.4 0-2.5-1.1-2.5-2.5S6.1 3 7.5 3 10 5 12 8c2-3 3.5-5 4.5-5S19 4.1 19 5.5 17.9 8 16.5 8"/></svg>',
    gem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9Z"/><path d="M2 9h20M9 3 7 9l5 12 5-12-2-6"/></svg>',
  };

  /* ---------- aviso rápido (toast) ---------- */
  function toast(msg, icon) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.innerHTML = `${icon || I.check}<span>${esc(msg)}</span>`;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function shareOrCopy(title, url) {
    if (navigator.share) navigator.share({ title, url }).catch(() => {});
    else navigator.clipboard?.writeText(url).then(() => toast('Link copiado!'));
  }

  /* ============================================================
     BUSCA INTELIGENTE
     - ignora acentos e maiúsculas
     - entende sinônimos (casal = namorados, café = coador...)
     - tolera pequenos erros de digitação
     - entende faixas de preço ("até 50", "acima de 100")
     ============================================================ */
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9$\s]/g, ' ').replace(/\s+/g, ' ').trim();

  const SYNONYMS = [
    ['caneca', 'canecas', 'mug', 'mugs'],
    ['xicara', 'xicaras', 'chicara'],
    ['casal', 'casais', 'namorados', 'namorado', 'namorada', 'noivos', 'dupla', 'duplo'],
    ['cafe', 'coador', 'sache', 'coffee'],
    ['chocolate', 'chocolates', 'bombom', 'bombons', 'bom', 'doce', 'doces'],
    ['biscoito', 'biscoitos', 'amanteigado', 'bolacha'],
    ['foto', 'fotos', 'retrato', 'polaroid', 'polaroids'],
    ['caixa', 'caixinha', 'mdf', 'rustica', 'rustico'],
    ['necessaire', 'bolsinha', 'bolsa'],
    ['bloco', 'bloquinho', 'caderno', 'anotacoes'],
    ['presente', 'presentes', 'kit', 'kits', 'lembranca', 'lembrancinha'],
    ['pires', 'prato'],
    ['torre', 'suporte', 'inox'],
    ['convite', 'cartao'],
  ];
  const synMap = new Map();
  SYNONYMS.forEach((g) => g.forEach((w) => synMap.set(w, g)));
  const STOP = new Set(['de', 'do', 'da', 'dos', 'das', 'para', 'com', 'e', 'o', 'a', 'um', 'uma', 'em', 'no', 'na', 'pra']);

  function lev1(a, b) { // distância de edição <= 1?
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, diff = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++diff > 1) return false;
      if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
    }
    return diff + (a.length - i) + (b.length - j) <= 1;
  }

  let indexCache = null;
  function buildIndex() {
    if (indexCache && indexCache.size === PRODUCTS.length) return indexCache.items;
    const items = PRODUCTS.map((p) => {
      const name = norm(p.name), cat = norm(p.category), desc = norm(p.description);
      return { p, name, cat, desc, words: new Set(`${name} ${cat} ${desc}`.split(' ').filter(Boolean)) };
    });
    indexCache = { size: PRODUCTS.length, items };
    return items;
  }

  function parsePrice(q) {
    let max = null, min = null, rest = q;
    rest = rest.replace(/\b(ate|menos de|abaixo de|maximo|max)\s*(?:r\$?)?\s*(\d+)/g, (_, __, n) => { max = Number(n); return ' '; });
    rest = rest.replace(/\b(acima de|mais de|a partir de|minimo|min)\s*(?:r\$?)?\s*(\d+)/g, (_, __, n) => { min = Number(n); return ' '; });
    return { max, min, rest: rest.replace(/\s+/g, ' ').trim() };
  }

  function scoreToken(it, t) {
    const forms = synMap.get(t) || [t];
    let best = 0;
    for (const f of forms) {
      const own = f === t ? 1 : 0.7;
      if (it.name.split(' ').some((w) => w.startsWith(f))) best = Math.max(best, 10 * own);
      else if (it.name.includes(f)) best = Math.max(best, 6 * own);
      if (it.cat.includes(f)) best = Math.max(best, 4 * own);
      if (it.desc.includes(f)) best = Math.max(best, 2 * own);
    }
    if (!best && t.length >= 4) {
      for (const w of it.words) { if (lev1(t, w) || (w.length > 4 && lev1(t, w.slice(0, t.length)))) { best = 1.5; break; } }
    }
    return best;
  }

  /** @returns {{items: object[], max: number|null, min: number|null, tokens: string[]}} */
  function search(query) {
    const q = norm(query);
    const { max, min, rest } = parsePrice(q);
    const tokens = rest.split(' ').filter((t) => t && !STOP.has(t));
    let list = buildIndex().map((it) => {
      let total = 0;
      for (const t of tokens) {
        const s = scoreToken(it, t);
        if (!s) return null;
        total += s;
      }
      if (tokens.length > 1 && it.name.includes(tokens.join(' '))) total += 8;
      return { p: it.p, score: total };
    }).filter(Boolean);
    list = list.filter(({ p }) => {
      const v = priceNum(p.price);
      return (max == null || v <= max) && (min == null || v >= min);
    });
    let partial = false;
    if (!list.length && tokens.length > 1) {
      partial = true;
      list = buildIndex().map((it) => {
        const total = tokens.reduce((s, t) => s + scoreToken(it, t), 0);
        return total ? { p: it.p, score: total } : null;
      }).filter(Boolean).filter(({ p }) => {
        const v = priceNum(p.price);
        return (max == null || v <= max) && (min == null || v >= min);
      });
    }
    list.sort((a, b) => b.score - a.score || priceNum(a.p.price) - priceNum(b.p.price));
    return { items: list.map((x) => x.p), max, min, tokens, partial };
  }

  /* ---------- regras de presentes / ocasiões ---------- */
  function occasionProducts(rule) {
    let list = PRODUCTS.slice();
    if (rule.categoria) list = list.filter((p) => p.category === rule.categoria);
    if (rule.maxPreco != null) list = list.filter((p) => priceNum(p.price) <= rule.maxPreco);
    if (rule.busca && rule.busca.length) {
      const ids = new Set();
      rule.busca.forEach((term) => search(term).items.forEach((p) => ids.add(p.id)));
      list = list.filter((p) => ids.has(p.id));
    }
    return list.sort((a, b) => priceNum(a.price) - priceNum(b.price));
  }

  /* ---------- listas derivadas da configuração ---------- */
  function categoryList() {
    const found = [...new Set(PRODUCTS.map((p) => p.category))];
    const order = CFG.ordemCategorias || [];
    return [...order.filter((c) => found.includes(c)), ...found.filter((c) => !order.includes(c))];
  }
  function newestProducts() {
    const n = CFG.novidades || { ultimos: 4 };
    if (n.ids) return n.ids.map(byId).filter(Boolean);
    return PRODUCTS.slice().sort((a, b) => b.id - a.id).slice(0, n.ultimos || 4);
  }
  const isNew = (p) => newestProducts().some((x) => x.id === p.id);

  /* ---------- peças de interface reutilizáveis ---------- */
  function descItems(p) {
    return String(p.description || '').split('·').map((s) => s.trim()).filter(Boolean);
  }

  function cardHtml(p, opts = {}) {
    const fav = isFavorite(p);
    const deal = bestDeal(p);
    const badge = opts.badge || (isNew(p) ? 'Novo' : '');
    return `
      <article class="card" data-card="${p.id}">
        <div class="card-media">
          <button class="card-open" type="button" data-open="${p.id}" aria-haspopup="dialog" aria-label="Ver detalhes de ${esc(p.name)}">
            <img src="${img(p.image)}" alt="${esc(p.name)}" loading="lazy" decoding="async" width="600" height="750">
            <span class="card-peek">${I.zoom}Ver de perto</span>
          </button>
          ${badge ? `<span class="badge">${esc(badge)}</span>` : ''}
          <button class="fav ${fav ? 'on' : ''}" type="button" data-fav="${p.id}" aria-pressed="${fav}" aria-label="Favoritar ${esc(p.name)}">${I.heart(fav)}</button>
        </div>
        <div class="card-body">
          <p class="card-cat">${esc(p.category)}</p>
          <h3 class="card-title"><a href="produto.html?id=${p.id}">${esc(p.name)}</a></h3>
          <p class="card-price"><strong>${esc(p.price)}</strong><span>unidade</span></p>
          ${deal ? `<p class="card-deal"><span class="off">-${deal.off}%</span>${esc(deal.tier.price)} <em>${esc(tierLabel(deal.tier).toLowerCase())}</em></p>` : '<p class="card-deal none"></p>'}
          <a class="btn btn-wa" href="${waLink(p)}" target="_blank" rel="noopener">${I.wa}Pedir<span class="long"> pelo WhatsApp</span></a>
        </div>
      </article>`;
  }

  function tierTableHtml(p) {
    const tiers = qtyTiers(p);
    if (!tiers.length) return '';
    return `
      <div class="tiers" aria-label="Preço por quantidade">
        <div class="tiers-head">Preço por quantidade</div>
        <div class="tier"><span>1 unidade</span><strong>${esc(p.price)}</strong></div>
        ${tiers.map((t, i) => {
          const off = discountPct(p, t);
          return `<div class="tier ${i === tiers.length - 1 && tiers.length > 1 ? 'best' : ''}"><span>${esc(tierLabel(t))}${off ? ` <em class="off">-${off}%</em>` : ''}</span><strong>${esc(t.price)}</strong></div>`;
        }).join('')}
        <p class="tiers-note">Desconto por quantidade válido para pagamento via Pix.</p>
      </div>`;
  }

  function descListHtml(p) {
    const items = descItems(p);
    if (!items.length) return '';
    return `<ul class="kit-list" aria-label="O que acompanha">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
  }

  function personalizeHtml() {
    return `
      <div class="personalize">
        <h4>Como personalizar</h4>
        <ol>
          <li>Escolha a arte no <a href="${esc(CFG.artesUrl)}" target="_blank" rel="noopener">catálogo de artes</a>, ou conte sua ideia.</li>
          <li>Chame no WhatsApp com nome, frase ou foto.</li>
          <li>Aprove a arte e combine prazo e pagamento.</li>
        </ol>
      </div>`;
  }

  /* ---------- diálogos (visão rápida e ampliação) ---------- */
  const lockScroll = (on) => document.documentElement.classList.toggle('has-dialog', on);

  function makeDialog(id, cls) {
    let d = document.getElementById(id);
    if (!d) {
      d = document.createElement('dialog');
      d.id = id;
      d.className = cls;
      document.body.appendChild(d);
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
      d.addEventListener('close', () => { if (!document.querySelector('dialog[open]')) lockScroll(false); });
    }
    return d;
  }
  function showDialog(d) {
    if (!d.open) d.showModal();
    lockScroll(true);
  }

  /* ampliação de fotos */
  const lb = { images: [], i: 0, alt: '', zoomed: false };
  function openLightbox(images, index = 0, alt = '') {
    lb.images = images; lb.i = index; lb.alt = alt; lb.zoomed = false;
    const d = makeDialog('lightbox', 'lightbox');
    d.setAttribute('aria-label', `Foto ampliada de ${alt}`);
    d.innerHTML = `
      <button class="dlg-close" type="button" data-close aria-label="Fechar foto">${I.close}</button>
      ${images.length > 1 ? `<button class="lb-nav prev" type="button" data-lb="-1" aria-label="Foto anterior">${I.left}</button><button class="lb-nav next" type="button" data-lb="1" aria-label="Próxima foto">${I.right}</button>` : ''}
      <div class="lb-stage" id="lbStage"><img id="lbImg" alt=""></div>
      <p class="lb-count" id="lbCount" aria-live="polite"></p>`;
    d.querySelector('[data-close]').onclick = () => d.close();
    d.querySelectorAll('[data-lb]').forEach((b) => { b.onclick = () => lbGo(Number(b.dataset.lb)); });
    const stage = d.querySelector('#lbStage');
    const im = d.querySelector('#lbImg');
    im.onclick = (e) => {
      lb.zoomed = !lb.zoomed;
      stage.classList.toggle('zoomed', lb.zoomed);
      if (lb.zoomed) {
        const r = im.getBoundingClientRect();
        requestAnimationFrame(() => {
          stage.scrollLeft = (e.clientX - r.left) / r.width * stage.scrollWidth - stage.clientWidth / 2;
          stage.scrollTop = (e.clientY - r.top) / r.height * stage.scrollHeight - stage.clientHeight / 2;
        });
      }
    };
    let sx = null;
    stage.addEventListener('pointerdown', (e) => { sx = lb.zoomed ? null : e.clientX; });
    stage.addEventListener('pointerup', (e) => {
      if (sx != null && Math.abs(e.clientX - sx) > 60) lbGo(e.clientX < sx ? 1 : -1);
      sx = null;
    });
    d.onkeydown = (e) => {
      if (e.key === 'ArrowLeft') lbGo(-1);
      if (e.key === 'ArrowRight') lbGo(1);
    };
    lbShow();
    showDialog(d);
  }
  function lbGo(step) {
    if (lb.images.length < 2) return;
    lb.i = (lb.i + step + lb.images.length) % lb.images.length;
    lb.zoomed = false;
    lbShow();
  }
  function lbShow() {
    const d = document.getElementById('lightbox');
    const im = d.querySelector('#lbImg');
    d.querySelector('#lbStage').classList.remove('zoomed');
    im.src = lb.images[lb.i];
    im.alt = `${lb.alt}, foto ${lb.i + 1} de ${lb.images.length}`;
    d.querySelector('#lbCount').textContent = lb.images.length > 1 ? `${lb.i + 1} / ${lb.images.length}` : '';
  }

  /* visão rápida do produto */
  function openQuickView(p) {
    const d = makeDialog('quickview', 'qv');
    const photos = [p.image, ...(p.gallery || [])];
    const fav = isFavorite(p);
    d.setAttribute('aria-labelledby', 'qvTitle');
    d.innerHTML = `
      <button class="dlg-close" type="button" data-close aria-label="Fechar">${I.close}</button>
      <div class="qv-grid">
        <div class="qv-media">
          <button class="qv-main" type="button" data-zoom aria-label="Ampliar foto">
            <img id="qvImg" src="${img(photos[0])}" alt="${esc(p.name)}">
            <span class="qv-zoom">${I.zoom}Ampliar</span>
          </button>
          ${photos.length > 1 ? `<div class="thumbs">${photos.map((f, i) => `<button type="button" class="thumb ${i ? '' : 'on'}" data-thumb="${i}" aria-label="Ver foto ${i + 1}"><img src="${img(f)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        </div>
        <div class="qv-info">
          <p class="card-cat">${esc(p.category)}</p>
          <h2 id="qvTitle">${esc(p.name)}</h2>
          <p class="qv-price"><strong>${esc(p.price)}</strong><span>valor unitário</span></p>
          ${descListHtml(p)}
          ${tierTableHtml(p)}
          <div class="qv-actions">
            <a class="btn btn-wa btn-lg" href="${waLink(p)}" target="_blank" rel="noopener">${I.wa}Pedir pelo WhatsApp</a>
            <a class="btn btn-line" href="produto.html?id=${p.id}">Ver página completa</a>
            <button class="btn btn-icon fav ${fav ? 'on' : ''}" type="button" data-fav="${p.id}" aria-pressed="${fav}" aria-label="Favoritar ${esc(p.name)}">${I.heart(fav)}</button>
          </div>
        </div>
      </div>`;
    d.querySelector('[data-close]').onclick = () => d.close();
    const main = d.querySelector('#qvImg');
    let cur = 0;
    d.querySelectorAll('[data-thumb]').forEach((b) => {
      b.onclick = () => {
        cur = Number(b.dataset.thumb);
        main.src = img(photos[cur]);
        d.querySelectorAll('.thumb').forEach((x) => x.classList.toggle('on', x === b));
      };
    });
    d.querySelector('[data-zoom]').onclick = () => openLightbox(photos.map(img), cur, p.name);
    d.scrollTop = 0;
    showDialog(d);
  }

  /* ---------- busca no topo ---------- */
  function openSearch(initial = '') {
    const d = makeDialog('searchDialog', 'search-dialog');
    if (!d.dataset.ready) {
      d.dataset.ready = '1';
      d.setAttribute('aria-label', 'Buscar produtos');
      d.innerHTML = `
        <div class="sd-box">
          <form class="sd-form" role="search" id="sdForm">
            ${I.search}
            <input id="sdInput" type="search" placeholder="Buscar: casal, café, chocolate, até 50..." autocomplete="off" enterkeyhint="search" aria-label="Buscar produtos">
            <button class="icon-btn" type="button" data-close aria-label="Fechar busca">${I.close}</button>
          </form>
          <div class="sd-body" id="sdBody" aria-live="polite"></div>
        </div>`;
      const input = d.querySelector('#sdInput');
      d.querySelector('[data-close]').onclick = () => d.close();
      input.addEventListener('input', () => renderSearch(input.value));
      d.querySelector('#sdForm').addEventListener('submit', (e) => {
        e.preventDefault();
        goCatalog({ q: input.value.trim() });
      });
    }
    const input = d.querySelector('#sdInput');
    input.value = initial;
    renderSearch(initial);
    showDialog(d);
    setTimeout(() => input.focus(), 30);
  }

  function renderSearch(value) {
    const body = document.getElementById('sdBody');
    const q = value.trim();
    if (!q) {
      body.innerHTML = `
        <p class="sd-label">Buscas populares</p>
        <div class="sd-chips">${(CFG.buscasPopulares || []).map((t) => `<button type="button" class="chip" data-sd-q="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <p class="sd-label">Categorias</p>
        <div class="sd-chips">${categoryList().map((c) => `<button type="button" class="chip" data-sd-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
    } else {
      const res = search(q);
      body.innerHTML = res.items.length ? `
        ${res.partial ? '<p class="sd-label">Nenhum produto tem todas as palavras. Veja os mais parecidos:</p>' : ''}
        <ul class="sd-list">${res.items.slice(0, 6).map((p) => `
          <li><button type="button" class="sd-item" data-sd-open="${p.id}">
            <img src="${img(p.image)}" alt="" loading="lazy" width="56" height="70">
            <span><strong>${esc(p.name)}</strong><small>${esc(p.category)}</small></span>
            <b>${esc(p.price)}</b>
          </button></li>`).join('')}</ul>
        <button type="button" class="btn btn-line sd-all" data-sd-q="${esc(q)}">Ver todos os ${res.items.length} resultado${res.items.length === 1 ? '' : 's'}</button>`
        : `<div class="sd-empty"><strong>Nada encontrado para “${esc(q)}”</strong><p>Tente outra palavra ou fale com a gente: criamos kits sob medida.</p><a class="btn btn-wa" href="${waGeneric(`Olá! Procurei por "${q}" no catálogo da Brava Canecas e gostaria de ajuda.`)}" target="_blank" rel="noopener">${I.wa}Falar no WhatsApp</a></div>`;
    }
    body.querySelectorAll('[data-sd-q]').forEach((b) => { b.onclick = () => goCatalog({ q: b.dataset.sdQ }); });
    body.querySelectorAll('[data-sd-cat]').forEach((b) => { b.onclick = () => goCatalog({ cat: b.dataset.sdCat }); });
    body.querySelectorAll('[data-sd-open]').forEach((b) => {
      b.onclick = () => { document.getElementById('searchDialog').close(); openQuickView(byId(b.dataset.sdOpen)); };
    });
  }

  /* leva ao catálogo (na home aplica o filtro; nas outras páginas navega) */
  function goCatalog(params) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v) qs.set(k, v); });
    const url = `index.html${qs.toString() ? `?${qs}` : ''}#catalogo`;
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    if (IS_HOME) document.dispatchEvent(new CustomEvent('brava:route', { detail: new URL(url, location.href) }));
    else location.href = url;
  }

  /* ---------- cabeçalho, menu e rodapé ---------- */
  function mountChrome() {
    const cats = categoryList();
    const links = [
      ['Início', 'index.html'],
      ['Categorias', 'index.html#categorias'],
      ['Destaques', 'index.html#destaques'],
      ['Presentes', 'index.html#presentes'],
      ['Catálogo', 'index.html#catalogo'],
      ['Como pedir', 'index.html#como-pedir'],
    ];
    const linkHtml = (cls = '') => links.map(([t, h]) => `<a class="${cls}" href="${h}">${t}</a>`).join('');

    const header = document.createElement('header');
    header.className = 'top';
    header.innerHTML = `
      <div class="wrap nav">
        <button class="icon-btn menu-btn" type="button" id="menuBtn" aria-label="Abrir menu" aria-haspopup="dialog">${I.menu}</button>
        <a class="brand" href="index.html" aria-label="Brava Canecas, página inicial">
          <img src="assets/logo.png" alt="" width="40" height="40">
          <span>Brava Canecas<small>Catálogo digital</small></span>
        </a>
        <nav class="nav-links" aria-label="Principal">${linkHtml()}</nav>
        <div class="nav-actions">
          <button class="search-trigger" type="button" id="searchBtn" aria-label="Buscar produtos" aria-haspopup="dialog">${I.search}<span>Buscar produtos</span></button>
          <a class="icon-btn fav-link" href="index.html?fav=1#catalogo" aria-label="Meus favoritos">${I.heart(false)}<span class="count" id="favCount" hidden></span></a>
          <a class="btn btn-wa btn-top" href="${waGeneric()}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${I.wa}<span>WhatsApp</span></a>
        </div>
      </div>`;
    document.body.prepend(header);

    const skip = document.createElement('a');
    skip.className = 'skip-link'; skip.href = '#main'; skip.textContent = 'Pular para o conteúdo';
    document.body.prepend(skip);

    const drawer = makeDialog('drawer', 'drawer');
    drawer.setAttribute('aria-label', 'Menu');
    drawer.innerHTML = `
      <div class="drawer-head">
        <span class="brand-mini"><img src="assets/logo.png" alt="" width="36" height="36">Brava Canecas</span>
        <button class="icon-btn" type="button" data-close aria-label="Fechar menu">${I.close}</button>
      </div>
      <nav class="drawer-nav" aria-label="Menu">${linkHtml('drawer-link')}</nav>
      <p class="drawer-label">Categorias</p>
      <nav class="drawer-cats" aria-label="Categorias">${cats.map((c) => `<a href="index.html?cat=${encodeURIComponent(c)}#catalogo">${esc(c)}</a>`).join('')}</nav>
      <a class="btn btn-wa btn-lg" href="${waGeneric()}" target="_blank" rel="noopener">${I.wa}Falar no WhatsApp</a>
      <a class="drawer-art" href="${esc(CFG.artesUrl)}" target="_blank" rel="noopener">${I.art}Catálogo de artes para personalizar</a>`;
    drawer.querySelector('[data-close]').onclick = () => drawer.close();
    drawer.addEventListener('click', (e) => { if (e.target.closest('a[href^="index.html"]')) drawer.close(); });
    document.getElementById('menuBtn').onclick = () => showDialog(drawer);
    document.getElementById('searchBtn').onclick = () => openSearch();

    const footer = document.createElement('footer');
    footer.className = 'footer';
    footer.innerHTML = `
      <div class="wrap footer-grid">
        <div>
          <a class="brand brand-foot" href="index.html"><img src="assets/logo.png" alt="" width="40" height="40"><span>Brava Canecas</span></a>
          <p class="foot-text">Canecas, xícaras e kits personalizados, feitos à mão para presentear com afeto. Escolha aqui e peça direto pelo WhatsApp.</p>
        </div>
        <div class="foot-cols">
          <div><h6>Catálogo</h6>${cats.map((c) => `<a href="index.html?cat=${encodeURIComponent(c)}#catalogo">${esc(c)}</a>`).join('')}</div>
          <div><h6>Atendimento</h6>
            <a href="${waGeneric()}" target="_blank" rel="noopener">WhatsApp</a>
            <a href="${esc(CFG.artesUrl)}" target="_blank" rel="noopener">Catálogo de artes</a>
            <a href="index.html#como-pedir">Como pedir</a>
          </div>
        </div>
      </div>
      <div class="wrap foot-bottom">
        <span>Graziano &amp; Brava Comércio e Serviços LTDA, CNPJ 06.277.827/0001-23</span>
        <span>© ${new Date().getFullYear()} Todos os direitos reservados.</span>
      </div>`;
    const main = document.getElementById('main');
    main.after(footer);

    const fab = document.createElement('div');
    fab.className = 'fab-stack';
    fab.innerHTML = `
      <button class="fab to-top" type="button" aria-label="Voltar ao topo">${I.up}</button>
      ${IS_HOME ? `<a class="fab fab-wa" href="${waGeneric('Olá! Vi o catálogo da Brava Canecas e gostaria de ajuda para escolher um presente.')}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${I.wa}</a>` : ''}`;
    document.body.appendChild(fab);
    const toTop = fab.querySelector('.to-top');
    toTop.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    addEventListener('scroll', () => { const on = scrollY > 600; toTop.classList.toggle('show', on); fab.classList.toggle('scrolled', on); }, { passive: true });

    updateFavCount();
    document.addEventListener('brava:fav', updateFavCount);
    addEventListener('keydown', (e) => {
      if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName) && !document.querySelector('dialog[open]')) {
        e.preventDefault(); openSearch();
      }
    });
  }

  function updateFavCount() {
    const el = document.getElementById('favCount');
    if (!el) return;
    const n = getFavorites().size;
    el.textContent = n;
    el.hidden = !n;
  }

  /* ---------- eventos globais (cartões, favoritos) ---------- */
  function bindGlobal() {
    document.addEventListener('click', (e) => {
      const open = e.target.closest('[data-open]');
      if (open) { e.preventDefault(); openQuickView(byId(open.dataset.open)); return; }

      const fav = e.target.closest('[data-fav]');
      if (fav) {
        e.preventDefault();
        const p = byId(fav.dataset.fav);
        const now = toggleFavorite(p);
        document.querySelectorAll(`[data-fav="${p.id}"]`).forEach((b) => {
          b.classList.toggle('on', now);
          b.setAttribute('aria-pressed', String(now));
          b.innerHTML = I.heart(now);
          b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
        });
        toast(now ? 'Adicionado aos favoritos' : 'Removido dos favoritos', I.heart(now));
      }
    });
  }

  /* ---------- aparecer suavemente ao rolar ---------- */
  function reveal(root = document) {
    const els = root.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- dados estruturados (SEO) ---------- */
  function productLd(p) {
    const site = CFG.site || '';
    const deal = bestDeal(p);
    return {
      '@type': 'Product',
      name: p.name,
      image: [img(p.image), ...(p.gallery || []).map(img)].map((u) => `${site}/${u}`),
      description: p.description ? `${p.description.replace(/\s*·\s*/g, ', ')}. ${p.category}.` : `${p.name}, ${p.category}.`,
      category: p.category,
      brand: { '@type': 'Brand', name: 'Brava Canecas' },
      url: `${site}/produto.html?id=${p.id}`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BRL',
        price: priceNum(p.price).toFixed(2),
        availability: 'https://schema.org/InStock',
        url: `${site}/produto.html?id=${p.id}`,
        ...(deal ? {} : {}),
      },
    };
  }
  function setLd(id, data) {
    let s = document.getElementById(id);
    if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = id; document.head.appendChild(s); }
    s.textContent = JSON.stringify(data);
  }
  function setMeta(sel, attr, value) {
    const el = document.querySelector(sel);
    if (el) el.setAttribute(attr, value);
  }

  function init() {
    mountChrome();
    bindGlobal();
  }

  return {
    CFG, PRODUCTS, IS_HOME, esc, priceNum, byId, img, idOf, I,
    getFavorites, isFavorite, toggleFavorite, waLink, waGeneric,
    qtyTiers, discountPct, bestDeal, tierLabel,
    norm, search, occasionProducts, categoryList, newestProducts, isNew,
    cardHtml, tierTableHtml, descListHtml, personalizeHtml, descItems,
    toast, shareOrCopy, openQuickView, openLightbox, openSearch, goCatalog,
    reveal, productLd, setLd, setMeta, init,
  };
})();
