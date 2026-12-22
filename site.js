/* ScatterFlow website: nav, hero slideshow, scroll reveals, lazy video, gallery filters and lightbox. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav: solid after scrolling, mobile menu */
  const nav = document.querySelector('.nav');
  if (nav) {
    const set = () => nav.classList.toggle('solid', window.scrollY > 40);
    set(); window.addEventListener('scroll', set, { passive: true });
    const menu = nav.querySelector('.menu');
    if (menu) menu.addEventListener('click', () => nav.classList.toggle('open'));
    nav.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
  }

  /* hero slideshow */
  const slides = [...document.querySelectorAll('.slides figure')];
  const dots = [...document.querySelectorAll('.dots i')];
  const cap = document.querySelector('.caption b');
  if (slides.length) {
    let i = 0;
    const show = n => {
      slides.forEach((s, k) => s.classList.toggle('on', k === n));
      dots.forEach((d, k) => { d.classList.remove('on'); if (k === n) { void d.offsetWidth; d.classList.add('on'); } });
      if (cap) cap.textContent = slides[n].dataset.name || '';
      const next = slides[(n + 1) % slides.length].querySelector('img');
      if (next && next.loading === 'lazy') next.loading = 'eager';
    };
    show(0);
    if (!reduce && slides.length > 1) setInterval(() => { i = (i + 1) % slides.length; show(i); }, 7000);
  }

  /* reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  /* videos: load and play only while on screen */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (v.closest('.screens') && !v.classList.contains('on')) return;   // weather videos load when picked
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      if (!reduce) v.play().catch(() => {});
    } else if (!v.paused) v.pause();
  }), { threshold: 0.25 });
  document.querySelectorAll('video[data-src]:not([data-click])').forEach(v => vio.observe(v));

  /* click-to-play videos (large files) */
  document.querySelectorAll('.window .play').forEach(btn => btn.addEventListener('click', () => {
    const v = btn.parentElement.querySelector('video');
    if (!v.src) v.src = v.dataset.src;
    v.controls = true; v.play().catch(() => {}); btn.remove();
  }));

  /* gallery filters */
  document.querySelectorAll('.filters').forEach(bar => {
    const grid = document.getElementById(bar.dataset.for);
    bar.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      const cat = b.dataset.cat;
      grid.querySelectorAll('figure').forEach(f => f.classList.toggle('hide', cat !== '*' && f.dataset.cat !== cat));
    });
  });

  /* lightbox */
  const lb = document.querySelector('.lb');
  if (lb) {
    const img = lb.querySelector('img'), cap2 = lb.querySelector('figcaption');
    let list = [], at = 0;
    const open = (figs, n) => {
      list = figs; at = n;
      const f = list[at];
      img.src = f.querySelector('img').src; img.alt = f.dataset.name;
      cap2.innerHTML = f.dataset.name + '<small>' + f.dataset.partner + ' &middot; ' + f.dataset.cat + '</small>';
      lb.classList.add('on');
    };
    document.querySelectorAll('.gallery').forEach(g => g.addEventListener('click', e => {
      const f = e.target.closest('figure'); if (!f) return;
      const figs = [...g.querySelectorAll('figure:not(.hide)')];
      open(figs, figs.indexOf(f));
    }));
    const step = d => { if (list.length) open(list, (at + d + list.length) % list.length); };
    lb.querySelector('.x').addEventListener('click', () => lb.classList.remove('on'));
    lb.querySelector('.prev').addEventListener('click', e => { e.stopPropagation(); step(-1); });
    lb.querySelector('.next').addEventListener('click', e => { e.stopPropagation(); step(1); });
    lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('on'); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') lb.classList.remove('on');
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }
})();

/* weather switcher: one video per weather, cross-faded */
document.querySelectorAll('.switcher').forEach(sw => {
  const vids = [...sw.querySelectorAll('.screens video')];
  sw.querySelectorAll('.switch button').forEach(b => b.addEventListener('click', () => {
    sw.querySelectorAll('.switch button').forEach(x => x.classList.toggle('on', x === b));
    vids.forEach(v => {
      const on = v.dataset.w === b.dataset.w;
      v.classList.toggle('on', on);
      if (on) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
    });
  }));
});

/* trailer player */
(function () {
  const tv = document.querySelector('.tv');
  if (!tv) return;
  const v = tv.querySelector('video');
  const close = () => { tv.classList.remove('on'); v.pause(); };
  document.querySelectorAll('.play-trailer').forEach(b => b.addEventListener('click', () => {
    if (!v.src) v.src = v.dataset.src;
    tv.classList.add('on'); v.currentTime = 0; v.play().catch(() => {});
  }));
  tv.querySelector('.x').addEventListener('click', close);
  tv.addEventListener('click', e => { if (e.target === tv) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && tv.classList.contains('on')) close(); });
})();
