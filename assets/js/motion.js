/* THE DEZ ARCHIVE — motion engine. Vanilla JS, no dependencies.
   Loaded after main.js. If anything here throws, the page falls back to the
   static layout (see .motion-fail in motion.css). */
(function () {
  'use strict';

  var root = document.documentElement, C = root.classList;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var tier = function () { return C.contains('m2') ? 2 : C.contains('m1') ? 1 : 0; };

  /* ---- one place for every timing and scene choice ---- */
  var CFG = {
    introScanAt: 900, introBootAt: 1050, introDoneAt: 1750,
    stagger: { sys: 0, statement: 520, intro: 760, daybar: 900, boot: 1000, cue: 1150, rail: 250 },
    vt: { cover: 520, reveal: 620, fade: [140, 200] },
    scene: { entrance: 'void', about: 'wipe', interests: 'void', projects: 'wipe', lab: 'glitch', log: 'void', contact: 'void' },
    revealCleanupMs: 2400
  };

  /* ---- tier 0: reduced motion / no motion class. Nothing animates. ---- */
  function nativeGo(id, push) {
    var el = document.getElementById(id); if (!el) { return; }
    el.scrollIntoView({ behavior: 'auto', block: 'start' });
    focusEl(el);
    if (push) { try { history.pushState(null, '', '#' + id); } catch (e) {} }
  }
  function focusEl(el) {
    if (!el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '-1'); }
    try { el.focus({ preventScroll: true }); } catch (e) {}
  }
  if (!C.contains('js-motion')) {
    window.DezMotion = { travel: function (id) { nativeGo(id, true); }, tag: function () {}, tier: 0 };
    window.__dezMotion = 1;
    document.dispatchEvent(new Event('dez:boot'));
    return;
  }

  var vh = window.innerHeight;
  var booted = false, introDone = false, busy = false;
  var timers = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }

  /* ---- typography: split text into masked words / characters ---- */
  function split(el, kind) {
    if (!el || el.getAttribute('data-split')) { return; }
    var txt = el.textContent, n = 0;
    el.setAttribute('data-split', kind);
    el.textContent = '';
    var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = txt; el.appendChild(sr);
    function unit(cls, str, k, v) {
      var o = document.createElement('span'); o.className = cls; o.setAttribute('aria-hidden', 'true');
      var i = document.createElement('i'); i.textContent = str; i.style.setProperty(v, k); o.appendChild(i); return o;
    }
    if (kind === 'ch') {
      txt.split('').forEach(function (c) { el.appendChild(unit('ch', c, n++, '--c')); });
    } else {
      txt.split(' ').forEach(function (w, k) {
        if (k) { el.appendChild(document.createTextNode(' ')); }
        var o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true');
        var i = document.createElement('span'); i.className = 'wi'; i.textContent = w; i.style.setProperty('--w', k);
        o.appendChild(i); el.appendChild(o);
      });
    }
  }

  /* ---- hero reveal + intro ---- */
  function setDelays() {
    var d = CFG.stagger;
    [['.sys', d.sys], ['.intro', d.intro], ['.daybar', d.daybar], ['.boot', d.boot], ['.scroll-cue', d.cue]].forEach(function (p) {
      var el = $(p[0]); if (el) { el.style.setProperty('--d', p[1]); }
    });
    $$('.rail-nav li').forEach(function (li, i) { li.style.setProperty('--d', d.rail + i * 60); });
    var rf = $('.rail-foot'); if (rf) { rf.style.setProperty('--d', d.rail + 500); }
  }
  function countUp() {
    var el = $('#dayPct'); if (!el) { return; }
    var target = parseFloat(el.textContent); if (isNaN(target)) { return; }
    window.__dezCount = 1;
    var t0 = performance.now();
    (function f(now) {
      var k = clamp((now - t0) / 900, 0, 1);
      el.textContent = (target * (1 - Math.pow(1 - k, 3))).toFixed(1) + '%';
      if (k < 1) { requestAnimationFrame(f); } else { window.__dezCount = 0; }
    })(t0);
  }
  function boot() {
    if (booted) { return; } booted = true;
    C.add('boot-go');
    if (tier() === 2) { countUp(); }
    document.dispatchEvent(new Event('dez:boot'));
    setTimeout(function () { C.remove('pre'); }, 2400);
  }
  function finishIntro(skipped) {
    if (introDone) { return; } introDone = true;
    timers.forEach(clearTimeout);
    document.removeEventListener('keydown', onSkipKey);
    var v = $('#void'); if (v) { v.removeEventListener('click', onSkip); }
    try { localStorage.setItem('dez.intro', String(Date.now())); } catch (e) {}
    if (skipped) { C.add('iv-skip'); boot(); setTimeout(function () { C.add('iv-done'); C.remove('pre'); }, 230); }
    else { C.add('iv-done'); boot(); }
  }
  function onSkip() { finishIntro(true); }
  function onSkipKey(e) { if (['Tab', 'Shift', 'Control', 'Alt', 'Meta'].indexOf(e.key) < 0) { finishIntro(true); } }

  function startIntro() {
    if (C.contains('intro-full')) {
      var v = $('#void'), sk = $('#voidSkip');
      if (v) { v.addEventListener('click', onSkip); }
      if (sk) { sk.addEventListener('click', function (e) { e.stopPropagation(); onSkip(); }); }
      document.addEventListener('keydown', onSkipKey);
      later(function () { C.add('iv-2'); }, CFG.introScanAt);
      later(boot, CFG.introBootAt);
      later(function () { finishIntro(false); }, CFG.introDoneAt);
    } else {
      boot();
    }
  }

  /* ---- scroll reveals: attributes are added here and removed once settled ---- */
  var MAP = [['.records > div', 'up'], ['.ledger li', 'up'], ['.lede', 'up'], ['.sub', 'up'], ['.logtools', 'up'],
    ['.world-copy > *', 'up'], ['.world .art', 'mask'], ['.project', 'up'], ['.pv', 'mask'], ['.lab li', 'up'],
    ['.entry', 'up'], ['.yr', 'up'], ['.clinks li', 'up'], ['.msg', 'up']];
  var io = null;
  function settle(el) {
    setTimeout(function () { el.removeAttribute('data-r'); el.classList.remove('r-in'); el.style.removeProperty('--ri'); }, CFG.revealCleanupMs);
  }
  function register(el, kind) {
    if (el.hasAttribute('data-r')) { return; }
    var p = el.parentNode, idx = p ? Array.prototype.indexOf.call(p.children, el) : 0;
    el.style.setProperty('--ri', Math.min(idx, 6));
    el.setAttribute('data-r', kind);
    /* a clip-path:inset(100%) element has no visible area, so the observer would never fire for it:
       masked elements are triggered by their parent instead */
    var trig = kind === 'mask' && p ? p : el;
    (trig.__rl = trig.__rl || []).push(el);
    io.observe(trig);
  }
  function tag(scope) {
    if (!io) { return; }
    MAP.forEach(function (m) { $$(m[0], scope || document).forEach(function (el) { register(el, m[1]); }); });
  }

  /* ---- scroll-driven layers: one rAF-throttled passive handler ---- */
  var heroCopy, bgDepth, secs = [], worldEls = [], feed, ticking = false, dirty = false;
  function clearInline() {
    if (!dirty) { return; } dirty = false;
    if (heroCopy) { heroCopy.style.transform = ''; heroCopy.style.opacity = ''; }
    secs.forEach(function (s) { s.style.transform = ''; s.style.opacity = ''; });
    worldEls.forEach(function (w) { if (w.a) { w.a.style.transform = ''; } if (w.c) { w.c.style.transform = ''; } });
    if (bgDepth) { bgDepth.style.transform = ''; }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  function frame() {
    ticking = false;
    if (tier() !== 2) { clearInline(); return; }
    dirty = true;
    var y = window.pageYOffset;
    if (bgDepth) { bgDepth.style.transform = 'translate3d(0,' + (-(y * 0.12) % 288).toFixed(1) + 'px,0)'; }
    var p = clamp(y / vh, 0, 1);
    if (heroCopy) {
      if (p > 0) {
        heroCopy.style.transform = 'translate3d(0,' + (p * 60).toFixed(1) + 'px,0) scale(' + (1 - p * 0.04).toFixed(3) + ')';
        heroCopy.style.opacity = Math.max(0, 1 - p * 1.15).toFixed(3);
      } else { heroCopy.style.transform = ''; heroCopy.style.opacity = ''; }
    }
    var rs = secs.map(function (s) { return s.getBoundingClientRect(); });
    var wr = worldEls.map(function (w) { return w.el.getBoundingClientRect(); });
    var fr = feed ? feed.getBoundingClientRect() : null;
    secs.forEach(function (s, i) { /* the previous scene fades and drifts away as it leaves */
      var q = rs[i].bottom < vh * 0.35 && rs[i].bottom > -vh ? clamp(1 - rs[i].bottom / (vh * 0.35), 0, 1) : 0;
      s.style.opacity = q ? (1 - q * 0.55).toFixed(3) : '';
      s.style.transform = q ? 'translate3d(0,' + (-q * 22).toFixed(1) + 'px,0)' : '';
    });
    worldEls.forEach(function (w, i) { /* art and copy drift at different depths */
      var r = wr[i]; if (r.bottom < -100 || r.top > vh + 100) { return; }
      var c = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
      if (w.a) { w.a.style.transform = 'translate3d(0,' + (c * -18).toFixed(1) + 'px,0)'; }
      if (w.c) { w.c.style.transform = 'translate3d(0,' + (c * 8).toFixed(1) + 'px,0)'; }
    });
    if (fr && fr.height) { feed.style.setProperty('--fp', clamp((vh * 0.85 - fr.top) / fr.height, 0, 1).toFixed(3)); }
  }

  /* ---- scene transitions for in-page navigation ---- */
  var vt, fillEl, edgeEl, barsEl, anims = [];
  function push(id) { try { if (location.hash !== '#' + id) { history.pushState(null, '', '#' + id); } } catch (e) {} }
  function jump(el) { root.style.scrollBehavior = 'auto'; el.scrollIntoView({ behavior: 'auto', block: 'start' }); root.style.scrollBehavior = ''; }
  function play(el, frames, ms, ease) {
    var a = el.animate(frames, { duration: ms, easing: ease, fill: 'forwards' }); anims.push(a); return a.finished;
  }
  function arrive(el) {
    focusEl(el);
    var head = $('.sec-head', el) || $('.wordmark', el);
    if (head) { head.classList.remove('memg'); void head.offsetWidth; head.classList.add('memg'); setTimeout(function () { head.classList.remove('memg'); }, 380); }
    el.classList.add('arrive'); setTimeout(function () { el.classList.remove('arrive'); }, 900);
  }
  function travel(id, ox, oy) {
    var el = document.getElementById(id); if (!el || busy) { return; }
    var t = tier(), dist = Math.abs(el.getBoundingClientRect().top);
    if (!t || !vt || !vt.animate || dist < vh * 0.6) {
      el.scrollIntoView({ behavior: t ? 'smooth' : 'auto', block: 'start' }); focusEl(el); push(id); return;
    }
    busy = true; vt.classList.add('on'); push(id);
    var vw = window.innerWidth, kind = t === 1 ? 'fade' : (CFG.scene[id] || 'void');
    var safety = setTimeout(cleanup, 2800);
    function cleanup() {
      clearTimeout(safety);
      anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = [];
      vt.classList.remove('on');
      [fillEl, edgeEl].forEach(function (n) { n.style.clipPath = ''; n.style.opacity = ''; });
      barsEl.style.opacity = ''; barsEl.textContent = ''; busy = false;
    }
    function done() { arrive(el); cleanup(); }
    var P = CFG.vt, io2 = 'cubic-bezier(.7,0,.3,1)', seq;
    if (kind === 'void') {
      var R = Math.hypot(Math.max(ox, vw - ox), Math.max(oy, vh - oy)) + 4, at = ' at ' + ox + 'px ' + oy + 'px', mid = ' at 50% 50%';
      seq = Promise.all([
        play(fillEl, [{ clipPath: 'circle(0px' + at + ')' }, { clipPath: 'circle(' + R + 'px' + at + ')' }], P.cover, io2),
        play(edgeEl, [{ clipPath: 'circle(3px' + at + ')' }, { clipPath: 'circle(' + (R + 3) + 'px' + at + ')' }], P.cover, io2)
      ]).then(function () {
        jump(el);
        return Promise.all([
          play(fillEl, [{ clipPath: 'circle(' + R + 'px' + mid + ')' }, { clipPath: 'circle(0px' + mid + ')' }], P.reveal, io2),
          play(edgeEl, [{ clipPath: 'circle(' + (R + 3) + 'px' + mid + ')', opacity: 1 }, { clipPath: 'circle(3px' + mid + ')', opacity: 1, offset: 0.85 }, { clipPath: 'circle(3px' + mid + ')', opacity: 0 }], P.reveal, io2)
        ]);
      });
    } else if (kind === 'wipe') {
      var cov = function (S) { return 'polygon(0% 0%,' + S + '% 0%,' + (S - 30) + '% 100%,0% 100%)'; };
      var covE = function (S) { return 'polygon(' + S + '% 0%,' + (S + 0.8) + '% 0%,' + (S - 29.2) + '% 100%,' + (S - 30) + '% 100%)'; };
      var rev = function (S) { return 'polygon(' + S + '% 0%,130% 0%,100% 100%,' + (S - 30) + '% 100%)'; };
      var revE = function (S) { return 'polygon(' + (S - 0.8) + '% 0%,' + S + '% 0%,' + (S - 30) + '% 100%,' + (S - 30.8) + '% 100%)'; };
      seq = Promise.all([
        play(fillEl, [{ clipPath: cov(0) }, { clipPath: cov(130) }], P.cover, io2),
        play(edgeEl, [{ clipPath: covE(0) }, { clipPath: covE(130) }], P.cover, io2)
      ]).then(function () {
        jump(el);
        return Promise.all([
          play(fillEl, [{ clipPath: rev(0) }, { clipPath: rev(130) }], P.reveal, io2),
          play(edgeEl, [{ clipPath: revE(0) }, { clipPath: revE(130) }], P.reveal, io2)
        ]);
      });
    } else if (kind === 'glitch') {
      var k, bar;
      for (k = 0; k < 6; k++) {
        bar = document.createElement('s');
        bar.style.top = (Math.random() * 94).toFixed(1) + '%'; bar.style.height = (2 + Math.random() * 6).toFixed(1) + '%';
        barsEl.appendChild(bar);
      }
      barsEl.style.opacity = '1'; fillEl.style.clipPath = 'none'; fillEl.style.opacity = '0';
      play(barsEl, [{ transform: 'translate3d(-16px,0,0)' }, { transform: 'translate3d(12px,0,0)' }, { transform: 'translate3d(-6px,0,0)' }], 200, 'steps(3)');
      seq = play(fillEl, [{ opacity: 0 }, { opacity: 1 }], 180, 'linear').then(function () {
        jump(el);
        play(barsEl, [{ opacity: 1 }, { opacity: 0 }], 160, 'linear');
        return play(fillEl, [{ opacity: 1 }, { opacity: 0 }], 260, 'linear');
      });
    } else {
      fillEl.style.clipPath = 'none'; fillEl.style.opacity = '0';
      seq = play(fillEl, [{ opacity: 0 }, { opacity: 1 }], P.fade[0], 'linear').then(function () {
        jump(el); return play(fillEl, [{ opacity: 1 }, { opacity: 0 }], P.fade[1], 'linear');
      });
    }
    seq.then(done).catch(cleanup);
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip')) { return; }
    var id = a.getAttribute('href').slice(1);
    if (!id || !document.getElementById(id)) { return; }
    e.preventDefault();
    var r = a.getBoundingClientRect(), mouse = e.detail > 0 && e.clientX > 0;
    travel(id, mouse ? e.clientX : r.left + r.width / 2, mouse ? e.clientY : r.top + r.height / 2);
  });

  /* ---- micro-interactions: mouse only, desktop tier only ---- */
  var MAG = '.btn,.tbtn,.menu-btn', TILT = '.project:not(.slot)';
  function fine(e) { return tier() === 2 && e.pointerType === 'mouse'; }
  document.addEventListener('pointerover', function (e) {
    if (!fine(e)) { return; }
    var b = e.target.closest && e.target.closest('.btn');
    if (b && !b.contains(e.relatedTarget)) {
      var r = b.getBoundingClientRect(), d = { l: e.clientX - r.left, r: r.right - e.clientX, t: e.clientY - r.top, b: r.bottom - e.clientY };
      b.setAttribute('data-from', Object.keys(d).sort(function (x, y) { return d[x] - d[y]; })[0]);
    }
  }, { passive: true });
  document.addEventListener('pointermove', function (e) {
    if (!fine(e) || !e.target.closest) { return; }
    var m = e.target.closest(MAG), c = e.target.closest(TILT), r;
    if (m) {
      r = m.getBoundingClientRect();
      m.style.setProperty('--mx', clamp((e.clientX - r.left - r.width / 2) * 0.22, -8, 8).toFixed(1) + 'px');
      m.style.setProperty('--my', clamp((e.clientY - r.top - r.height / 2) * 0.22, -6, 6).toFixed(1) + 'px');
    }
    if (c) {
      r = c.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      c.style.setProperty('--ry', (nx * 6).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-ny * 6).toFixed(2) + 'deg');
      c.style.setProperty('--sx', ((nx + 0.5) * 100).toFixed(1) + '%'); c.style.setProperty('--sy', ((ny + 0.5) * 100).toFixed(1) + '%');
    }
  }, { passive: true });
  document.addEventListener('pointerout', function (e) {
    var t = e.target.closest && e.target.closest(MAG + ',' + TILT);
    if (t && !t.contains(e.relatedTarget)) { ['--mx', '--my', '--rx', '--ry', '--sx', '--sy'].forEach(function (k) { t.style.removeProperty(k); }); }
  }, { passive: true });

  /* ---- tiers can change at runtime (resize, rotate, OS motion setting) ---- */
  var mqW = window.matchMedia('(max-width: 819px)'), mqC = window.matchMedia('(pointer: coarse)'), mqR = window.matchMedia('(prefers-reduced-motion: reduce)');
  function retier() {
    vh = window.innerHeight;
    if (mqR.matches) {
      ['js-motion', 'm1', 'm2', 'pre', 'intro-full', 'intro-quick'].forEach(function (c) { C.remove(c); });
      C.add('m0'); clearInline(); return;
    }
    var small = mqC.matches || mqW.matches;
    C.toggle('m1', small); C.toggle('m2', !small);
    onScroll();
  }
  [mqW, mqC, mqR].forEach(function (m) { if (m.addEventListener) { m.addEventListener('change', retier); } else if (m.addListener) { m.addListener(retier); } });
  window.addEventListener('resize', function () { vh = window.innerHeight; onScroll(); }, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- init: every step is isolated; a failure drops to the static page ---- */
  try {
    split($('#hero-title'), 'ch');
    split($('#heroStatement'), 'w');
    $$('.sec h2').forEach(function (h2) { split(h2, 'w'); });
    setDelays();

    var bg = $('.bg');
    if (bg) { bgDepth = document.createElement('div'); bgDepth.className = 'bg-depth'; bg.appendChild(bgDepth); }
    heroCopy = $('.hero-copy'); feed = $('#feed'); secs = $$('main .sec');
    worldEls = $$('.world').map(function (w) { return { el: w, a: $('.art svg', w), c: $('.world-copy', w) }; });

    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) { return; }
          (e.target.__rl || [e.target]).forEach(function (x) { x.classList.add('r-in'); settle(x); });
          e.target.__rl = null; io.unobserve(e.target);
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
      tag(document);
    }

    vt = $('#vt');
    if (vt) { fillEl = $('.vt-fill', vt); edgeEl = $('.vt-edge', vt); barsEl = $('.vt-bars', vt); if (!(fillEl && edgeEl && barsEl)) { vt = null; } }

    window.DezMotion = { travel: travel, tag: tag, tier: tier };
    startIntro();
    frame();
    window.__dezMotion = 1;
  } catch (err) {
    C.add('motion-fail');
    window.DezMotion = { travel: function (id) { nativeGo(id, true); }, tag: function () {}, tier: function () { return 0; } };
    window.__dezMotion = 1;
    document.dispatchEvent(new Event('dez:boot'));
    if (window.console && console.warn) { console.warn('[dez motion] fell back to static page:', err); }
  }
})();
