/* ==========================================================================
   Sarveshwaran — editorial portfolio behaviour
   Vanilla JS, no dependencies. Everything degrades to readable static content.
   ========================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.documentElement;

  /* ------------------------------------------------------- mobile menu */
  var sheet = document.getElementById('sheet');
  var openBtn = document.getElementById('menuOpen');
  var closeBtn = document.getElementById('menuClose');

  function isOpen() {
    return sheet && sheet.getAttribute('data-open') === 'true';
  }

  function openMenu() {
    if (!sheet || isOpen()) return;
    sheet.setAttribute('data-open', 'true');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    root.classList.add('is-locked');
    var first = sheet.querySelector('a');
    if (first) first.focus({ preventScroll: true });
  }

  function closeMenu(focusBack) {
    if (!sheet || !isOpen()) return;
    sheet.setAttribute('data-open', 'false');
    if (openBtn) {
      openBtn.setAttribute('aria-expanded', 'false');
      if (focusBack) openBtn.focus({ preventScroll: true });
    }
    root.classList.remove('is-locked');
  }

  if (openBtn) openBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', function () { closeMenu(true); });

  if (sheet) {
    sheet.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { closeMenu(false); });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu(true);
      return;
    }

    if (e.key !== 'Tab') return;

    var items = sheet.querySelectorAll('a[href], button');
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1060 && isOpen()) closeMenu(false);
  });

  /* --------------------------------------------------- reveal on scroll */
  var revealables = document.querySelectorAll('[data-reveal], .rule-draw');

  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ------------------------------------------------ active nav on scroll */
  var sectionIds = ['about', 'expertise', 'work', 'stories', 'internship', 'contact'];
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));

  function markActive(id) {
    navLinks.forEach(function (link) {
      var match = link.getAttribute('href') === '#' + id;
      if (match) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window && navLinks.length) {
    var seen = {};

    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        seen[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0;
      });

      var bestId = null;
      var bestRatio = 0;
      sectionIds.forEach(function (id) {
        if ((seen[id] || 0) > bestRatio) {
          bestRatio = seen[id];
          bestId = id;
        }
      });

      if (bestId) markActive(bestId);
      else if (window.scrollY < 240) markActive('');
    }, {
      rootMargin: '-45% 0px -45% 0px',
      threshold: [0, 0.25, 0.6, 1]
    });

    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });
  }

  /* ----------------------------------------------------- data story tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.story-nav [role="tab"]'));

  function selectChapter(index) {
    tabs.forEach(function (tab, i) {
      var active = i === index;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');

      var panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (!panel) return;
      if (active) panel.setAttribute('data-active', 'true');
      else panel.removeAttribute('data-active');
    });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () { selectChapter(index); });

    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % tabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      selectChapter(next);
      tabs[next].focus();
    });
  });

  /* re-trigger the chart animations when a chapter becomes visible */
  function replay(el) {
    var bars = el.querySelectorAll('.bar');
    bars.forEach(function (bar) { bar.style.transform = ''; });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (!panel) return;
      panel.querySelectorAll('.bar').forEach(function (bar) {
        bar.style.transform = 'scaleY(0)';
        requestAnimationFrame(function () { bar.style.transform = ''; });
      });
    });
  });

  /* ---------------------------------------------------------- year stamp */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* --------------------------------------------- subtle nav compression */
  var nav = document.querySelector('.nav');
  var lastY = -1;

  function onScroll() {
    var y = window.scrollY;
    if (Math.abs(y - lastY) < 6) return;
    lastY = y;
    if (nav) nav.style.borderBottomColor = y > 12 ? 'rgba(23,23,23,.28)' : 'rgba(23,23,23,.18)';
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();
