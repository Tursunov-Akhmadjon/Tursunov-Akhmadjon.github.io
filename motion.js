/* Motion layer (trial): see the note at the top of motion.css.
   Deleting this file's <script> line and motion.css's <link> line removes all of it. */
(function () {
  'use strict';
  if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var root = document.documentElement;

  /* ---- Header: shadow and reading progress ---- */
  var top = document.querySelector('.top');
  var bar = null;
  if (top) { bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); top.appendChild(bar); }
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, max = root.scrollHeight - window.innerHeight;
    if (top) top.classList.toggle('scrolled', y > 8);
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (!('IntersectionObserver' in window)) return;

  /* ---- Reveal on scroll ---- */
  var groups = [
    '.sec-head', '.sk-layout', '.section > h2', '.entry > *', '.earlier',
    '.paper-entry > *', '.timeline > li', '.next', '.plain > li', '.also', '.foot h2', '.foot-grid > div > *'
  ];
  var items = [];
  groups.forEach(function (sel) {
    $$(sel).forEach(function (el) {
      if (items.indexOf(el) > -1 || el.closest('.hero') || el.closest('.page-head')) return;
      items.push(el);
    });
  });
  // Elements already on screen at load are left alone, so nothing visible jumps.
  var vh = window.innerHeight;
  items = items.filter(function (el) { return el.getBoundingClientRect().top > vh * 0.92; });
  items.forEach(function (el) {
    el.classList.add('reveal');
    // siblings that enter together come in one after another
    var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return items.indexOf(c) > -1; }) : [];
    var i = sibs.indexOf(el);
    el.style.setProperty('--rd', (Math.min(Math.max(i, 0), 6) * 0.07) + 's');
  });

  // Pipelines: every step gets a delay from its x position, so they appear left to right.
  $$('.flow').forEach(function (f) {
    if (!f.classList.contains('reveal')) return;
    var svg = f.querySelector('svg'); if (!svg) return;
    var w = (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) || 720;
    Array.prototype.forEach.call(svg.children, function (c) {
      var x = 0; try { x = c.getBBox().x; } catch (e) {}
      c.style.setProperty('--fd', (0.2 + 0.9 * x / w).toFixed(2) + 's');
    });
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); countUp(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  items.forEach(function (el) { io.observe(el); });

  /* ---- Results table: improved numbers count up once ---- */
  function countUp(el) {
    var cells = el.matches && el.matches('.results') ? $$('td:last-child', el) : $$('.results td:last-child', el);
    cells.forEach(function (td) {
      if (td.dataset.counted) return; td.dataset.counted = '1';
      var m = td.textContent.match(/\d+(\.\d+)?/); if (!m) return;
      var end = parseFloat(m[0]), dec = (m[1] || '').length - (m[1] ? 1 : 0), before = td.textContent.slice(0, m.index), after = td.textContent.slice(m.index + m[0].length);
      var t0 = null, dur = 1100;
      function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        td.textContent = before + (end * e).toFixed(dec) + after;
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* ---- Nav: underline the section you are reading ---- */
  var links = $$('.nav a[href^="#"]');
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function spy() {
    var best = -1, line = window.innerHeight * 0.35;
    targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= line) best = i; });
    links.forEach(function (a, i) { a.classList.toggle('active', i === best); });
  }
  if (links.length) { window.addEventListener('scroll', function () { requestAnimationFrame(spy); }, { passive: true }); spy(); }

  /* ---- Theme switch fades instead of snapping ---- */
  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    root.classList.add('theme-fade');
    setTimeout(function () { root.classList.remove('theme-fade'); }, 450);
  }, true);
})();
