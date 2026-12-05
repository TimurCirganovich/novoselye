/* Новоселье 1.0: логика сайта. Без сборки и без зависимостей. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Настройки и утилиты                                                */
  /* ------------------------------------------------------------------ */
  const CFG = Object.assign(
    { event: {}, backend: {}, maxPerGuest: 3, showModeHint: true, autoImages: true, counterStart: 0 },
    window.CONFIG || {}
  );
  const CATS = window.CATEGORIES || [];
  const EXAMPLES = window.EXAMPLES || [];
  const exById = new Map(EXAMPLES.map((i) => [i.id, i]));
  const catById = new Map(CATS.map((c) => [c.id, c]));

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => (/^https?:\/\/[^\s]+$/i.test(String(u || '').trim()) ? String(u).trim() : '');
  const pad2 = (n) => String(n).padStart(2, '0');
  const clock = (d = new Date()) => pad2(d.getHours()) + ':' + pad2(d.getMinutes());

  const store = {
    get(key, fallback) { try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* приватный режим: игнорируем */ } },
    sget(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } },
    sset(key, v) { try { sessionStorage.setItem(key, v); } catch (e) { /* */ } }
  };
  const KEY = { gid: 'tivi.gid.v1', prev: 'tivi.gid.prev.v1', local: 'tivi.local.v2', og: 'tivi.og.v1', visits: 'tivi.visits.v1' };
  try { ['tivi.mine.v1', 'tivi.name.v1', 'tivi.local.v1'].forEach((k) => localStorage.removeItem(k)); } catch (e) { /* */ }

  const storageOk = (() => { try { localStorage.setItem('tivi.probe', '1'); return localStorage.getItem('tivi.probe') === '1'; } catch (e) { return false; } })();

  const uid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));

  function shopOf(item) {
    if (item.shop) return item.shop;
    try {
      const h = new URL(item.url).hostname.replace(/^www\./, '');
      if (h.includes('ikea')) return 'IKEA';
      if (h.includes('zarahome')) return 'Zara Home';
      if (h.includes('ksenukai')) return 'Ksenukai';
      if (h.includes('depo')) return 'Depo';
      return h;
    } catch (e) { return 'Магазин'; }
  }

  /* ------------------------------------------------------------------ */
  /* Пиксель-арт: спрайты и логотип-телевизор TiVi                      */
  /* ------------------------------------------------------------------ */
  const SPRITES = {
    house: {
      pal: { r: '#d02020', w: '#fff8e0', b: '#8b4513', y: '#5aa0ff', k: '#202020' },
      rows: [
        '......rr.....', '.....rrrr....', '....rrrrrr...', '...rrrrrrrr..', '..rrrrrrrrrr.', '.rrrrrrrrrrrr',
        '..wwwwwwwwww.', '..wwwwwwwwww.', '..wwbbwwyyww.', '..wwbbwwyyww.', '..wwbbwwwwww.', '..kkkkkkkkkk.'
      ]
    },
    heart: {
      pal: { r: '#e0204a', w: '#ffb0c4' },
      rows: [
        '.rrr...rrr.', 'rwrrr.rrrrr', 'rrrrrrrrrrr', 'rrrrrrrrrrr', 'rrrrrrrrrrr',
        '.rrrrrrrrr.', '..rrrrrrr..', '...rrrrr...', '....rrr....', '.....r.....'
      ]
    },
    star: {
      pal: { y: '#ffd800', o: '#e08a00' },
      rows: [
        '.....y.....', '.....y.....', '....yyy....', 'yyyyyyyyyyy', '.yyyyyyyyy.', '..yyyyyyy..',
        '...yyyyy...', '..yyyyyyy..', '..yyy.yyy..', '.yy.....yy.', '.y.......y.'
      ]
    }
  };

  function spriteSVG(name, scale) {
    const s = SPRITES[name];
    if (!s) return '';
    const h = s.rows.length, w = s.rows[0].length;
    let r = '';
    s.rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = s.pal[row[x]]; if (c) r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>'; } });
    return '<svg class="px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * scale + '" height="' + h * scale + '" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
  }

  const GLYPHS = {
    T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
    i: ['.#.', '...', '##.', '.#.', '.#.', '.#.', '###'],
    V: ['#...#', '#...#', '#...#', '#...#', '.#.#.', '.#.#.', '..#..']
  };

  function tvSVG() {
    const W = 72, H = 54;
    const K = '#101030', BODY = '#cdc7b0', HI = '#efeadb', SH = '#8d8771', SCREEN = '#1f5fd6';
    let out = '';
    const R = (x, y, w, h, c) => { out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; };

    // антенны
    for (let i = 0; i < 9; i++) { R(35 - i, 9 - i, 2, 1, K); R(36 + i, 9 - i, 2, 1, K); }
    R(32, 9, 8, 1, K);
    R(26, 0, 3, 3, '#e03030'); R(43, 0, 3, 3, '#e03030');
    // корпус: обводка + заливка со скруглёнными углами
    R(2, 12, 68, 36, K); R(4, 10, 64, 40, K); R(3, 11, 66, 38, K);
    R(3, 13, 66, 34, BODY); R(5, 11, 62, 38, BODY); R(4, 12, 64, 36, BODY);
    R(5, 11, 62, 1, HI); R(3, 13, 1, 34, HI); R(4, 12, 1, 1, HI);
    R(5, 48, 62, 1, SH); R(68, 13, 1, 34, SH); R(67, 47, 1, 1, SH);
    // экран
    R(7, 15, 46, 29, SH); R(8, 16, 44, 27, K);
    R(11, 18, 38, 23, SCREEN); R(10, 19, 40, 21, SCREEN);
    for (let y = 19; y <= 39; y += 2) R(10, y, 40, 1, '#1b54c4');
    R(12, 20, 5, 1, '#9fc4ff'); R(12, 21, 1, 3, '#9fc4ff');
    // надпись TiVi
    const word = ['T', 'i', 'V', 'i'];
    let text = '';
    const drawWord = (ox, oy, color) => {
      let cx = ox;
      word.forEach((ch) => {
        const g = GLYPHS[ch];
        g.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '#') text += '<rect x="' + (cx + x * 2) + '" y="' + (oy + y * 2) + '" width="2" height="2" fill="' + color + '"/>'; });
        cx += (g[0].length + 1) * 2;
      });
    };
    drawWord(12, 23, '#0a2a7a');
    drawWord(11, 22, '#ffffff');
    out += '<g class="tv-text">' + text + '</g>';
    // панель с ручками
    R(54, 16, 13, 27, '#bdb7a1');
    R(54, 16, 13, 1, K); R(54, 42, 13, 1, K); R(54, 16, 1, 27, K); R(66, 16, 1, 27, K);
    [[57, 19], [57, 28]].forEach(([x, y]) => { R(x + 1, y, 5, 7, K); R(x, y + 1, 7, 5, K); R(x + 1, y + 1, 5, 5, '#e8e4d4'); R(x + 3, y + 1, 1, 3, K); });
    [37, 39, 41].forEach((y) => R(56, y, 9, 1, K));
    R(60, 45, 2, 2, '#e03030');
    // ножки
    R(8, 50, 9, 3, K); R(55, 50, 9, 3, K);

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" shape-rendering="crispEdges" role="img" aria-label="Пиксельный телевизор с надписью TiVi">' + out + '</svg>';
  }

  function initArt() {
    const logo = $('#tv-logo');
    const svg = tvSVG();
    if (logo) logo.innerHTML = svg;
    $$('[data-sprite]').forEach((n) => { n.innerHTML = spriteSVG(n.dataset.sprite, Number(n.dataset.scale) || 3); });
    const fav = document.createElement('link');
    fav.rel = 'icon';
    fav.href = 'data:image/svg+xml,' + encodeURIComponent(svg.replace(' role="img"', ''));
    document.head.appendChild(fav);
  }

  /* ------------------------------------------------------------------ */
  /* Диалоги и уведомления                                              */
  /* ------------------------------------------------------------------ */
  function toast(msg, kind) {
    const box = $('#toasts');
    if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast' + (kind ? ' ' + kind : '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => t.remove(), 4200);
  }

  /** Универсальное окно в стиле Win98. Возвращает Promise<{value, data}>. */
  function modal({ title, icon = 'ℹ️', html = '', buttons, wide = false, red = false, onOpen }) {
    buttons = buttons || [{ label: 'OK', value: 'ok', primary: true }];
    return new Promise((resolve) => {
      const prevFocus = document.activeElement;
      const wrap = document.createElement('div');
      wrap.className = 'overlay';
      wrap.innerHTML =
        '<div class="win dialog' + (wide ? ' wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
        '<div class="titlebar' + (red ? ' titlebar-red' : '') + '"><span class="tb-ico" aria-hidden="true">' + icon + '</span><span class="title">' + esc(title) + '</span>' +
        '<span class="tb-btns"><button type="button" class="tb-btn" data-dismiss aria-label="Закрыть">X</button></span></div>' +
        '<form class="dlg-body" novalidate>' + html +
        '<div class="dlg-buttons">' +
        buttons.map((b) => '<button class="btn' + (b.primary ? ' btn-primary' : '') + '" type="' + (b.primary ? 'submit' : 'button') + '" data-value="' + esc(b.value) + '"' + (b.cancel ? ' data-cancel' : '') + '>' + esc(b.label) + '</button>').join('') +
        '</div></form></div>';
      document.body.appendChild(wrap);
      const form = $('form', wrap);
      const primary = buttons.find((b) => b.primary);
      const cancel = buttons.find((b) => b.cancel) || buttons[buttons.length - 1];
      let done = false;
      const close = (value) => {
        if (done) return;
        done = true;
        const data = Object.fromEntries(new FormData(form).entries());
        document.removeEventListener('keydown', onKey, true);
        wrap.remove();
        if (prevFocus && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) { /* */ } }
        resolve({ value, data });
      };
      const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(cancel && !cancel.primary ? cancel.value : null); } };
      document.addEventListener('keydown', onKey, true);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }
        close(primary ? primary.value : 'ok');
      });
      $$('button[type=button][data-value]', wrap).forEach((b) => b.addEventListener('click', () => close(b.dataset.value)));
      $('[data-dismiss]', wrap).addEventListener('click', () => close(cancel && !cancel.primary ? cancel.value : null));
      wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) close(cancel && !cancel.primary ? cancel.value : null); });
      const first = $('input', wrap) || $('button[type=submit]', wrap) || $('.btn', wrap);
      if (onOpen) onOpen(wrap, form);
      if (first) first.focus({ preventScroll: true });
    });
  }

  const alertBox = (title, icon, html) => modal({ title, icon, html: '<div class="dlg-row"><div class="dlg-ico" aria-hidden="true">' + icon + '</div><div class="dlg-text">' + html + '</div></div>' });

  function showHelp() {
    return modal({
      title: 'Справка — Как это работает', icon: '❓', wide: true,
      html: '<div class="dlg-text"><ol>' +
        '<li>В окне <b>Wishlist.exe</b> нажми на строку с категорией (например, «Подсвечники»): откроется папка.</li>' +
        '<li>В каждой категории несколько <b>позиций</b>. Нажми «<b>☐ Зарезервировать</b>»: имя вводить не нужно, позиция сразу станет занятой.</li>' +
        '<li>Одному гостю можно занять <b>до ' + MAX_TOTAL + ' позиций</b> (по одной в категории), чтобы хватило всем.</li>' +
        '<li><b>Примеры</b> со ссылками и картинками нужны только для вдохновения. Можно взять именно пример («Хочу этот пример») или подарить совсем другое по вайбу.</li>' +
        '<li>Нужного нет? Раздел <b>«Подарю своё»</b> для этого и нужен: отмечаться и ничего писать не надо, приноси своё без ограничений.</li>' +
        '<li>Передумал(а)? У своей брони есть кнопка «Отменить», позиция сразу освободится. Свои брони видны в блоке «Мои брони».</li>' +
        '<li><b>Кружки не дарить!</b> 🚫☕</li></ol></div>'
    });
  }

  /* ------------------------------------------------------------------ */
  /* Хранилище броней: Supabase (общее) или localStorage (локальное)    */
  /* ------------------------------------------------------------------ */
  const err = (code) => { const e = new Error(code); e.code = code; return e; };

  /* Сколько позиций можно занять одному гостю. Те же числа зашиты в supabase.sql (функция enforce_limit). */
  const MAX_TOTAL = Math.max(1, Number(CFG.maxPerGuest) || 3);

  /* Бронь подписывается не именем, а кодом устройства: по нему считаются лимиты, и только им можно
     отменить бронь. Хранится в этом браузере; код можно перенести на другое устройство. */
  const GID_RE = /^[A-Za-z0-9-]{16,64}$/;
  let gid = (() => { const g = store.get(KEY.gid, ''); if (GID_RE.test(g)) return g; const n = uid(); store.set(KEY.gid, n); return n; })();
  const setGid = (g) => { store.set(KEY.prev, gid); gid = g; store.set(KEY.gid, g); };

  /** Единая проверка правил брони (локальный режим и предпроверка в браузере). Возвращает код ошибки или null. */
  function limitCheck(rows, cat, isMineRow, exampleId) {
    if (exampleId && rows.some((r) => r.example === exampleId)) return 'TAKEN';
    const mineRows = rows.filter(isMineRow);
    const limited = (r) => slotsOf(catById.get(r.category)) > 0;
    if (slotsOf(cat)) {
      if (rows.filter((r) => r.category === cat.id).length >= slotsOf(cat)) return 'LIMIT';
      if (mineRows.some((r) => r.category === cat.id)) return 'ALREADY';
      if (mineRows.filter(limited).length >= MAX_TOTAL) return 'TOTAL';
    }
    return null;
  }

  function localBackend() {
    const read = () => store.get(KEY.local, []);
    return {
      remote: false,
      async load() { return read().map((r) => { const { token, ...rest } = r; return Object.assign(rest, { mine: token === gid }); }); },
      async reserve(rec) {
        if (!storageOk) throw err('NET');
        const all = read();
        if (all.some((r) => r.item_id === rec.item_id)) throw err('NET');
        const code = limitCheck(all, catById.get(rec.category), (r) => r.token === gid, rec.example);
        if (code) throw err(code);
        all.push(Object.assign({}, rec, { token: gid, created_at: new Date().toISOString() }));
        store.set(KEY.local, all);
      },
      async cancel(itemId) {
        const all = read();
        const next = all.filter((r) => !(r.item_id === itemId && r.token === gid));
        store.set(KEY.local, next);
        return next.length !== all.length;
      },
      async visits(bump) {
        const n = (store.get(KEY.visits, 0) || 0) + (bump ? 1 : 0);
        if (bump) store.set(KEY.visits, n);
        return n;
      }
    };
  }

  function supabaseBackend(url, key) {
    const base = url.replace(/\/+$/, '') + '/rest/v1';
    const headers = { apikey: key };
    if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key;
    const json = Object.assign({ 'Content-Type': 'application/json' }, headers);
    return {
      remote: true,
      async load() {
        let r;
        try { r = await fetch(base + '/rpc/list_reservations', { method: 'POST', headers: json, body: JSON.stringify({ p_token: gid }), cache: 'no-store' }); } catch (e) { throw err('NET'); }
        if (!r.ok) throw err('NET');
        return r.json();
      },
      async reserve(rec) {
        let r;
        try {
          r = await fetch(base + '/reservations', { method: 'POST', headers: Object.assign({ Prefer: 'return=minimal' }, json), body: JSON.stringify(Object.assign({}, rec, { token: gid })) });
        } catch (e) { throw err('NET'); }
        if (r.ok) return;
        const b = await r.json().catch(() => ({}));
        const m = String(b.message || '') + String(b.details || '');
        if (b.code === '23505') throw err(/example/.test(m) ? 'TAKEN' : 'NET');
        if (/LIMIT_REACHED/.test(m)) throw err('LIMIT');
        if (/ALREADY_BOOKED/.test(m)) throw err('ALREADY');
        if (/TOTAL_LIMIT/.test(m)) throw err('TOTAL');
        throw err('NET');
      },
      async cancel(itemId) {
        let r;
        try { r = await fetch(base + '/rpc/cancel_reservation', { method: 'POST', headers: json, body: JSON.stringify({ p_item: itemId, p_token: gid }) }); } catch (e) { throw err('NET'); }
        if (!r.ok) throw err('NET');
        return r.json();
      },
      async visits(bump) {
        const r = await fetch(base + '/rpc/' + (bump ? 'bump_visits' : 'get_visits'), { method: 'POST', headers: json, body: '{}' });
        if (!r.ok) throw err('NET');
        return Number(await r.json()) || 0;
      }
    };
  }

  const backend = CFG.backend && CFG.backend.supabaseUrl && CFG.backend.supabaseAnonKey
    ? supabaseBackend(CFG.backend.supabaseUrl, CFG.backend.supabaseAnonKey)
    : localBackend();

  /* ------------------------------------------------------------------ */
  /* Состояние                                                          */
  /* ------------------------------------------------------------------ */
  const state = {
    reservations: new Map(),         // item_id -> запись
    mine: new Set(),                 // item_id моих броней (сервер сравнивает токен, не браузер)
    open: new Set(),
    loaded: false,
    lastSync: null,
    syncError: false,
    busy: false
  };

  const slotsOf = (cat) => (cat && cat.slots > 0 ? cat.slots : 0);   // 0 = без лимита
  const countIn = (catId) => { let n = 0; state.reservations.forEach((r) => { if (r.category === catId) n++; }); return n; };
  const isFull = (cat) => slotsOf(cat) > 0 && countIn(cat.id) >= slotsOf(cat);
  const exampleOwner = (exId) => { let o = null; state.reservations.forEach((r) => { if (r.example === exId) o = r; }); return o; };
  const isMine = (id) => state.mine.has(id);
  const myRows = () => { const a = []; state.reservations.forEach((r) => { if (state.mine.has(r.item_id)) a.push(r); }); return a; };
  const myLimitedCount = () => myRows().filter((r) => slotsOf(catById.get(r.category)) > 0).length;
  const setBusy = (on) => { state.busy = on; document.body.classList.toggle('is-busy', on); };

  let refreshSeq = 0;
  async function refresh(silent) {
    const my = ++refreshSeq;
    let ok = false;
    try {
      const rows = await backend.load();
      if (my !== refreshSeq) return true;     // пришёл более свежий ответ, этот устарел
      const map = new Map(), mine = new Set();
      rows.forEach((r) => { map.set(r.item_id, r); if (r.mine) mine.add(r.item_id); });
      state.reservations = map; state.mine = mine;
      state.loaded = true; state.lastSync = new Date(); state.syncError = false;
      ok = true;
    } catch (e) {
      if (my !== refreshSeq) return false;
      state.syncError = true;
      if (!silent) toast('Не получилось загрузить брони. Проверь интернет и нажми «Обновить».', 'err');
    }
    render();
    return ok;
  }

  /* ------------------------------------------------------------------ */
  /* Картинки по ссылке (microlink.io) с запасным вариантом             */
  /* ------------------------------------------------------------------ */
  const ogCache = store.get(KEY.og, {});
  const ogPending = new Map();
  const BAD_TITLE = /access denied|attention required|just a moment|forbidden|captcha/i;

  async function fetchOG(url) {
    const hit = ogCache[url];
    const DAY = 864e5;
    if (hit && Date.now() - hit.ts < (hit.img ? 30 * DAY : DAY)) return hit.img;
    if (ogPending.has(url)) return ogPending.get(url);
    const p = (async () => {
      let img = null;
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 9000);
        const r = await fetch('https://api.microlink.io/?url=' + encodeURIComponent(url), { signal: ctl.signal });
        clearTimeout(timer);
        const j = await r.json();
        if (j && j.status === 'success' && j.data && j.data.image && j.data.image.url && !BAD_TITLE.test(j.data.title || '')) img = j.data.image.url;
      } catch (e) { /* нет сети / лимит: останется заглушка */ }
      ogCache[url] = { img, ts: Date.now() };
      store.set(KEY.og, ogCache);
      ogPending.delete(url);
      return img;
    })();
    ogPending.set(url, p);
    return p;
  }

  function placeholder(cat, shop, sub) {
    return '<div class="ph"><span class="ph-ico" aria-hidden="true">' + esc(cat ? cat.icon : '🎁') + '</span><span class="ph-shop">' + esc(shop || 'Идея') + '</span>' + (sub ? '<span class="ph-sub">' + esc(sub) + '</span>' : '') + '</div>';
  }

  function hydrateImages(root) {
    if (!CFG.autoImages) return;
    $$('.card-img[data-og]', root).forEach(async (box) => {
      const url = box.dataset.og;
      box.removeAttribute('data-og');
      const img = await fetchOG(url);
      if (img && box.isConnected) {
        const el = document.createElement('img');
        el.alt = ''; el.loading = 'lazy'; el.referrerPolicy = 'no-referrer'; el.src = img;
        el.addEventListener('error', () => { const c = catById.get(box.dataset.cat); box.innerHTML = placeholder(c, box.dataset.shop); });
        box.innerHTML = ''; box.appendChild(el);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Рендер вишлиста                                                    */
  /* ------------------------------------------------------------------ */
  const SEARCH_SHOPS = [
    ['IKEA', 'ikea.com/lv/ru'], ['Zara Home', 'zarahome.com/lv'], ['Ksenukai', 'ksenukai.lv'], ['Depo', 'online.depo.lv']
  ];

  function searchRow(cat) {
    if (!cat.search) return '';
    const q = cat.search;
    const g = (site) => 'https://www.google.com/search?q=' + encodeURIComponent('site:' + site + ' ' + q);
    return '<div class="search-row"><span>🔍 Где искать идеи:</span>' +
      '<a class="btn" target="_blank" rel="noopener noreferrer" href="https://www.pinterest.com/search/pins/?q=' + encodeURIComponent(q) + '">Pinterest</a>' +
      SEARCH_SHOPS.map(([n, site]) => '<a class="btn" target="_blank" rel="noopener noreferrer" href="' + g(site) + '">' + n + '</a>').join('') + '</div>';
  }

  function segs(used, limit) {
    let s = '<span class="seg' + (used >= limit ? ' full' : '') + '" aria-hidden="true">';
    for (let i = 0; i < limit; i++) s += '<i class="' + (i < used ? 'on' : '') + '"></i>';
    return s + '</span>';
  }

  function plural(n, f) { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? f[2] : b > 1 && b < 5 ? f[1] : b === 1 ? f[0] : f[2]; }

  function exampleCard(cat, ex) {
    const owner = exampleOwner(ex.id);
    const mine = owner && isMine(owner.item_id);
    const shop = shopOf(ex);
    const link = safeUrl(ex.url);
    let imgInner;
    if (ex.image) imgInner = '<img src="' + esc(ex.image) + '" alt="' + esc(ex.title) + '" loading="lazy" referrerpolicy="no-referrer">';
    else imgInner = placeholder(cat, shop, link ? 'фото на сайте магазина' : '');
    const st = owner ? '<span class="stamp' + (mine ? ' mine' : '') + '">' + (mine ? 'Твой выбор' : 'Уже выбрали') + '</span>' : '';
    let btn;
    if (owner) btn = '<button type="button" class="btn" disabled>' + (mine ? '☑ Это твоя бронь' : '☒ Этот пример уже выбрали') + '</button>';
    else if (isFull(cat)) btn = '<button type="button" class="btn" data-action="full" data-cat="' + esc(cat.id) + '">⛔ Все места заняты</button>';
    else if (myRows().some((r) => r.category === cat.id)) btn = '<button type="button" class="btn" disabled>Здесь у тебя уже есть бронь</button>';
    else if (myLimitedCount() >= MAX_TOTAL) btn = '<button type="button" class="btn" disabled>Твой лимит: ' + MAX_TOTAL + ' из ' + MAX_TOTAL + '</button>';
    else btn = '<button type="button" class="btn btn-primary" data-action="reserve" data-cat="' + esc(cat.id) + '" data-example="' + esc(ex.id) + '">☐ Хочу этот пример</button>';
    return '<article class="card' + (owner ? ' is-reserved' : '') + (mine ? ' is-mine' : '') + '" data-item="' + esc(ex.id) + '">' +
      '<div class="card-img"' + (!ex.image && link && CFG.autoImages ? ' data-og="' + esc(link) + '"' : '') + ' data-cat="' + esc(cat.id) + '" data-shop="' + esc(shop) + '">' + imgInner + st + '</div>' +
      '<div class="card-body"><span class="shop-tag">' + esc(shop) + '</span><h4>' + esc(ex.title) + '</h4>' +
      '<div class="card-actions">' + (link ? '<a class="btn" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">Открыть в магазине ↗</a>' : '') + btn + '</div></div></article>';
  }

  const cancelBtn = (id) => '<button type="button" class="btn btn-small" data-action="cancel" data-id="' + esc(id) + '">Отменить</button>';

  function reservationRow(cat, rec) {
    const mine = isMine(rec.item_id);
    const link = safeUrl(rec.url);
    const what = rec.title ? (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(rec.title) + ' ↗</a>' : esc(rec.title)) : '';
    return '<li class="res' + (mine ? ' mine' : '') + '"><span class="res-n" aria-hidden="true">☑</span>' +
      '<span class="res-text"><b>' + (mine ? 'Твоя бронь' : 'Занято') + '</b>' + (rec.example ? ' <span class="chip">из примеров</span>' : '') + (what ? '<br>' + what : '') + '</span>' +
      (mine ? cancelBtn(rec.item_id) : '') + '</li>';
  }

  const freeRow = (cat, why) => '<li class="res free"><span class="res-n" aria-hidden="true">☐</span><span class="res-text"><b>Свободно</b></span>' +
    (why === 'here' ? '<button type="button" class="btn btn-small" disabled>Здесь у тебя уже есть</button>'
      : why === 'cap' ? '<button type="button" class="btn btn-small" disabled>Твой лимит: ' + MAX_TOTAL + ' из ' + MAX_TOTAL + '</button>'
      : '<button type="button" class="btn btn-primary btn-small" data-action="reserve" data-cat="' + esc(cat.id) + '">Зарезервировать</button>') + '</li>';

  function categoryHTML(cat) {
    const own = cat.kind === 'own';
    const examples = EXAMPLES.filter((i) => i.cat === cat.id);
    const recs = [];
    state.reservations.forEach((r) => { if (r.category === cat.id) recs.push(r); });
    const used = recs.length;
    const slots = slotsOf(cat);
    const full = slots > 0 && used >= slots;
    const left = slots - used;
    const open = state.open.has(cat.id);

    let chips = '';
    if (slots) {
      chips += '<span class="chip ' + (full ? 'chip-full' : used ? 'chip-warn' : 'chip-ok') + '">' + segs(used, slots) +
        (full ? 'Все места заняты: ' + used + ' из ' + slots : 'Занято: ' + used + ' из ' + slots + ' · осталось: ' + left) + '</span>';
    }
    if (examples.length) chips += '<span class="chip">' + examples.length + ' ' + plural(examples.length, ['пример', 'примера', 'примеров']) + '</span>';

    let slotBox, list;
    if (own) {
      slotBox = ''; list = '';
    } else {
      slotBox = '<div class="slots-box' + (full ? ' full' : '') + '"><div class="slots-line">' + segs(used, slots) + '<span>' + (full
        ? '🚫 Все ' + slots + ' позиции в этой категории заняты. Выбери, пожалуйста, другую категорию 🙂'
        : 'Позиций в категории: <b>' + slots + '</b>. Занято: <b>' + used + '</b>. Свободно: <b>' + left + '</b>. Одна позиция на гостя.') + '</span></div></div>';
      list = '<div class="sub-h">🎁 Позиции</div><ul class="res-list">' + recs.map((r) => reservationRow(cat, r)).join('') + (full ? '' : freeRow(cat, recs.some((r) => isMine(r.item_id)) ? 'here' : myLimitedCount() >= MAX_TOTAL ? 'cap' : '').repeat(left)) + '</ul>';
    }

    const vibe = (cat.vibe || []).length
      ? '<div class="vibe-row">' + cat.vibe.map((src) => '<button type="button" class="vibe-thumb' + (/pinterest/.test(src) ? ' wide' : '') + '" data-action="zoom" data-src="' + esc(src) + '" aria-label="Увеличить картинку-вайб"><img src="' + esc(src) + '" alt="Вайб: ' + esc(cat.title) + '" loading="lazy"></button>').join('') +
        '<span class="vibe-cap">Ориентир по вайбу. Нажми, чтобы увеличить.</span></div>'
      : '';

    const exBlock = examples.length
      ? '<div class="sub-h">💡 Примеры для вдохновения</div><p class="ex-note">Это только идеи. Бронь не привязана к ним: можно взять любой пример или подарить своё в таком же духе.</p>' +
        '<div class="cards">' + examples.map((e) => exampleCard(cat, e)).join('') + '</div>'
      : (own ? '' : '<p class="ex-note">Примеров со ссылками тут пока нет: ориентируйся на описание и вайб.</p>');

    if (own) return '<section class="cat cat-own open" data-cat="' + esc(cat.id) + '"><div class="cat-head cat-head-static"><span class="cat-ico" aria-hidden="true">' + esc(cat.icon) + '</span><span class="cat-name">' + esc(cat.title) + '</span></div>' +
      '<div class="cat-body" id="body-' + esc(cat.id) + '">' + (cat.note ? '<p class="cat-note">📌 ' + esc(cat.note) + '</p>' : '') + vibe + '</div></section>';

    return '<section class="cat' + (open ? ' open' : '') + '" data-cat="' + esc(cat.id) + '">' +
      '<button type="button" class="cat-head" data-action="toggle" data-cat="' + esc(cat.id) + '" aria-expanded="' + open + '" aria-controls="body-' + esc(cat.id) + '">' +
      '<span class="cat-ico" aria-hidden="true">' + esc(cat.icon) + '</span><span class="cat-name">' + esc(cat.title) + '</span>' +
      '<span class="cat-chev" data-arrow="' + (open ? '▼' : '▶') + '">' + (open ? '▼ закрыть' : '▶ открыть') + '</span>' +
      '<span class="cat-meta">' + chips + '</span></button>' +
      '<div class="cat-body" id="body-' + esc(cat.id) + '"' + (open ? '' : ' hidden') + '>' +
      (cat.note ? '<p class="cat-note">📌 ' + esc(cat.note) + '</p>' : '') + slotBox + list + vibe + searchRow(cat) + exBlock +
      '</div></section>';
  }

  /* Перерисовываем только те категории, чей HTML изменился: остальные (и их картинки) не трогаем,
     иначе страница мигает и скачет при каждом фоновом обновлении броней. */
  const catCache = new Map();
  function renderCats(list) {
    if (!list.querySelector('.cat')) { list.innerHTML = ''; catCache.clear(); }
    CATS.forEach((cat) => {
      const html = categoryHTML(cat);
      const el = list.querySelector('.cat[data-cat="' + cat.id + '"]');
      if (el && catCache.get(cat.id) === html) return;
      const tpl = document.createElement('template');
      tpl.innerHTML = html.trim();
      const node = tpl.content.firstElementChild;
      if (el) el.replaceWith(node); else list.appendChild(node);
      catCache.set(cat.id, html);
    });
  }

  let lastMineHtml = null;
  function renderMine() {
    const box = $('#wl-mine');
    if (!box) return;
    const warn = storageOk ? '' : '<p class="mine-warn">⚠️ Браузер не сохраняет данные (приватный режим?): после перезагрузки страницы брони перестанут быть «твоими». Запиши свой код: <b>' + esc(gid) + '</b></p>';
    if (!state.loaded) { box.hidden = !warn; box.innerHTML = warn; lastMineHtml = null; return; }
    const rows = myRows();
    const used = myLimitedCount();
    const items = rows.map((r) => {
      const c = catById.get(r.category) || {};
      return '<li class="res mine"><span class="res-n" aria-hidden="true">' + esc(c.icon || '🎁') + '</span><span class="res-text"><b>' + esc(c.title || r.category) + '</b>' +
        (r.title ? '<br>' + esc(r.title) : '') + '</span>' + cancelBtn(r.item_id) + '</li>';
    }).join('');
    box.hidden = false;
    const html = warn + '<div class="mine-head"><b>🧾 Мои брони:</b> ' + segs(used, MAX_TOTAL) + '<span>' + used + ' из ' + MAX_TOTAL + '</span></div>' +
      (rows.length ? '<ul class="res-list">' + items + '</ul>' : '<p class="mine-empty">Пока ничего не забронировано. Можно занять до ' + MAX_TOTAL + ' позиций, чтобы хватило всем.</p>') +
      '<p class="mine-foot"><button type="button" class="btn btn-small" data-action="code">🔑 Мой код (для другого устройства)</button></p>';
    if (html !== lastMineHtml) { box.innerHTML = html; lastMineHtml = html; }
  }

  function render() {
    const list = $('#wl-list');
    if (!list) return;
    if (!state.loaded) { catCache.clear(); list.innerHTML = state.syncError
      ? '<p class="empty-note">⚠️ Не получилось загрузить вишлист. Проверь интернет. <button type="button" class="btn btn-small" data-action="refresh">🔄 Попробовать снова</button></p>'
      : '<p class="empty-note">⏳ Загружаю вишлист…</p>'; }
    else renderCats(list);
    list.classList.toggle('only-free', $('#only-free').checked);
    renderMine();
    $$('[data-max="total"]').forEach((n) => { n.textContent = MAX_TOTAL; });

    const totalSlots = CATS.reduce((n, c) => n + slotsOf(c), 0);
    let taken = 0;
    state.reservations.forEach((r) => { if (slotsOf(catById.get(r.category)) > 0) taken++; });
    $('#wl-summary').textContent = state.loaded ? 'Занято позиций: ' + taken + ' из ' + totalSlots : '…';
    const st = $('#wl-status');
    if (backend.remote) st.textContent = state.syncError ? '🔴 Нет связи с базой. Показываю последние данные.' : '🟢 Брони общие для всех гостей' + (state.lastSync ? ' · обновлено ' + clock(state.lastSync) : '');
    else st.textContent = CFG.showModeHint ? '💾 Локальный режим: брони сохраняются только в этом браузере (подключи Supabase, см. README).' : 'Готово';
    $$('.cat.open', list).forEach((c) => hydrateImages(c));
  }

  /* ------------------------------------------------------------------ */
  /* Действия гостя                                                     */
  /* ------------------------------------------------------------------ */
  function fullMessage(cat) {
    return alertBox('Все места заняты', '🚫', '<p><b>В категории «' + esc(cat.title) + '» уже заняты все ' + slotsOf(cat) + ' позиции.</b></p><p>Выбери, пожалуйста, другую категорию или просто принеси своё 🙂</p>');
  }

  /** Понятное объяснение, почему бронь не прошла (и в браузере, и по ответу базы). */
  function explain(code, cat, stale) {
    const t = cat ? esc(cat.title) : '';
    if (code === 'LIMIT') return alertBox(stale ? 'Не успели' : 'Все места заняты', stale ? '💨' : '🚫', stale
      ? '<p><b>К сожалению, последнюю позицию в категории «' + t + '» только что забрал кто-то другой.</b></p><p>Список броней уже обновился. Выбери другую категорию или просто принеси своё 🙂</p>'
      : '<p>В категории «' + t + '» уже заняты все позиции. Выбери другую категорию 🙂</p>');
    if (code === 'ALREADY') return alertBox('Уже есть бронь', '🙂', '<p>В категории «' + t + '» у тебя уже есть позиция. Одна позиция на гостя в категории, чтобы хватило всем.</p><p>Хочешь поменять? Отмени текущую бронь (кнопка «Отменить») и выбери другую.</p>');
    if (code === 'TOTAL') return alertBox('Лимит броней', '🙂', '<p>Ты уже занял(а) <b>' + MAX_TOTAL + ' из ' + MAX_TOTAL + '</b> позиций. Это максимум на гостя, чтобы хватило всем.</p><p>Чтобы взять другую, отмени одну из своих броней (блок «Мои брони»).</p>');
    if (code === 'TAKEN') return alertBox('Не успели', '💨', '<p><b>К сожалению, этот пример уже улетел кому-то другому.</b></p><p>Список броней уже обновился. Выбери другой пример или подари своё в таком же духе 🙂</p>');
    toast('Не удалось сохранить бронь: нет связи. Попробуй ещё раз.', 'err');
    return Promise.resolve();
  }

  async function commit(rec) {
    if (state.busy) return false;
    const cat = catById.get(rec.category);
    setBusy(true);
    let failed = null, refreshed = true, pre = null;
    try {
      await refresh(true);     // свежие брони прямо перед бронированием (фонового обновления нет)
      pre = limitCheck(Array.from(state.reservations.values()), cat, (r) => state.mine.has(r.item_id), rec.example);
      if (!pre) {
        try { await backend.reserve(rec); } catch (e) { failed = e; }
        refreshed = await refresh(true);
      }
    } finally { setBusy(false); }
    if (pre) { await explain(pre, cat, true); return false; }
    if (failed && failed.code === 'NET' && state.mine.has(rec.item_id)) failed = null;   // ответ потерялся, но бронь дошла
    if (failed) { await explain(failed.code, cat, true); return false; }
    toast(!refreshed ? 'Бронь сохранена, но список не обновился. Нажми «Обновить».' : 'Готово! Позиция «' + (cat ? cat.title : '') + '» забронирована 🎉', refreshed ? 'ok' : 'err');
    return true;
  }

  const newItemId = (catId) => 'slot:' + catId + ':' + uid().replace(/-/g, '').slice(0, 12);

  async function onReserve(catId, presetExample) {
    const cat = catById.get(catId);
    if (!cat || state.busy) return;
    if (cat.kind === 'own') return;     // «Подарю своё» только информация, бронировать там нечего
    const ex = presetExample ? exById.get(presetExample) : null;
    if (presetExample && (!ex || ex.cat !== cat.id)) return;
    await commit({ item_id: newItemId(cat.id), category: cat.id, title: ex ? ex.title : null, url: ex ? (safeUrl(ex.url) || null) : null, example: ex ? ex.id : null });
  }

  async function onCancel(id) {
    const rec = state.reservations.get(id);
    if (!rec || !state.mine.has(id) || state.busy) return;
    const cat = catById.get(rec.category) || {};
    const r = await modal({
      title: 'Отменить бронь?', icon: '❓',
      html: '<div class="dlg-row"><div class="dlg-ico" aria-hidden="true">❓</div><div class="dlg-text"><p>Снять твою бронь в категории «' + esc(cat.title || '') + '»' + (rec.title ? ':</p><p><b>' + esc(rec.title) + '</b></p>' : '.</p>') + '<p>Позиция (и пример, если ты выбирал(а) его) снова станет свободной для других гостей.</p></div></div>',
      buttons: [{ label: 'Да, отменить', value: 'ok', primary: true }, { label: 'Нет', value: 'no', cancel: true }]
    });
    if (r.value !== 'ok') return;
    setBusy(true);
    let ok = false, failed = false, refreshed = true;
    try {
      try { ok = await backend.cancel(id); } catch (e) { failed = true; }
      refreshed = await refresh(true);
    } finally { setBusy(false); }
    if (failed && refreshed && !state.reservations.has(id)) { failed = false; ok = true; }   // ответ потерялся, но бронь снята
    if (failed) toast('Не удалось отменить бронь: нет связи.', 'err');
    else if (ok) toast(refreshed ? 'Бронь снята, позиция снова свободна.' : 'Бронь снята, но список не обновился. Нажми «Обновить».', refreshed ? 'ok' : 'err');
    else toast('Этой брони уже нет, или она оформлена с другого устройства (см. «Мой код»).', 'err');
  }

  async function onCode() {
    const r = await modal({
      title: 'Мой код', icon: '🔑', wide: true,
      html: '<div class="dlg-text"><p>Брони подписываются не именем, а кодом этого устройства. Он нужен, чтобы отменять свои брони с другого телефона или компьютера.</p></div>' +
        '<div class="field"><label for="f-code">Твой код</label><input id="f-code" type="text" readonly value="' + esc(gid) + '"><button type="button" class="btn btn-small" data-action="copy-code">📋 Скопировать</button></div>' +
        (store.get(KEY.prev, '') ? '<div class="field"><label for="f-prev">Прошлый код этого устройства (чтобы вернуться)</label><input id="f-prev" type="text" readonly value="' + esc(store.get(KEY.prev, '')) + '"></div>' : '') +
        '<div class="field"><label for="f-newcode">Есть код с другого устройства?</label><input id="f-newcode" name="newcode" type="text" maxlength="64" autocomplete="off" placeholder="Вставь код сюда"><span class="hint">Это устройство подхватит те брони. Брони, сделанные отсюда, останутся на старом коде: сохрани его, если они нужны.</span></div>',
      buttons: [{ label: 'Применить код', value: 'apply', primary: true }, { label: 'Закрыть', value: 'close', cancel: true }]
    });
    if (r.value !== 'apply') return;
    const code = String(r.data.newcode || '').trim();
    if (!code) return;
    if (!GID_RE.test(code)) { toast('Код не подходит: он длиннее и состоит из букв, цифр и дефисов.', 'err'); return; }
    if (code === gid) { toast('Это уже твой код.'); return; }
    if (state.mine.size) {
      const c = await modal({
        title: 'Заменить код?', icon: '⚠️',
        html: '<div class="dlg-text"><p>С этого устройства сделано броней: <b>' + state.mine.size + '</b>. После замены кода они перестанут быть «твоими» здесь.</p><p>Старый код: <b>' + esc(gid) + '</b>. Запиши его, если хочешь вернуться.</p></div>',
        buttons: [{ label: 'Заменить код', value: 'ok', primary: true }, { label: 'Отмена', value: 'no', cancel: true }]
      });
      if (c.value !== 'ok') return;
    }
    setGid(code);
    await refresh(true);
    toast('Код применён: показываю брони с того устройства.', 'ok');
  }

  function toggleCat(catId, forceOpen) {
    if ((catById.get(catId) || {}).kind === 'own') return;     // этот блок всегда открыт
    const open = forceOpen === undefined ? !state.open.has(catId) : forceOpen;
    if (open === state.open.has(catId)) return;
    open ? state.open.add(catId) : state.open.delete(catId);
    const sec = $('.cat[data-cat="' + catId + '"]');
    if (!sec) return;
    sec.classList.toggle('open', open);
    const head = $('.cat-head', sec), body = $('.cat-body', sec), chev = $('.cat-chev', sec);
    head.setAttribute('aria-expanded', String(open));
    body.hidden = !open;
    chev.dataset.arrow = open ? '▼' : '▶';
    chev.textContent = open ? '▼ закрыть' : '▶ открыть';
    if (open) hydrateImages(sec);
    const cat = catById.get(catId);
    if (cat) catCache.set(catId, categoryHTML(cat));
  }

  /* ------------------------------------------------------------------ */
  /* Окна: свернуть / развернуть / закрыть                              */
  /* ------------------------------------------------------------------ */
  function initWindows() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-wc]');
      if (!b) return;
      const win = b.closest('[data-win]');
      if (!win) return;
      if (b.dataset.wc === 'min') { win.classList.toggle('minimized'); }
      if (b.dataset.wc === 'max') { win.classList.remove('minimized'); win.classList.remove('flash'); void win.offsetWidth; win.classList.add('flash'); win.scrollIntoView({ block: 'start' }); }
      if (b.dataset.wc === 'close') alertBox('Ошибка', '❌', '<p>Невозможно закрыть окно: новоселье ещё не закончилось! Пожалуйста, приходите 🏠</p>');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Общий обработчик кликов                                            */
  /* ------------------------------------------------------------------ */
  function initActions() {
    document.addEventListener('click', async (e) => {
      const t = e.target.closest('[data-action]');
      const menu = $('#start-menu'), sb = $('#start-btn');
      if (menu && !menu.hidden && !e.target.closest('.start-wrap')) { menu.hidden = true; sb.setAttribute('aria-expanded', 'false'); }
      if (!t) return;
      const a = t.dataset.action;
      if (a === 'toggle') toggleCat(t.dataset.cat);
      else if (a === 'reserve') onReserve(t.dataset.cat, t.dataset.example);
      else if (a === 'cancel') onCancel(t.dataset.id);
      else if (a === 'code') onCode();
      else if (a === 'copy-code') copyText(gid);
      else if (a === 'full') fullMessage(catById.get(t.dataset.cat));
      else if (a === 'goto-cat') { if (menu) menu.hidden = true; toggleCat(t.dataset.cat, true); const sec = $('.cat[data-cat="' + t.dataset.cat + '"]'); if (sec) sec.scrollIntoView({ block: 'start' }); }
      else if (a === 'help') { if (menu) menu.hidden = true; showHelp(); }
      else if (a === 'refresh') { if (menu) menu.hidden = true; toast('Обновляю…'); refresh(false); }
      else if (a === 'expand-all') { const foldable = CATS.filter((c) => c.kind !== 'own'); const all = state.open.size < foldable.length; foldable.forEach((c) => toggleCat(c.id, all)); t.textContent = all ? '📁 Свернуть всё' : '📂 Раскрыть всё'; }
      else if (a === 'zoom') modal({ title: 'Вайб.bmp', icon: '🖼️', wide: true, html: '<img class="zoom-img" src="' + esc(t.dataset.src) + '" alt="Картинка-вайб">', buttons: [{ label: 'Закрыть', value: 'ok', primary: true }] });
      else if (a === 'copy-address') copyText(CFG.event.address || '');
      else if (a === 'toggle-code') {
        const el = $('#info-code'); const hidden = el.dataset.hidden === 'true';
        el.dataset.hidden = hidden ? 'false' : 'true';
        el.textContent = hidden ? (CFG.event.doorCode || '—') : '••••••';
        t.textContent = hidden ? '🙈 Скрыть' : '👁️ Показать';
      }
    });

    $('#only-free').addEventListener('change', render);
    $('#start-btn').addEventListener('click', () => {
      const menu = $('#start-menu'); menu.hidden = !menu.hidden;
      $('#start-btn').setAttribute('aria-expanded', String(!menu.hidden));
    });
    $('#start-menu').addEventListener('click', (e) => { if (e.target.closest('a')) { $('#start-menu').hidden = true; $('#start-btn').setAttribute('aria-expanded', 'false'); } });
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast('Скопировано 📋', 'ok'); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('Скопировано 📋', 'ok'); } catch (e2) { toast('Не получилось скопировать', 'err'); }
      ta.remove();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Информация, счётчик, часы                                          */
  /* ------------------------------------------------------------------ */
  function initInfo() {
    const ev = CFG.event, dateEl = $('#info-date');
    const parts = String(ev.date || '').match(/^(.*?)(\d{1,2}:\d{2})\s*$/);
    if (ev.oldTime && parts) {
      dateEl.innerHTML = esc(parts[1]) + '<s class="time-old" title="было">' + esc(ev.oldTime) + '</s> <b class="time-new">' + esc(parts[2]) + '</b>';
      const note = $('#time-notice');
      if (note) { note.innerHTML = '⚠️ <b>Время изменилось!</b> Начинаем в <b class="time-new">' + esc(parts[2]) + '</b> вместо <s class="time-old">' + esc(ev.oldTime) + '</s>'; note.hidden = false; }
    } else dateEl.textContent = ev.date || '—';
    $('#info-address').textContent = CFG.event.address || '—';
    const map = safeUrl(CFG.event.mapsUrl);
    if (map) { const a = $('#info-map'); a.href = map; a.hidden = false; }
  }

  async function initCounter() {
    const bumped = store.sget('tivi.visit.counted') === '1';
    let n;
    try { n = await backend.visits(!bumped); } catch (e) { n = null; }
    if (!bumped && n != null) store.sset('tivi.visit.counted', '1');
    const el = $('#odometer');
    if (n == null) { el.textContent = '------'; return; }
    const digits = String((CFG.counterStart || 0) + n).padStart(6, '0');
    el.innerHTML = digits.split('').map((d) => '<span>' + d + '</span>').join('');
    el.setAttribute('aria-label', 'Счётчик посетителей: ' + Number(digits));
  }

  function initClock() {
    const tick = () => { const c = $('#clock'); if (c) c.textContent = clock(); };
    tick(); setInterval(tick, 20000);
  }

  /* ------------------------------------------------------------------ */
  /* Старт                                                              */
  /* ------------------------------------------------------------------ */
  function boot() {
    initArt();
    initInfo();
    initWindows();
    initActions();
    initClock();
    render();
    refresh(true);
    initCounter();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
