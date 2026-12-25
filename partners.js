/* Partners page: pictures whose landscape changes, and the viewer with all biomes. */
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = matchMedia('(max-width: 900px) and (min-height: 501px), (max-width: 600px)');
  if (history.state && history.state.sheet) history.replaceState(null, '');
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const pad = n => String(n).padStart(2, '0');

  /* ---- the biomes: groups are [button text, number, the one shown first] and follow the order of the items */
  const SETS = {};
  const add = (key, small, big, start, groups, items) => {
    let n = 0; groups = groups.map(g => { const o = { name: g[0], count: g[1], first: n, best: n + g[2] - 1 }; n += g[1]; return o; });
    items = items.map((x, i) => ({ id: x[0], name: x[1], set: key, kind: groups.findIndex(g => i >= g.first && i < g.first + g.count), small: small + x[0] + '.jpg', big: big + x[0] + '.jpg' }));
    SETS[key] = { key, items, groups, start: items.findIndex(x => x.id === start) };
  };
  const B = [['Flowers', 'flowers', 9, 6], ['Autumn', 'autumn', 5, 3], ['Dry', 'dry', 7, 5], ['Tropical', 'tropical', 9, 2], ['Meadows', 'grass', 4, 4], ['Leafy', 'deciduous', 15, 4], ['Evergreen', 'coniferous', 9, 7], ['Water', 'aqua', 3, 1], ['Winter', 'winter', 5, 1]];
  add('botaniq', 'images/partners/botaniq/', 'media/partners/cabin/', 'flowers-biome-06', B.map(k => [k[0], k[2], k[3]]),
    B.flatMap(k => Array.from({ length: k[2] }, (_, i) => [k[1] + '-biome-' + pad(i + 1), k[1][0].toUpperCase() + k[1].slice(1) + ' Biome ' + pad(i + 1)])));
  add('pine', 'media/partners/pine/small/', 'media/partners/pine/', 'pine-forest', /*pine*/[['Thick forest', 4, 1], ['Forest edge', 2, 1], ['Tall trunks', 6, 1], ['Open woods', 3, 1], ['Meadow', 3, 2]],
    [['pine-forest', 'Pine Forest'], ['biome-03', 'Biome 03'], ['biome-14', 'Biome 14'], ['pine-distance', 'Pine Distance'], ['pine-forest-edge', 'Pine Forest Edge'], ['biome-01', 'Biome 01'], ['biome-07', 'Biome 07'], ['biome-06', 'Biome 06'], ['biome-08', 'Biome 08'], ['biome-10', 'Biome 10'], ['biome-09', 'Biome 09'], ['biome-05', 'Biome 05'], ['biome-11', 'Biome 11'], ['biome-04', 'Biome 04'], ['biome-12', 'Biome 12'], ['pine-meadow', 'Pine Meadow'], ['biome-02', 'Biome 02'], ['biome-13', 'Biome 13']]/*end*/);
  add('gscatter', 'media/partners/gscatter/small/', 'media/partners/gscatter/', 'dense-ferns', /*gscatter*/[['Ferns', 1, 1], ['Maple', 1, 1], ['Moss', 1, 1], ['Forest floor', 1, 1], ['Dry field', 1, 1], ['Dandelions', 1, 1], ['Green meadow', 1, 1], ['Forest ground', 1, 1], ['Wild meadow', 1, 1]],
    [['dense-ferns', 'Dense Ferns'], ['maple-woodland', 'Maple Woodland'], ['moss-covered-ground', 'Moss Covered Ground'], ['sparse-forest-floor', 'Sparse Forest Floor'], ['dry-clover-field', 'Dry Clover Field'], ['blooming-dandelion-meadow', 'Blooming Dandelion Meadow'], ['essential-green-meadow', 'Essential Green Meadow'], ['forest-ground-moderate', 'Forest Ground Moderate'], ['wild-field-meadow', 'Wild Field Meadow']]/*end*/);

  /* pictures are loaded once, when they are needed */
  const cache = {};
  const load = src => cache[src] || (cache[src] = new Promise((ok, no) => { const i = new Image(); i.onload = () => { cache[src].img = i; ok(i); }; i.onerror = () => { delete cache[src]; no(); }; i.src = src; }));
  const quiet = src => load(src).catch(() => {});

  /* how a landscape spreads: small patches that start at the cabin and grow until the land is covered */
  const M = 200, clamp = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x);
  const makeField = seed => {
    const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const v = new Float32Array(M * M);
    [[5, .5], [11, .3], [23, .2], [47, .16], [95, .1]].forEach(([n, amp]) => {
      const g = Float32Array.from({ length: (n + 2) * (n + 2) }, rnd);
      for (let y = 0, k = 0; y < M; y++) for (let x = 0; x < M; x++, k++) {
        const fx = x / M * n, fy = y / M * n, ix = fx | 0, iy = fy | 0, a = ease(fx - ix), b = ease(fy - iy), i = iy * (n + 2) + ix;
        v[k] += amp * ((g[i] * (1 - a) + g[i + 1] * a) * (1 - b) + (g[i + n + 2] * (1 - a) + g[i + n + 3] * a) * b);
      }
    });
    for (let y = 0, k = 0; y < M; y++) for (let x = 0; x < M; x++, k++) v[k] += .95 * Math.hypot(x / M - .6, y / M - .62);
    let lo = Infinity, hi = -Infinity; for (const x of v) { if (x < lo) lo = x; if (x > hi) hi = x; }
    const B = 4095, scale = B / (hi - lo), sum = new Float32Array(B + 2);
    for (const x of v) sum[((x - lo) * scale | 0) + 1]++;
    for (let i = 1; i < sum.length; i++) sum[i] += sum[i - 1];
    for (let k = 0; k < v.length; k++) v[k] = sum[(v[k] - lo) * scale | 0] / v.length;
    return v;
  };
  const fields = []; let turnOf = 0;
  const nextField = () => { const i = turnOf++ % 3; return fields[i] || (fields[i] = makeField(11 + i * 7)); };
  const board = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
  const mask = board(M, M), dots = mask.createImageData(M, M);

  /* a stage shows one picture; its light fills the room around it */
  function Stage(box, amb, S = 1024, ratio = 1) {
    const cv = $('canvas', box), pic = $('img', box); const Y = Math.round(S * ratio); cv.width = S; cv.height = Y;
    const c = cv.getContext('2d'), a = amb && amb.getContext('2d'); let from, top;
    let to = null, t0 = 0, dur = 0, raf = 0, field = null;
    const light = () => {
      if (!amb) return;
      const A = amb.getBoundingClientRect(), B = box.getBoundingClientRect(); if (!A.width || !B.width || !B.height) return;
      const k = 72 / A.width, w = B.width * k, h = B.height * k, x = (B.left - A.left) * k, y = (B.top - A.top) * k, H = Math.max(8, Math.round(A.height * k));
      if (amb.width !== 72 || amb.height !== H) { amb.width = 72; amb.height = H; }
      for (let i = Math.floor(-x / w); i < Math.ceil((72 - x) / w); i++) for (let j = Math.floor(-y / h); j < Math.ceil((H - y) / h); j++) {   // mirrored on every side, so no edge shows
        const u = i & 1, v = j & 1; a.setTransform(u ? -1 : 1, 0, 0, v ? -1 : 1, x + (i + u) * w, y + (j + v) * h); a.drawImage(cv, 0, 0, w, h);
      }
    };
    const frame = now => {
      const p = clamp((now - t0) / dur), soft = .09, h = ease(p) * (1 + soft), d = dots.data;
      for (let k = 0; k < field.length; k++) d[k * 4 + 3] = 255 * ease(clamp((h - field[k]) / soft));
      mask.putImageData(dots, 0, 0);
      top.globalCompositeOperation = 'copy'; top.imageSmoothingQuality = 'high'; top.drawImage(mask.canvas, 0, 0, S, Y);
      top.globalCompositeOperation = 'source-in'; top.drawImage(to, 0, 0, S, Y);
      c.drawImage(from.canvas, 0, 0); c.drawImage(top.canvas, 0, 0); light();
      raf = p < 1 ? requestAnimationFrame(frame) : 0;
    };
    const set = img => { cancelAnimationFrame(raf); raf = 0; to = img; c.drawImage(img, 0, 0, S, Y); light(); };
    const grow = (img, ms) => {
      if (calm || !ms) return set(img);
      if (!from) { from = board(S, Y); top = board(S, Y); }
      cancelAnimationFrame(raf); from.drawImage(cv, 0, 0); field = nextField(); to = img; t0 = performance.now(); dur = ms; raf = requestAnimationFrame(frame);
    };
    const sharpen = img => { if (raf) to = img; else set(img); };   // the small picture is replaced by the large one
    addEventListener('resize', light);
    if (pic.complete && pic.naturalWidth) set(pic); else pic.addEventListener('load', () => { if (!to) set(pic); }, { once: true });
    return { grow, sharpen };
  }

  /* ---- first screen: the landscape changes by itself */
  (function () {
    const sec = $('.one'), small = narrow.matches, DIR = small ? 'media/partners/hero/phone/' : 'media/partners/hero/', run = $('.slide', sec),
      st = Stage($('.stage', sec), null, small ? 1440 : Math.min(2560, Math.max(1280, Math.round(innerWidth * devicePixelRatio))), small ? 1 : .8), name = $('.place b'), turn = $('.turn'), hold = $('.hold'), T = 5000;
    const worlds = [['flowers-biome-03', 'Pink blossom'], ['winter-biome-01', 'Deep winter'], ['tropical-biome-02', 'Palm river'], ['autumn-biome-03', 'Autumn colors']], N = worlds.length;
    let at = 0, timer = 0, on = !calm, held = false, seen = true, token = 0;   // held: the visitor pressed pause, then the band stands still too
    const bars = worlds.map((w, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bar'; b.innerHTML = '<i></i>'; b.setAttribute('aria-label', w[1]); b.setAttribute('aria-pressed', !i);
      b.addEventListener('click', () => { stop(); show(i, 1300); }); turn.append(b); return b; });
    const show = (i, ms) => {
      const k = ++token;
      return load(DIR + worlds[i][0] + '.jpg').then(img => {
        if (k !== token) return; at = i; st.grow(img, ms); sec.classList.toggle('bright', i === 1);
        if (name.textContent !== worlds[i][1]) { name.textContent = worlds[i][1]; name.classList.remove('new'); void name.offsetWidth; name.classList.add('new'); }
        bars.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); quiet(DIR + worlds[(i + 1) % N][0] + '.jpg');
      }).catch(() => {});
    };
    const plan = () => { clearTimeout(timer); const go = on && seen && !document.hidden; turn.classList.toggle('run', go); turn.classList.toggle('held', held); run.classList.toggle('go', !held && !calm && seen && !document.hidden); if (go) timer = setTimeout(() => show((at + 1) % N, 1800).then(plan), T); };
    const stop = () => { on = false; hold.setAttribute('aria-label', held ? 'Keep changing' : 'Stop changing'); plan(); };
    hold.addEventListener('click', () => { if (!held) { held = true; stop(); } else { on = true; held = false; hold.setAttribute('aria-label', 'Stop changing'); show((at + 1) % N, 1300).then(plan); } });
    /* the band: repeated until it is wide enough to run without a gap */
    const track = $('.track', run), own = [...track.children];
    const fillBand = () => {
      while (track.children.length > own.length) track.lastChild.remove();
      const w = track.scrollWidth, half = Math.max(1, Math.ceil(run.clientWidth / w));
      if (!calm) for (let n = 1; n < half * 2; n++) own.forEach(li => { const x = li.cloneNode(true); x.setAttribute('aria-hidden', 'true'); $('a', x).tabIndex = -1; track.append(x); });
      track.style.setProperty('--t', w * half / 42 + 's'); track.style.animationDelay = -Math.max(0, w * half - 150) / 42 + 's';   // starts just before the first name
    };
    fillBand(); addEventListener('load', fillBand);
    run.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) run.scrollLeft = e.target.parentElement.offsetLeft - track.offsetLeft - 30; });
    run.addEventListener('focusout', () => { if (!calm) run.scrollLeft = 0; });
    let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; fillBand(); } });
    turn.style.setProperty('--t', T + 'ms'); document.addEventListener('visibilitychange', plan);
    new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; plan(); }, { threshold: .25 }).observe(sec);
    load(DIR + worlds[0][0] + '.jpg').then(() => quiet(DIR + worlds[1][0] + '.jpg')).catch(() => {});
  })();

  /* ---- a partner's section: choose the landscape */
  const choosers = {};
  $$('.pick[data-set]').forEach(sec => {
    const set = SETS[sec.dataset.set], all = set.items, N = all.length, pic = $('.pic', sec), st = Stage(pic, $('.amb', sec), narrow.matches ? 720 : 1024), strip = $('.strip input', sec), title = $('.under b', sec), bar = $('.kinds', sec); bar.classList.toggle('wide', set.groups.some(g => g.name.length > 9));
    let at = -1, token = 0;
    set.groups.forEach((g, n) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', false);
      b.innerHTML = '<span style="background-image:url(media/partners/kinds-' + set.key + '.jpg);background-position-x:' + -36 * n + 'px"></span>' + g.name + (g.count > 1 ? '<i>' + g.count + '</i>' : '');
      b.addEventListener('click', () => pick(g.best, 1200)); bar.append(b); });
    const mark = i => { const w = all[i]; [...bar.children].forEach((b, n) => b.setAttribute('aria-pressed', n === w.kind)); strip.value = i; strip.setAttribute('aria-valuetext', w.name); title.textContent = w.name; };
    const pick = (i, ms) => {
      i = (i + N) % N; if (i === at) return; at = i; const w = all[i], k = ++token; mark(i);
      if (cache[w.big] && cache[w.big].img) return st.grow(cache[w.big].img, ms);
      let shown = false;
      load(w.small).then(img => { if (k === token && !shown) { shown = true; st.grow(img, ms); } }).catch(() => {});
      setTimeout(() => { if (k === token) load(w.big).then(img => { if (k !== token) return; if (shown) st.sharpen(img); else { shown = true; st.grow(img, ms); } }).catch(() => {}); }, ms ? 0 : 160);
    };
    $$('.steps button', sec).forEach(b => b.addEventListener('click', () => { pick(at + +b.dataset.d, 1200); quiet(all[(at + +b.dataset.d + N) % N].big); }));

    /* the strip: slide through all of them */
    let last = 0, warm = false;
    const warmUp = () => { if (warm) return; warm = true; all.map((w, i) => [Math.abs(i - at), w]).sort((a, b) => a[0] - b[0]).forEach(n => quiet(n[1].small)); };
    ['pointerenter', 'pointerdown', 'focus'].forEach(e => strip.addEventListener(e, warmUp));
    strip.addEventListener('input', () => { const now = performance.now(), fast = now - last < 170; last = now; pick(+strip.value, fast ? 0 : 620); });

    /* the picture: click for the next one, or swipe */
    let x0 = null, i0 = 0, moved = false;
    pic.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; i0 = at; moved = false; });
    addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 24) { moved = true; pick(i0 - (e.pointerType === 'touch' ? Math.sign(d) : Math.round(d / 60)), e.pointerType === 'touch' ? 900 : 500); } });
    ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { x0 = null; }));
    pic.addEventListener('click', e => { if (!moved || !e.detail) pick(at + 1, 1200); moved = false; });

    /* starts with another landscape; the first one spreads when the picture comes into view */
    mark(set.start);
    const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); if (at < 0) pick(set.start, 2000); } }, { threshold: .4 }); io.observe(pic);
    choosers[set.key] = () => all[at < 0 ? set.start : at];
  });

  /* ---- the viewer with every biome */
  const sheet = (function () {
    const d = $('.sheet'), stage = $('.large', d), layers = $$('.large img', d), title = $('b', stage), grid = $('.thumbs', d), pills = $('.pills', d);
    let set = SETS.botaniq, kind = -1, list = [], at = 0, from = null, front = 0, token = 0;
    const fit = () => {   // the largest small pictures that still fit without scrolling
      const n = list.length, gap = 8, w = grid.clientWidth - 10, h = grid.clientHeight - 10; let c = 1, s = 0;
      if (narrow.matches) { c = innerWidth > 600 ? 5 : n > 18 ? 4 : 3; s = (w - gap * (c - 1)) / c; }
      else for (let k = 1; k < 14; k++) { const rows = Math.ceil(n / k), z = Math.min((w - gap * (k - 1)) / k, (h - gap * (rows - 1)) / rows, 300); if (z > s + 1) { s = z; c = k; } }
      if (s < 60) { c = Math.max(1, Math.floor((w + gap) / 84)); s = (w - gap * (c - 1)) / c; }   // too small to see: larger ones that scroll
      grid.style.gridTemplateColumns = 'repeat(' + c + ',' + Math.floor(s) + 'px)'; grid.style.gridAutoRows = Math.floor(s) + 'px'; grid.classList.toggle('named', s > 150); grid.dataset.cols = c;
    };
    const mark = focus => $$('button', grid).forEach((b, i) => {
      const on = i === at; b.tabIndex = on ? 0 : -1; if (!on) return b.removeAttribute('aria-current');
      b.setAttribute('aria-current', 'true'); if (focus) b.focus({ preventScroll: true });
      const t = b.offsetTop - grid.offsetTop; if (t < grid.scrollTop || t + b.offsetHeight > grid.scrollTop + grid.clientHeight) grid.scrollTop = t - grid.clientHeight / 2 + b.offsetHeight / 2;
    });
    const show = (i, focus) => {
      at = (i + list.length) % list.length; const b = list[at], k = ++token; title.textContent = b.name; mark(focus);
      let best = -1; const put = (src, rank) => () => { if (k !== token || rank < best) return; best = rank; const next = layers[front ^= 1]; next.src = src; next.alt = b.name;
        const swap = () => { if (k === token && rank === best) layers.forEach(l => l.classList.toggle('on', l === next)); }; next.decode().then(swap, swap); if (rank) quiet(list[(at + 1) % list.length].big); };
      if (!(cache[b.big] && cache[b.big].img)) load(b.small).then(put(b.small, 0)).catch(() => {});   // the small picture until the large one is here
      load(b.big).then(put(b.big, 1)).catch(() => {});
    };
    const fill = id => {
      list = set.items.filter(b => kind < 0 || b.kind === kind); grid.scrollTop = 0;
      grid.innerHTML = list.map(b => '<button type="button" aria-label="' + b.name + '"><img src="' + b.small + '" alt="" loading="lazy"><span>' + b.name + '</span></button>').join('');
      $$('.tabs button', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.set === set.key));
      pills.innerHTML = [{ name: 'All', count: set.items.length }, ...set.groups].map((g, n) => '<button type="button" data-k="' + (n - 1) + '" aria-pressed="' + (n - 1 === kind) + '">' + g.name + '<i>' + g.count + '</i></button>').join('');
      const on = $('[aria-pressed=true]', pills); if (on && narrow.matches) pills.scrollLeft = on.offsetLeft - 60;
      fit(); show(Math.max(0, list.findIndex(b => b.id === id)));
    };
    const close = () => { d.close(); document.documentElement.style.overflow = ''; document.body.style.paddingRight = ''; if (from) from.focus({ preventScroll: true }); };
    const leave = () => { if (!d.open) return; if (history.state && history.state.sheet) history.back(); else close(); };   // the browser's back button closes it too
    addEventListener('popstate', () => { if (d.open) close(); });
    d.addEventListener('cancel', e => { e.preventDefault(); leave(); });
    $('.x', d).addEventListener('click', leave);
    grid.addEventListener('error', e => { e.target.style.visibility = 'hidden'; }, true);
    $$('.tabs button', d).forEach(b => b.addEventListener('click', () => { if (b.dataset.set === set.key) return; set = SETS[b.dataset.set]; kind = -1; fill(choosers[set.key]().id); }));
    pills.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const now = list[at]; kind = +b.dataset.k; const g = set.groups[kind]; fill(g && now.kind !== kind ? set.items[g.best].id : now.id); const n = $('[aria-pressed=true]', pills); if (n) n.focus({ preventScroll: true }); });
    grid.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show($$('button', grid).indexOf(b)); });
    $$('.steps button', d).forEach(b => b.addEventListener('click', () => show(at + +b.dataset.d)));
    d.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const inGrid = grid.contains(document.activeElement), c = +grid.dataset.cols, m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: inGrid ? -c : 0, ArrowDown: inGrid ? c : 0 }[e.key];
      if (!m) return; e.preventDefault(); const to = at + m; if (Math.abs(m) > 1 && (to < 0 || to >= list.length)) return; show(to, inGrid);
    });
    let sx = null; stage.addEventListener('pointerdown', e => { sx = e.target.closest('button') ? null : e.clientX; });
    stage.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) show(at + (e.clientX < sx ? 1 : -1)); sx = null; });
    addEventListener('resize', () => { if (d.open) fit(); });
    return key => {
      from = document.activeElement; set = SETS[key]; kind = -1;
      const bar = innerWidth - document.documentElement.clientWidth; document.documentElement.style.overflow = 'hidden'; if (bar) document.body.style.paddingRight = bar + 'px';
      d.showModal(); history.pushState({ sheet: 1 }, ''); fill(choosers[key]().id); const n = $('[aria-current]', grid); if (n) n.focus({ preventScroll: true });
    };
  })();
  $$('[data-all]').forEach(b => b.addEventListener('click', () => sheet(b.dataset.all)));

  /* ---- become a partner: the wall moves while it is on screen */
  (function () {
    const sec = $('#become'), hold = $('.hold', sec);
    new IntersectionObserver(e => sec.classList.toggle('go', e[e.length - 1].isIntersecting)).observe(sec);
    hold.addEventListener('click', () => hold.setAttribute('aria-label', sec.classList.toggle('held') ? 'Let the pictures move' : 'Stop the moving pictures'));
  })();
})();
