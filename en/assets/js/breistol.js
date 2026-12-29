/* ==========================================================================
   Breistol — shared interactions
   Everything is vanilla JS, no dependencies. In a Salla theme, cart/wishlist
   calls become salla.cart.* / salla.wishlist.* (see PORTING.md).
   ========================================================================== */
(function () {
  'use strict';
  const D = window.BREISTOL_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rtl = document.documentElement.dir === 'rtl';
  const fine = matchMedia('(pointer: fine)').matches;
  // returns markup (official riyal symbol, always left of the number), so write it with innerHTML
  const money = (n) => `<span class="sar" dir="ltr"><i></i>${(Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}<span class="sar__t"> SAR</span></span>`;

  /* ---------- icons ---------- */
  const I = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.6 12 20 12 20z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    arrow: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    trash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    box: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M8 22l24-12 24 12v24L32 58 8 46z"/><path d="M8 22l24 12 24-12M32 34v24"/><path d="M20 16l24 12" stroke-dasharray="3 4"/></svg>'
  };
  window.BREISTOL_ICONS = I;

  /* ---------- storage: cart + wishlist ---------- */
  const mem = {};
  const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  window.BreistolSS = ss;
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return mem[k] ?? d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; } }
  };
  const Cart = {
    // the cart is shared by the Arabic and English pages, so names and image paths always come from the current catalogue
    items() {
      return store.get('breistol-cart', []).map((x) => {
        const p = D.byId(x.id), name = (list, id, was) => (list.find((o) => o.id === id) || { name: was }).name;
        return p ? { ...x, name: p.name, img: p.images[0], finishName: name(D.finishes, x.finish, x.finishName), colorName: name(D.colors, x.color, x.colorName) } : x;
      });
    },
    save(items) { store.set('breistol-cart', items); updateBadges(); document.dispatchEvent(new CustomEvent('cart:change')); },
    add(item) {
      const items = Cart.items();
      const key = [item.id, item.tier, item.finish, item.color].join('|');
      const found = items.find((x) => x.key === key);
      if (found) found.packs += item.packs || 1; else items.push({ ...item, key, packs: item.packs || 1 });
      Cart.save(items);
    },
    setPacks(key, packs) { const items = Cart.items(); const it = items.find((x) => x.key === key); if (it) { it.packs = Math.max(1, packs); Cart.save(items); } },
    remove(key) { Cart.save(Cart.items().filter((x) => x.key !== key)); },
    count() { return Cart.items().reduce((s, x) => s + x.packs, 0); },
    subtotal() { return Cart.items().reduce((s, x) => s + x.total * x.packs, 0); }
  };
  const Wish = {
    all() { return store.get('breistol-wish', []); },
    has(id) { return Wish.all().includes(id); },
    toggle(id) { const w = Wish.all(); const i = w.indexOf(id); i > -1 ? w.splice(i, 1) : w.push(id); store.set('breistol-wish', w); updateBadges(); return i === -1; }
  };
  window.BreistolCart = Cart; window.BreistolWish = Wish;

  // price for a configuration
  function quote(p, tierQty = 100, finishId = 'print') {
    const tier = D.tiers.find((t) => t.qty === +tierQty) || D.tiers[0];
    const fin = D.finishes.find((f) => f.id === finishId) || D.finishes[0];
    const unit = p.price * tier.mult + fin.add * (p.price > 3 ? 1 : .25);
    return { unit, total: unit * tier.qty, base: p.price * tier.qty + fin.add * tier.qty * (p.price > 3 ? 1 : .25) };
  }
  window.BreistolQuote = quote;

  function updateBadges() {
    const c = Cart.count(), w = Wish.all().length;
    $$('[data-cart-count]').forEach((b) => { const was = b.textContent; b.textContent = c; b.classList.toggle('has-items', c > 0); if (String(c) !== was) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } });
    $$('[data-wish-count]').forEach((b) => { b.textContent = w; b.classList.toggle('has-items', w > 0); });
    renderDrawer();
  }

  /* ---------- product card ---------- */
  function card(p, i = 0) {
    const cat = D.catById(p.cat);
    const q = quote(p);
    return `
    <article class="pcard" data-reveal="up" style="--d:${(i % 4) * 90}" data-id="${p.id}" data-cat="${p.cat}" data-price="${p.price}">
      <div class="pcard__media" data-tilt="6">
        <a href="product.html?id=${p.id}" class="pcard__link" aria-label="${p.name}">
          <img src="${p.images[0]}" alt="${p.name}" loading="lazy">
          <img src="${p.images[1] || p.images[0]}" alt="" loading="lazy">
        </a>
        ${p.badge ? `<span class="pcard__badge">${p.badge}</span>` : ''}
        <button class="pcard__fav ${Wish.has(p.id) ? 'is-on' : ''}" data-wish="${p.id}" aria-label="Add to favorites">${I.heart}</button>
        <button class="btn btn--light btn--block btn--sm pcard__add" data-quick-add="${p.id}">${I.bag} Add 100 pcs<span class="pcard__add-price"> · ${money(q.total)}</span></button>
      </div>
      <div class="pcard__info">
        <div class="pcard__cat">${cat.name} · <span class="stars" style="--r:${p.rating}">★★★★★</span></div>
        <h3 class="pcard__name"><a href="product.html?id=${p.id}">${p.name}</a></h3>
        <div class="price">${money(p.price)} <small>/ piece</small> ${p.old ? `<del>${money(p.old)}</del>` : ''}</div>
        <p class="pcard__desc">${p.desc || ''}</p>
        <button class="btn btn--sm pcard__row-add" data-quick-add="${p.id}">${I.bag} Add 100 pcs<span> · ${money(q.total)}</span></button>
      </div>
    </article>`;
  }
  window.BreistolCard = card;

  /* ---------- loader ---------- */
  function boot() {
    const start = performance.now();
    const done = () => setTimeout(() => document.documentElement.classList.add('is-loaded'), Math.max(0, (ss.get('b-seen') ? 250 : 1100) - (performance.now() - start)));
    if (document.readyState === 'complete') done(); else addEventListener('load', done);
    ss.set('b-seen', 1);
    setTimeout(() => document.documentElement.classList.add('is-loaded'), 3500); // safety
  }

  /* ---------- page transitions ---------- */
  function transitions() {
    const curtain = $('.curtain');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || !curtain || reduce || e.defaultPrevented) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || a.target === '_blank' || e.metaKey || e.ctrlKey || /^(https?:|mailto:|tel:)/.test(href)) return;
      e.preventDefault();
      curtain.style.setProperty('--cx', e.clientX + 'px');
      curtain.style.setProperty('--cy', e.clientY + 'px');
      curtain.classList.add('is-active');
      setTimeout(() => { location.href = href; }, 650);
    });
    addEventListener('pageshow', (e) => { if (e.persisted && curtain) curtain.classList.remove('is-active'); });
  }

  /* ---------- search ---------- */
  // other words shoppers use for each product (without hamza or tashkeel) [any language]
  const BAG = 'اكياس كيس شنطه شنط حقيبه bags pouch sack', BOX = 'علب علبه صندوق صناديق بوكس بوكسات boxes case', PAPER = 'ورق اوراق تغليف لف wrapping wrap tissue', LABEL = 'ليبل ليبلات لابل ليبيل تيكت ملصق ملصقات labels tags patches'; // [any language];
  const WORDS = { bags: BAG, boxes: BOX, paper: PAPER, labels: LABEL, 'box-with-bag': BAG, 'cubcake-box': 'كبكيك كيك كيكه حلا مخبز مخابز cakes cupcakes bakery bakeries', card: 'بطاقات كرت كروت كارت شكرا cards thanks', 'closing-sticker': 'ستيكرات ستكر ستكرات استيكر ملصق ملصقات stickers seal' }; // [any language]
  const words = (t) => t.toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036F]/g, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي').split(/[^\p{L}\p{N}]+/u).filter(Boolean).map((w) => (w.length > 4 ? w.replace(/^(وال|بال|ال|لل)/, '') : w)); // [any language]
  let index;
  function find(q) {
    const ask = words(q); if (!ask.length) return [];
    index = index || D.products.map((p) => ({ p, in: [words([p.name, p.en, p.ar].join(' ')), words((WORDS[p.cat] || '') + ' ' + (WORDS[p.id] || '')), words(p.desc)] }));
    // every word must be found; the name counts most, whole words before beginnings; descriptions are used only when nothing else fits
    return index.map(({ p, in: sets }) => { let score = 0, deep = false; for (const w of ask) { const at = sets.findIndex((set) => set.some((x) => x.startsWith(w))); if (at < 0) return null; if (at === 2) deep = true; score += 3 - at + (sets[at].includes(w) ? .5 : 0); } return { p, score, deep }; })
      .filter(Boolean).filter((x, i, l) => !x.deep || l.every((y) => y.deep)).sort((a, b) => b.score - a.score || b.p.reviews - a.p.reviews).map((x) => x.p);
  }
  function searchBox(s) {
    const btn = $('.icon-btn', s), input = $('input', s), list = $('.search__list', s), menu = s.classList.contains('search--menu');
    const open = (on) => { if (!menu) { s.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', on); input.tabIndex = on ? 0 : -1; } if (!on) list.hidden = true; };
    const all = () => { const q = input.value.trim(); if (q) location.href = 'category.html?q=' + encodeURIComponent(q); };
    const show = () => {
      const q = input.value.trim(); list.hidden = !q; if (!q) return;
      const hits = find(q);
      list.innerHTML = hits.slice(0, 5).map((p) => `<a href="product.html?id=${p.id}"><img src="${p.images[0]}" alt=""><span>${p.name}<small>${money(p.price)} per piece</small></span></a>`).join('')
        + (hits.length ? `<a class="search__all" href="category.html?q=${encodeURIComponent(q)}">Show all results (${hits.length})</a>` : '<p></p><a class="search__all" href="category.html">Browse all products</a>');
      if (!hits.length) $('p', list).textContent = `No results for “${q}”`;
    };
    open(false);
    btn.addEventListener('click', () => { if (menu || s.classList.contains('is-open')) { if (input.value.trim()) return all(); if (!menu) return open(false); } else open(true); input.focus(); });
    input.addEventListener('input', show);
    input.addEventListener('focus', show);
    s.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu) { open(false); btn.focus(); }
      if (e.key === 'Enter' && e.target === input) all();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const f = [input, ...$$('a', list)], i = f.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); f[(i + (e.key === 'ArrowDown' ? 1 : -1) + f.length) % f.length].focus(); }
    });
    if (!menu) document.addEventListener('pointerdown', (e) => { if (!s.contains(e.target)) open(false); });
  }

  /* ---------- header ---------- */
  function header() {
    const h = $('.header');
    let last = scrollY, ticking = false;
    const onScroll = () => {
      const y = scrollY;
      if (h) {
        h.classList.toggle('is-scrolled', y > (h.classList.contains('is-scrolled') ? 20 : 40)); // two limits, so the header never flickers when the page rests at 40
        h.classList.toggle('is-hidden', y > 400 && y > last && !document.body.classList.contains('is-locked'));
      }
      last = y; ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
    onScroll();

    // active nav link
    const page = document.body.dataset.page;
    $$('.nav a, .mnav a').forEach((a) => { if (a.dataset.nav === page) a.classList.add('is-active'); });

    // language: the same page (product, category, search) in the other language
    $$('[data-lang]').forEach((a) => a.addEventListener('click', () => a.setAttribute('href', a.getAttribute('href').split(/[?#]/)[0] + location.search + location.hash), true));
    // search
    $$('.search').forEach(searchBox);
    // mobile nav
    const m = $('.mnav');
    $$('[data-open-menu]').forEach((b) => b.addEventListener('click', () => { m.classList.add('is-open'); document.body.classList.add('is-locked'); }));
    $$('[data-close-menu]').forEach((b) => b.addEventListener('click', () => { m.classList.remove('is-open'); document.body.classList.remove('is-locked'); }));
    // drawer
    $$('[data-open-cart]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); openDrawer(); }));
    $$('[data-close-cart]').forEach((b) => b.addEventListener('click', closeDrawer));
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-drawer-remove]'); if (b) drawerRemove(b); const d = e.target.closest('.drawer .qty button'); if (d) drawerCount(d); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrawer(); m && m.classList.remove('is-open'); document.body.classList.remove('is-locked'); } });
  }
  function openDrawer() { const d = $('.drawer'); if (!d) return; renderDrawer(); d.classList.add('is-open'); document.body.classList.add('is-locked'); }
  function closeDrawer() { const d = $('.drawer'); if (!d) return; d.classList.remove('is-open'); document.body.classList.remove('is-locked'); }
  let leaving = 0, counting = false;
  function renderDrawer() {
    const body = $('.drawer__body'), sub = $('[data-drawer-sub]');
    if (!body) return;
    if (sub) sub.innerHTML = money(Cart.subtotal());
    if (leaving || counting) return; // an item is on its way out: the list catches up when it is gone
    body.classList.toggle('is-still', $('.drawer').classList.contains('is-open')); // no entrance again while it is open
    const items = Cart.items();
    body.innerHTML = items.length ? items.map((x, i) => `
      <div class="mini" style="--i:${i}" data-key="${x.key}">
        <img src="${x.img}" alt="">
        <div class="mini__info"><b>${x.name}</b><small class="muted">${x.tier} pcs · ${x.finishName}</small></div>
        <button class="remove" data-drawer-remove aria-label="Remove ${x.name} from the cart">${I.trash}</button>
        <div class="mini__foot"><div class="qty"><button data-d="1" aria-label="Increase">+</button><input value="${x.packs}" style="--n:${String(x.packs).length}" aria-label="Number of orders" readonly><button data-d="-1" aria-label="Decrease">−</button></div><span class="mini__total num">${money(x.total * x.packs)}</span></div>
      </div>`).join('') :
      `<div class="empty"><div class="empty__box">${I.box}</div><p>Your cart is empty… let’s fill it with something beautiful</p><a class="btn btn--sm" href="category.html">Shop now</a></div>`;
    fitRows();
  }
  // counter and price share one row at any amount: a long price first gets smaller, then the image gives it some room
  function fitRows() {
    $$('.cart-item__foot, .mini__foot').forEach((foot) => {
      const row = foot.parentElement, qty = foot.firstElementChild, total = foot.lastElementChild;
      if (row.classList.contains('is-removing')) return;
      row.style.removeProperty('--fit'); row.style.removeProperty('--pic');
      const room = () => foot.clientWidth - qty.offsetWidth - parseFloat(getComputedStyle(foot).columnGap) - 1; // 1px for rounding
      if (!foot.clientWidth || total.offsetWidth <= room()) return;
      const wide = total.offsetWidth, size = parseFloat(getComputedStyle(total).fontSize), small = Math.min(1, 13 / size);
      const over = wide * small - room();
      if (over > 0) row.style.setProperty('--pic', Math.max(56, parseFloat(getComputedStyle(row).getPropertyValue('--pic')) - Math.ceil(over)) + 'px');
      row.style.setProperty('--fit', Math.min(1, Math.floor(room() / wide * 1000) / 1000));
    });
  }
  addEventListener('resize', fitRows);
  document.fonts && document.fonts.ready.then(fitRows);
  function drawerCount(btn) {
    const row = btn.closest('.mini'), x = Cart.items().find((y) => y.key === row.dataset.key); if (!x || leaving) return;
    const packs = Math.max(1, x.packs + +btn.dataset.d); if (packs === x.packs) return;
    counting = true; Cart.setPacks(x.key, packs); counting = false; // only this row's numbers change, the list stays put
    const n = $('input', row); n.value = packs; n.style.setProperty('--n', String(packs).length); $('.mini__total', row).innerHTML = `<span class="roll">${money(x.total * packs)}</span>`; fitRows();
  }
  function drawerRemove(btn) {
    const row = btn.closest('.mini'); if (!row || row.classList.contains('is-removing')) return;
    const next = [...$$('.mini:not(.is-removing)')].filter((x) => x !== row).map((x) => $('.remove', x))[0] || $('.drawer__head button');
    row.style.height = row.offsetHeight + 'px'; void row.offsetWidth;
    row.classList.add('is-removing'); leaving++;
    Cart.remove(row.dataset.key); // total and cart count change at once
    if (next) next.focus({ preventScroll: true });
    setTimeout(() => { row.remove(); leaving--; if (!leaving && (!Cart.items().length || $$('.mini').length !== Cart.items().length)) renderDrawer(); }, 480);
  }

  /* ---------- fly to cart + toast ---------- */
  function flyToCart(fromEl, imgSrc) {
    const target = $$('[data-open-cart]').find((x) => x.offsetParent) || $('[data-open-cart]');
    if (!fromEl || !target || reduce) return Promise.resolve();
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'flyer';
    f.innerHTML = `<img src="${imgSrc}" alt="">`;
    Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = f.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)', borderRadius: '14px', opacity: 1 },
      { transform: `translate(${dx * .35}px, ${dy - 140}px) scale(.55) rotate(-14deg)`, borderRadius: '30%', opacity: 1, offset: .45 },
      { transform: `translate(${dx}px, ${dy}px) scale(.06) rotate(-40deg)`, borderRadius: '50%', opacity: .6 }
    ], { duration: 950, easing: 'cubic-bezier(.5,0,.2,1)' });
    return anim.finished.then(() => { f.remove(); target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3) rotate(-10deg)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' }); });
  }
  let toastT;
  function toast(msg, img) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = `${img ? `<img src="${img}" alt="">` : ''}<span>${msg}</span>`;
    requestAnimationFrame(() => t.classList.add('is-on'));
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 2600);
  }
  window.BreistolFly = flyToCart; window.BreistolToast = toast;

  function addConfigured(p, cfg, fromEl, btn) {
    const finish = D.finishes.find((f) => f.id === cfg.finish) || D.finishes[0];
    const color = D.colors.find((c) => c.id === cfg.color) || D.colors[0];
    const q = quote(p, cfg.tier, finish.id);
    Cart.add({ id: p.id, name: p.name, img: p.images[0], tier: +cfg.tier, finish: finish.id, finishName: finish.name, color: color.id, colorName: color.name, unit: q.unit, total: q.total, packs: cfg.packs || 1, note: cfg.note || '' });
    if (btn) {
      if (!$('.btn__done', btn)) btn.insertAdjacentHTML('beforeend', '<b class="btn__done" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>Added</b>');
      void btn.offsetWidth; // so the first fade is seen too
      btn.classList.add('is-done'); setTimeout(() => btn.classList.remove('is-done'), 1600);
    }
    return flyToCart(fromEl, p.images[0]).then(() => toast(`“${p.name}” added to your cart`, p.images[0]));
  }
  window.BreistolAdd = addConfigured;

  /* ---------- delegated clicks: wishlist + quick add ---------- */
  document.addEventListener('click', (e) => {
    const w = e.target.closest('[data-wish]');
    if (w) {
      e.preventDefault();
      const on = Wish.toggle(w.dataset.wish);
      $$(`[data-wish="${w.dataset.wish}"]`).forEach((x) => x.classList.toggle('is-on', on));
      burst(w);
      toast(on ? 'Added to favorites ♡' : 'Removed from favorites');
      document.dispatchEvent(new CustomEvent('wish:change'));
    }
    const q = e.target.closest('[data-quick-add]');
    if (q) {
      e.preventDefault();
      const p = D.byId(q.dataset.quickAdd);
      const media = q.closest('.pcard')?.querySelector('.pcard__media') || q;
      addConfigured(p, { tier: 100, finish: 'print', color: 'white' }, media, q);
    }
  });

  // little particle burst (hearts)
  function burst(el) {
    if (reduce) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('span');
      s.textContent = '♥';
      Object.assign(s.style, { position: 'fixed', left: r.left + r.width / 2 + 'px', top: r.top + r.height / 2 + 'px', color: i % 2 ? '#5D2121' : '#DFCBA9', fontSize: '12px', zIndex: 300, pointerEvents: 'none' });
      document.body.appendChild(s);
      const ang = (i / 8) * Math.PI * 2, d = 30 + Math.random() * 20;
      s.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * d - 6}px, ${Math.sin(ang) * d - 6}px) scale(1.2)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }).finished.then(() => s.remove());
    }
  }

  /* ---------- reveal + split text ---------- */
  function split() {
    $$('[data-split]').forEach((el) => {
      if (el.dataset.splitDone) return;
      let i = 0;
      const walk = (node) => {
        Array.from(node.childNodes).forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              const w = document.createElement('span'); w.className = 'w';
              const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
              w.appendChild(s); frag.appendChild(w);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
        });
      };
      walk(el);
      el.classList.add('split'); el.dataset.splitDone = 1;
    });
  }
  let io;
  function reveal(root = document) {
    split();
    if (!io) io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); $$(':scope > [data-reveal="unwrap"]', en.target).forEach((c) => c.classList.add('is-in')); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal]:not(.is-in), .split:not(.is-in), [data-observe]:not(.is-in)', root).forEach((el) => io.observe(el.dataset.reveal === 'unwrap' ? el.parentElement : el)); // a fully clipped element never counts as visible, so watch its parent
  }
  window.BreistolReveal = reveal;

  /* ---------- styled drop-down: draws over a native select.select, which keeps the value ---------- */
  /* ---------- questions: slide open and closed ---------- */
  function accordions() {
    if (reduce) return;
    $$('.accordion details').forEach((d) => {
      const s = $('summary', d), box = $('div', d); let run = null;
      s.addEventListener('click', (e) => {
        e.preventDefault();
        const opening = !d.open || d.classList.contains('is-closing');
        // start from what is on screen now, so a quick second click turns back smoothly
        const from = d.open ? { height: box.offsetHeight + 'px', paddingBottom: getComputedStyle(box).paddingBottom, opacity: getComputedStyle(box).opacity } : { height: '0px', paddingBottom: '0px', opacity: 0 };
        if (run) run.cancel();
        d.open = true; d.classList.toggle('is-closing', !opening);
        const to = opening ? { height: box.offsetHeight + 'px', paddingBottom: getComputedStyle(box).paddingBottom, opacity: 1 } : { height: '0px', paddingBottom: '0px', opacity: 0 };
        run = box.animate([from, to], { duration: 420, easing: 'cubic-bezier(.22,.8,.3,1)' });
        run.onfinish = () => { run = null; if (!opening) { d.open = false; d.classList.remove('is-closing'); } };
      });
    });
  }
  function dropdowns(root = document) {
    $$('select.select', root).forEach((sel, n) => {
      if (sel.dataset.ddDone) return; sel.dataset.ddDone = 1;
      const id = `dd-${sel.id || n}`, box = document.createElement('div');
      box.className = 'dd';
      box.innerHTML = `<button type="button" class="dd__btn" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}" aria-label="${sel.getAttribute('aria-label') || ''}"><span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><ul class="dd__list" role="listbox" id="${id}"></ul>`;
      sel.after(box); sel.hidden = true;
      const btn = $('.dd__btn', box), list = $('.dd__list', box);
      list.innerHTML = [...sel.options].map((o, i) => `<li role="option" id="${id}-${i}"><span>${o.textContent}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg></li>`).join('');
      const items = [...list.children]; let at = sel.selectedIndex;
      const paint = () => { $('span', btn).textContent = sel.options[sel.selectedIndex].textContent; items.forEach((li, i) => li.setAttribute('aria-selected', i === sel.selectedIndex)); };
      const mark = (i) => { at = (i + items.length) % items.length; items.forEach((li, k) => li.classList.toggle('is-at', k === at)); btn.setAttribute('aria-activedescendant', items[at].id); };
      const open = (on) => { box.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', on); if (on) mark(sel.selectedIndex); else btn.removeAttribute('aria-activedescendant'); };
      const pick = (i) => { const changed = i !== sel.selectedIndex; sel.selectedIndex = i; paint(); open(false); if (changed) sel.dispatchEvent(new Event('change', { bubbles: true })); };
      btn.addEventListener('click', () => open(!box.classList.contains('is-open')));
      list.addEventListener('mousedown', (e) => e.preventDefault()); // keep focus on the button
      list.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) pick(items.indexOf(li)); });
      list.addEventListener('pointermove', (e) => { const li = e.target.closest('li'); if (li) mark(items.indexOf(li)); });
      btn.addEventListener('keydown', (e) => {
        const on = box.classList.contains('is-open'), k = e.key;
        if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); if (on) mark(at + (k === 'ArrowDown' ? 1 : -1)); else open(true); }
        else if (on && (k === 'Home' || k === 'End')) { e.preventDefault(); mark(k === 'Home' ? 0 : items.length - 1); }
        else if (on && (k === 'Enter' || k === ' ')) { e.preventDefault(); pick(at); }
        else if (on && k === 'Escape') { e.preventDefault(); open(false); }
      });
      btn.addEventListener('blur', () => open(false));
      document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) open(false); });
      sel.addEventListener('change', paint);
      paint();
    });
  }

  /* ---------- tilt + pointer glare ---------- */
  function tilt() {
    if (!fine || reduce) return;
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest('[data-tilt]');
      $$('[data-tilt].is-tilting').forEach((x) => { if (x !== el) { x.classList.remove('is-tilting'); x.style.setProperty('--rx', '0deg'); x.style.setProperty('--ry', '0deg'); } });
      if (!el) return;
      const r = el.getBoundingClientRect(), max = +el.dataset.tilt || 8;
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.classList.add('is-tilting');
      el.style.setProperty('--ry', ((px - .5) * max * 2).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((.5 - py) * max * 2).toFixed(2) + 'deg');
      el.style.setProperty('--mx', px * 100 + '%'); el.style.setProperty('--my', py * 100 + '%');
    }, { passive: true });
  }

  /* ---------- magnetic buttons ---------- */
  function magnetic() {
    if (!fine || reduce) return;
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- circle cursor ---------- */
  const TEXT = 'input:not([type]), input[type="text"], input[type="email"], input[type="tel"], input[type="search"], input[type="password"], input[type="number"], textarea';
  const LINK = 'a, button, summary, select, label, input, [role="button"], [role="option"], .upload, .stage-img, .pcard, .cat, .feature, .step, .quote';
  function dot() {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = document.createElement('div'); el.className = 'cursor-dot'; el.setAttribute('aria-hidden', 'true');
    const img = new Image(); img.alt = ''; img.src = '../assets/img/cursor/ribbon.svg?v=5'; el.appendChild(img); document.body.appendChild(el);
    const over = (t) => { if (!t || !t.closest) return; el.classList.toggle('is-on', !t.closest(TEXT)); el.classList.toggle('is-link', !!t.closest(LINK)); };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !img.naturalWidth) return;
      // the normal arrow is hidden only once the ribbon has loaded and is in place; its knot is the pointing spot
      el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; document.documentElement.classList.add('has-dot'); over(e.target);
    }, { passive: true });
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') el.classList.add('is-down'); else { el.classList.remove('is-on'); document.documentElement.classList.remove('has-dot'); } });
    addEventListener('pointerup', () => el.classList.remove('is-down')); addEventListener('pointercancel', () => el.classList.remove('is-down')); addEventListener('dragend', () => el.classList.remove('is-down'));
    document.documentElement.addEventListener('mouseleave', () => el.classList.remove('is-on'));
  }

  /* ---------- parallax & scroll-linked ---------- */
  function scrollFx() {
    const par = $$('[data-parallax]'), prog = $$('[data-scroll-progress]'), stage = $('[data-stage]');
    const run = () => {
      const vh = innerHeight;
      par.forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return; const c = (r.top + r.height / 2 - vh / 2) / vh; el.style.setProperty('--py', (c * (+el.dataset.parallax || 60)).toFixed(1) + 'px'); });
      prog.forEach((el) => { const r = el.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (vh * .8 - r.top) / (r.height * .9))); el.style.setProperty('--p', p.toFixed(3)); });
    };
    if (!reduce) { addEventListener('scroll', () => requestAnimationFrame(run), { passive: true }); run(); }
    // hero stage: layers follow pointer
    if (stage && fine && !reduce) {
      stage.closest('section').addEventListener('pointermove', (e) => {
        const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
        $$('[data-depth]', stage).forEach((l) => { const d = +l.dataset.depth; l.style.transform = `translate3d(${x * d}px, ${y * d}px, 0)`; });
      });
    }
  }

  /* ---------- counters ---------- */
  function counters() {
    const co = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return; co.unobserve(en.target);
      const el = en.target, to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1800;
      const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(to * e).toLocaleString('en-US') + suf; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    $$('[data-count]').forEach((el) => co.observe(el));
  }

  /* ---------- sliding ink for pill/tab groups ---------- */
  function ink(group, inkEl, activeSel = '.is-active') {
    const a = $(activeSel, group); if (!a || !inkEl) return;
    inkEl.style.left = a.offsetLeft + 'px'; inkEl.style.width = a.offsetWidth + 'px'; inkEl.style.top = a.offsetTop + 'px';
  }
  window.BreistolInk = ink;

  /* ---------- category bar: a line icon before each name ---------- */
  // the categories filter of the store and favorites pages; on phones and tablets it opens as a modal
  const catRows = (items, on) => [{ id: 'all', name: 'All' }, ...D.categories].map((c) => `<label class="check"><input type="radio" name="fc" value="${c.id}"${c.id === on ? ' checked' : ''}> ${c.name} <em>${items.filter((p) => c.id === 'all' || p.cat === c.id).length}</em></label>`).join('');
  function filterModal() {
    const fb = $('#filters-btn'), fm = $('#filters'), fp = $('#filters-panel');
    const modal = (on) => {
      if (on === fm.classList.contains('is-open')) return;
      fm.classList.toggle('is-open', on); document.body.classList.toggle('is-locked', on); fb.setAttribute('aria-expanded', on);
      if (on) { fp.setAttribute('role', 'dialog'); fp.setAttribute('aria-modal', 'true'); fp.focus({ preventScroll: true }); }
      else { fp.removeAttribute('role'); fp.removeAttribute('aria-modal'); fb.focus({ preventScroll: true }); }
    };
    fb.addEventListener('click', () => modal(true));
    $$('[data-close-filters]').forEach((b) => b.addEventListener('click', () => modal(false)));
    addEventListener('keydown', (e) => {
      if (!fm.classList.contains('is-open')) return;
      if (e.key === 'Escape') modal(false);
      if (e.key === 'Tab') { // keep the keyboard inside the modal
        const f = $$('button, input, a[href]', fp).filter((x) => x.offsetParent), first = f[0], last = f[f.length - 1], at = document.activeElement;
        if (e.shiftKey && (at === first || at === fp)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
      }
    });
    matchMedia('(min-width: 881px)').addEventListener('change', (e) => { if (e.matches) modal(false); });
  }

  /* ---------- confetti ---------- */
  window.BreistolConfetti = function (n = 120) {
    if (reduce) return;
    const colors = ['#5D2121', '#DFCBA9', '#8A3E3B', '#E7D7BD', '#F7F0E6', '#fff'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'); c.className = 'confetti';
      Object.assign(c.style, { left: Math.random() * 100 + 'vw', background: colors[i % colors.length], animationDuration: 2.5 + Math.random() * 2.5 + 's', animationDelay: Math.random() * .8 + 's', borderRadius: i % 3 ? '2px' : '50%' });
      c.style.setProperty('--x', (Math.random() - .5) * 300 + 'px'); c.style.setProperty('--r', Math.random() * 1080 + 'deg');
      document.body.appendChild(c); setTimeout(() => c.remove(), 6000);
    }
  };

  /* ---------- init ---------- */
  window.Breistol = { rtl, $, $$, money, quote, card, reveal, ink, catRows, filterModal, find, fitRows, Cart, Wish, I, D };
  boot();
  document.addEventListener('DOMContentLoaded', () => {
    transitions(); header(); tilt(); magnetic(); dot(); dropdowns(); accordions(); counters(); updateBadges();
    document.dispatchEvent(new CustomEvent('breistol:ready'));
    reveal(); scrollFx();
    $$('[data-year]').forEach((y) => (y.textContent = new Date().getFullYear()));
  });
})();
