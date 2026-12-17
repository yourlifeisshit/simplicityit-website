/* SimplicityIT site behaviour. Everything works without it: content stays visible and links still go where they say. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* Header: solid background once scrolled */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 16); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobile menu */
  var toggle = document.querySelector('.nav-toggle');
  var setNav = function (open) {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
  };
  if (toggle) {
    toggle.addEventListener('click', function () { setNav(toggle.getAttribute('aria-expanded') !== 'true'); });
    $$('.nav a').forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
  }

  /* Reveal on scroll and the years counter */
  var count = function (el) {
    var target = Number(el.getAttribute('data-count'));
    if (reduce) { el.textContent = target; return; }
    var start = performance.now();
    var tick = function (now) {
      var t = Math.min((now - start) / 1200, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target.hasAttribute('data-count')) count(e.target); else e.target.classList.add('is-visible');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
      el.style.setProperty('--delay', (sibs.indexOf(el) % 4) * 90 + 'ms');
      io.observe(el);
    });
    $$('[data-count]').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Service hub: each node shows its panel */
  $$('[data-hub]').forEach(function (box) {
    var btns = $$('[data-answer]', box), panels = $$('[data-result]', box);
    var show = function (key) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-answer') === key)); });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-result') !== key; });
    };
    btns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-answer')); }); });
    if (btns.length) show(btns[0].getAttribute('data-answer'));
  });

  /* How it works: steps re-light the console */
  $$('[data-story]').forEach(function (story) {
    var stage = story.querySelector('[data-stage]');
    var steps = $$('[data-step]', story);
    if (!stage || !('IntersectionObserver' in window)) return;
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        steps.forEach(function (s) { s.classList.toggle('is-active', s === e.target); });
        stage.setAttribute('data-scene', e.target.getAttribute('data-step'));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { sio.observe(s); });
    if (steps[0]) steps[0].classList.add('is-active');
  });

  /* Copy the email address */
  $$('[data-copy]').forEach(function (btn) {
    var label = btn.querySelector('[data-copy-label]');
    btn.addEventListener('click', function () {
      var done = function () {
        if (label) label.textContent = 'Copied';
        setTimeout(function () { if (label) label.textContent = 'Copy address'; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(btn.getAttribute('data-copy')).then(done, function () {});
    });
  });
})();
