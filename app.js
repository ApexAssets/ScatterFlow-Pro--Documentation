// Clips play only while they are on screen, and open full size when clicked.
(function () {
  var clips = document.querySelectorAll('.clip video');

  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.play().catch(function () {});
      } else {
        entry.target.pause();
      }
    });
  }, { threshold: 0.35 });
  clips.forEach(function (video) { watcher.observe(video); });

  var box = document.createElement('div');
  box.className = 'lightbox';
  var big = document.createElement('video');
  big.loop = true;
  big.muted = true;
  big.playsInline = true;
  big.controls = true;
  box.appendChild(big);
  document.body.appendChild(box);

  function close() {
    box.classList.remove('open');
    big.pause();
  }

  document.querySelectorAll('.clip').forEach(function (clip) {
    clip.addEventListener('click', function () {
      var video = clip.querySelector('video');
      big.src = video.currentSrc || video.src;
      big.currentTime = 0;
      box.classList.add('open');
      big.play().catch(function () {});
    });
  });
  box.addEventListener('click', function (event) {
    if (event.target === box) { close(); }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { close(); }
  });

  // The tab bar marks the section that is being read.
  var bar = document.querySelector('.jump');
  var tabs = [];
  document.querySelectorAll('.jump a[href^="#"]').forEach(function (link) {
    var part = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (part) { tabs.push({ link: link, part: part }); }
  });
  if (tabs.length) {
    // Links to a setting stop below the tab bar, also when a page has so many tabs that the bar has two rows.
    var measure = function () {
      document.documentElement.style.setProperty('--jump-h', bar.offsetHeight + 'px');
    };
    measure();
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        measure();
        var goal = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (goal) { goal.scrollIntoView({ behavior: 'instant' }); }
      });
    }
    var current = null;
    var mark = function () {
      var line = bar.getBoundingClientRect().bottom + 80;
      var now = tabs[0];
      tabs.forEach(function (tab) {
        if (tab.part.getBoundingClientRect().top <= line) { now = tab; }
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) { now = tabs[tabs.length - 1]; }
      if (now === current) { return; }
      if (current) { current.link.removeAttribute('aria-current'); }
      current = now;
      now.link.setAttribute('aria-current', 'true');
      var row = now.link.parentElement;                 // narrow screens: the row of tabs scrolls sideways
      row.scrollLeft = now.link.offsetLeft - row.offsetLeft - 16;
    };
    window.addEventListener('scroll', mark, { passive: true });
    window.addEventListener('resize', mark);
    window.addEventListener('hashchange', mark);
    mark();
  }

  // Narrow screens: the menu button slides the page list in and out.
  var menu = document.querySelector('.menu-btn');
  if (menu) {
    menu.addEventListener('click', function (event) {
      event.stopPropagation();
      document.body.classList.toggle('nav-open');
    });
    document.addEventListener('click', function (event) {
      if (!event.target.closest('.sidebar')) { document.body.classList.remove('nav-open'); }
    });
  }
})();
