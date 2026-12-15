/* THE DEZ ARCHIVE — behaviour. Content lives in data.js. */
(function () {
  'use strict';

  var D = window.ARCHIVE;
  if (!D) { return; }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- tiny helpers ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') { el.className = attrs[k]; }
        else if (k === 'text') { el.textContent = attrs[k]; }
        else { el.setAttribute(k, attrs[k]); }
      });
    }
    (kids || []).forEach(function (c) { if (c) { el.appendChild(c); } });
    return el;
  }
  function safeHref(u) { return /^(https?:|mailto:)/i.test(String(u || '')) ? u : null; }
  function svgFrom(str) {
    var t = document.createElement('template');
    t.innerHTML = str.trim();
    return t.content.firstChild;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- hero copy + rail meta ---------- */
  $('#heroStatement').textContent = D.profile.tagline;
  $('#heroIntro').textContent = D.profile.intro;
  $('#railMeta').innerHTML = '';
  [D.profile.timezoneLabel, D.profile.coordinates].forEach(function (t) {
    if (t) { $('#railMeta').appendChild(h('span', { text: t })); $('#railMeta').appendChild(document.createElement('br')); }
  });
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- ABOUT ---------- */
  var rec = $('#records');
  D.records.forEach(function (r) {
    rec.appendChild(h('div', null, [h('dt', { text: r.key }), h('dd', { text: r.value })]));
  });
  var ho = $('#handsOn');
  D.handsOn.forEach(function (x) {
    ho.appendChild(h('li', null, [h('h4', { text: x.title }), h('p', { text: x.text })]));
  });

  /* ---------- INTERESTS: original line art, one personality each ---------- */
  function hex(cx, cy, r) {
    var p = [];
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 180 * (60 * i - 30);
      p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return p.join(' ');
  }
  var ART = {
    technology: function () {
      return '<svg viewBox="0 0 240 160" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1">' +
        '<path class="draw" d="M8 38 H66 V82 H118 V28 H188 V62 H232"/>' +
        '<path class="draw" d="M8 108 H48 V134 H108 V104 H168 V142 H232"/>' +
        '<path class="draw" d="M66 82 V112 M118 82 V104 M188 62 V104 H168"/>' +
        '<rect x="84" y="46" width="22" height="22"/><rect x="146" y="80" width="26" height="14"/></g>' +
        '<g fill="currentColor"><circle cx="66" cy="38" r="2.6"/><circle cx="118" cy="28" r="2.6"/><circle cx="188" cy="62" r="2.6"/>' +
        '<circle cx="48" cy="134" r="2.6"/><circle cx="168" cy="104" r="2.6"/></g></svg>';
    },
    gaming: function () {
      var rows = ['100000010001', '010010000100', '001100110010', '000110001000', '110001100110', '001000010001', '010110000100', '100001001000'];
      var out = '<svg viewBox="0 0 240 160" aria-hidden="true" focusable="false"><g fill="currentColor" fill-opacity=".5">';
      rows.forEach(function (r, y) {
        r.split('').forEach(function (c, x) {
          if (c === '1') { out += '<rect class="fillbox" x="' + (x * 20 + 3) + '" y="' + (y * 20 + 1) + '" width="14" height="14"/>'; }
        });
      });
      return out + '</g><g fill="none" stroke="currentColor" stroke-width="1" opacity=".35"><rect x="1" y="1" width="238" height="158"/></g></svg>';
    },
    fishing: function () {
      var waves = '';
      [44, 64, 84, 104, 124, 144].forEach(function (y, i) {
        waves += '<path class="draw" opacity="' + (1 - i * 0.12).toFixed(2) + '" d="M0 ' + y + ' Q30 ' + (y - 8) + ' 60 ' + y + ' T120 ' + y + ' T180 ' + y + ' T240 ' + y + '"/>';
      });
      return '<svg viewBox="0 0 240 160" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1">' + waves +
        '<path d="M150 0 V92"/><path d="M150 92 q0 10 -8 10 q-7 0 -7 -6"/></g><ellipse cx="150" cy="106" rx="9" ry="3.6" fill="currentColor" transform="rotate(-20 150 106)"/></svg>';
    },
    basketball: function () {
      return '<svg viewBox="0 0 240 160" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1">' +
        '<rect class="draw" x="10" y="8" width="220" height="144"/><rect class="draw" x="88" y="8" width="64" height="62"/>' +
        '<path class="draw" d="M98 70 A22 22 0 0 0 142 70"/><path class="draw" d="M40 8 V36 A80 80 0 0 0 200 36 V8"/>' +
        '<path d="M108 18 H132"/></g><circle cx="120" cy="28" r="5" fill="none" stroke="currentColor"/></svg>';
    },
    worldbuilding: function () {
      var cells = '', lit = { '1-1': 1, '2-1': 1, '3-2': 1, '1-3': 1 };
      var r = 22, w = Math.sqrt(3) * r;
      for (var row = 0; row < 4; row++) {
        for (var col = 0; col < 4; col++) {
          var cx = 22 + col * w + (row % 2 ? w / 2 : 0), cy = 22 + row * r * 1.5;
          cells += '<polygon class="' + (lit[col + '-' + row] ? 'fillbox' : '') + '" points="' + hex(cx, cy, r - 1.5) + '"' +
            (lit[col + '-' + row] ? ' fill="currentColor" fill-opacity=".18"' : '') + '/>';
        }
      }
      return '<svg viewBox="0 0 240 160" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1">' + cells +
        '<polygon class="draw" points="204,64 230,86 220,120 188,120 178,86" stroke-width="1.3"/>' +
        '<path d="M204 64 L188 120 M204 64 L220 120 M178 86 L220 120 M230 86 L188 120 M178 86 H230"/></g></svg>';
    }
  };

  var worlds = $('#worlds');
  D.interests.forEach(function (w) {
    var art = h('div', { class: 'art' });
    if (ART[w.id]) { art.appendChild(svgFrom(ART[w.id]())); }
    var copy = h('div', { class: 'world-copy' }, [
      h('h3', { class: 'world-name', text: w.name }),
      h('p', { class: 'world-keys', text: w.keys }),
      h('p', { class: 'world-text', text: w.text })
    ]);
    worlds.appendChild(h('article', { class: 'world', 'data-id': w.id }, [copy, art]));
  });

  /* ---------- PROJECTS ---------- */
  var PV = {
    archive: '<svg viewBox="0 0 320 180" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1"><circle cx="160" cy="90" r="22" opacity=".9"/><circle cx="160" cy="90" r="44" opacity=".6"/><circle cx="160" cy="90" r="66" opacity=".35"/><path d="M160 90 V36" stroke-width="1.5"/><path d="M160 90 L196 108"/></g><circle cx="160" cy="90" r="3" fill="currentColor"/></svg>',
    softui: '<svg viewBox="0 0 320 180" aria-hidden="true" focusable="false"><g fill="rgba(138,255,208,.06)" stroke="currentColor" stroke-width="1"><rect x="40" y="34" width="110" height="52" rx="14"/><rect x="170" y="34" width="110" height="52" rx="14" opacity=".6"/><rect x="40" y="104" width="240" height="40" rx="20"/></g><circle cx="78" cy="124" r="12" fill="currentColor"/><rect x="104" y="121" width="120" height="6" rx="3" fill="currentColor" opacity=".35"/><circle cx="95" cy="60" r="10" fill="none" stroke="currentColor"/></svg>',
    blank: '<svg viewBox="0 0 320 180" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 6"><rect x="60" y="30" width="200" height="120"/><path d="M60 30 L260 150 M260 30 L60 150" opacity=".4"/></g></svg>'
  };
  var plist = $('#projectList');
  D.projects.forEach(function (p) {
    var vis = h('div', { class: 'pv' });
    vis.appendChild(svgFrom(PV[p.visual] || PV.blank));
    var body = h('div', { class: 'pbody' }, [
      h('div', { class: 'pmeta' }, [h('span', { text: p.category }), h('span', { class: 'status', 'data-s': p.status, text: p.status })]),
      h('h3', { text: p.name }),
      h('p', { text: p.summary })
    ]);
    if (p.tech && p.tech.length) {
      var tl = h('ul', { class: 'tech', 'aria-label': 'Technologies' });
      p.tech.forEach(function (t) { tl.appendChild(h('li', { text: t })); });
      body.appendChild(tl);
    }
    var links = (p.links || []).filter(function (l) { return safeHref(l.href); });
    if (links.length) {
      var lw = h('div', { class: 'plinks' });
      links.forEach(function (l) { lw.appendChild(h('a', { href: l.href, target: '_blank', rel: 'noopener noreferrer', text: l.label })); });
      body.appendChild(lw);
    }
    plist.appendChild(h('article', { class: 'project' }, [vis, body]));
  });
  /* an empty slot keeps the grid intentional while the list is short */
  var slotVis = h('div', { class: 'pv' }); slotVis.appendChild(svgFrom(PV.blank));
  plist.appendChild(h('article', { class: 'project slot' }, [slotVis, h('div', { class: 'pbody' }, [
    h('div', { class: 'pmeta' }, [h('span', { text: 'Reserved' })]),
    h('h3', { text: 'Next entry' }),
    h('p', { text: 'Nothing announced yet. When something is real, it goes here.' })
  ])]));

  /* ---------- LAB ---------- */
  var lab = $('#labList');
  if (!D.lab.length) { lab.replaceWith(h('p', { class: 'lab-empty', text: 'No experiments filed yet.' })); }
  D.lab.forEach(function (x) {
    lab.appendChild(h('li', null, [
      h('h3', { text: x.name }),
      h('p', { text: x.note }),
      h('span', { class: 'status', 'data-s': x.status, text: x.status })
    ]));
  });

  /* ---------- CONTACT ---------- */
  $('#contactNote').textContent = D.contact.note;
  $('#contact-h').textContent = D.contact.headline;
  var cl = $('#contactLinks');
  D.contact.links.forEach(function (l) {
    if (!safeHref(l.href)) { return; }
    var ext = /^https?:/i.test(l.href);
    var a = h('a', { href: l.href }, [h('span', { class: 'clabel', text: l.label }), h('span', { class: 'cval', text: l.value })]);
    if (ext) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); }
    cl.appendChild(h('li', null, [a]));
  });

  $('#msg').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target.elements, n = f.n.value.trim(), r = f.r.value.trim(), m = f.m.value.trim();
    if (!m) { return; }
    var body = m + '\n\n- ' + (n || 'anonymous') + (r ? ' (' + r + ')' : '');
    window.location.href = 'mailto:' + D.contact.email + '?subject=' + encodeURIComponent('Message from ' + (n || 'a visitor') + ' via the Dez Archive') + '&body=' + encodeURIComponent(body);
    $('#msgStatus').textContent = 'Opening your mail app. If nothing opens, email ' + D.contact.email + ' directly.';
  });

  /* ---------- LOG ---------- */
  var LOG = (D.log || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  var feed = $('#feed'), q = $('#logQ'), chips = $('#logChips'), cnt = $('#logCount'), tagSel = 'all';
  var tags = ['all'];
  LOG.forEach(function (l) { if (tags.indexOf(l.tag) < 0) { tags.push(l.tag); } });
  tags.forEach(function (t) {
    chips.appendChild(h('button', { class: 'chip', type: 'button', 'data-t': t, 'aria-pressed': t === 'all' ? 'true' : 'false', text: t }));
  });
  function isFresh(d) { var t = new Date(d); return !isNaN(t) && (Date.now() - t) < 1000 * 60 * 60 * 24 * 21; }
  function renderLog() {
    var term = q.value.trim().toLowerCase();
    var rows = LOG.filter(function (l) {
      return (tagSel === 'all' || l.tag === tagSel) && (!term || (l.title + ' ' + l.text + ' ' + l.tag).toLowerCase().indexOf(term) > -1);
    });
    cnt.textContent = rows.length + ' of ' + LOG.length + ' entries';
    feed.textContent = '';
    if (!rows.length) {
      feed.appendChild(h('li', { class: 'feed-empty', text: LOG.length ? 'No entries match. Clear the search or pick another tag.' : 'The log is empty. The first entry will mark the start.' }));
      return;
    }
    var lastYear = '';
    rows.forEach(function (l, i) {
      var y = String(l.date).slice(0, 4);
      if (y !== lastYear) { feed.appendChild(h('li', { class: 'yr', text: y })); lastYear = y; }
      var meta = h('div', { class: 'emeta' }, [h('time', { datetime: l.date, text: l.date }), h('b', { text: l.tag })]);
      var li = h('li', { class: 'entry' + (isFresh(l.date) ? ' fresh' : ''), style: '--i:' + i }, [meta, h('h3', { text: l.title }), h('p', { text: l.text })]);
      if (safeHref(l.link)) { li.appendChild(h('a', { href: l.link, target: '_blank', rel: 'noopener noreferrer', text: 'open link' })); }
      feed.appendChild(li);
    });
  }
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) { return; }
    tagSel = b.getAttribute('data-t');
    $$('.chip', chips).forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
    renderLog();
  });
  q.addEventListener('input', renderLog);
  renderLog();

  /* ---------- navigation: mobile menu + active index ---------- */
  var menuBtn = $('#menuBtn'), railNav = $('#railNav');
  function setMenu(open) {
    railNav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.firstElementChild.textContent = open ? 'Close' : 'Index';
  }
  menuBtn.addEventListener('click', function () { setMenu(!railNav.classList.contains('open')); });
  $$('a', railNav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  var navLinks = $$('#navList a');
  var secs = $$('main section');
  function setActive(id) {
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('on', on);
      if (on) { a.setAttribute('aria-current', 'location'); } else { a.removeAttribute('aria-current'); }
    });
  }
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { setActive(e.target.id); } });
    }, { rootMargin: '-35% 0px -55% 0px' });
    secs.forEach(function (s) { so.observe(s); });
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('.sec').forEach(function (s) { ro.observe(s); });
  } else {
    secs.forEach(function (s) { s.classList.add('in'); });
    setActive('entrance');
  }
  setActive('entrance');

  /* ---------- time: rail clock + "how much of your day is gone" ---------- */
  var railClock = $('#railClock'), dayFill = $('#dayFill'), dayPct = $('#dayPct');
  var fmt;
  try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: D.profile.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (err) { fmt = null; }
  function tick() {
    var now = new Date();
    railClock.textContent = fmt ? fmt.format(now) : pad2(now.getHours()) + ':' + pad2(now.getMinutes()) + ':' + pad2(now.getSeconds());
    var frac = (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) / 86400;
    dayFill.style.width = (frac * 100).toFixed(2) + '%';
    dayPct.textContent = (frac * 100).toFixed(1) + '%';
  }
  tick(); setInterval(tick, 1000);

  /* ---------- hero: boot lines (never blocks content) + glitch + eyes ---------- */
  var boot = $('#boot');
  var lines = ['mounting archive', 'reading identity', 'opening log'];
  function addLine(t) { var d = document.createElement('div'); d.appendChild(document.createTextNode('> ' + t + ' ')); d.appendChild(h('b', { text: 'ok' })); boot.appendChild(d); }
  if (reduce) { lines.forEach(addLine); }
  else { lines.forEach(function (t, i) { setTimeout(function () { addLine(t); }, 350 + i * 320); }); }

  var wm = $('.wordmark');
  if (!reduce) {
    setTimeout(function () { wm.classList.add('glitch'); }, 500);
    wm.addEventListener('mouseenter', function () { wm.classList.remove('glitch'); void wm.offsetWidth; wm.classList.add('glitch'); });
  }

  var reaper = $('#reaper'), eyes = $('#eyes'), raf = 0, px = 0, py = 0;
  if (!reduce && finePointer) {
    window.addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY;
      if (raf) { return; }
      raf = requestAnimationFrame(function () {
        raf = 0;
        var b = reaper.getBoundingClientRect();
        var clamp = function (v) { return Math.max(-1, Math.min(1, v)); };
        var dx = clamp((px - (b.left + b.width / 2)) / window.innerWidth);
        var dy = clamp((py - (b.top + b.height * .3)) / window.innerHeight);
        eyes.style.transform = 'translate(' + (dx * 9).toFixed(2) + 'px,' + (dy * 6).toFixed(2) + 'px)';
      });
    }, { passive: true });
  }

  /* ---------- terminal (hidden Easter egg) ---------- */
  var tm = $('#tm'), tout = $('#tout'), tin = $('#tin'), tbtn = $('#tbtn'), hist = [], hi = 0, root = document.documentElement;
  var themes = { mint: '#8AFFD0', ice: '#9CC9FF', amber: '#FFD08A' };
  var sections = ['entrance', 'about', 'interests', 'projects', 'lab', 'log', 'contact'];
  function say(t, cls) { var d = document.createElement('div'); if (cls) { d.className = cls; } d.textContent = t; tout.appendChild(d); tout.scrollTop = tout.scrollHeight; }
  function openT() { tm.hidden = false; tbtn.setAttribute('aria-expanded', 'true'); tin.focus(); if (!tout.childNodes.length) { say('dezpeler terminal. type "help" to begin.', 'dim'); } }
  function closeT() { tm.hidden = true; tbtn.setAttribute('aria-expanded', 'false'); tbtn.focus(); }
  var cmds = {
    help: function () { say('commands:\n  whoami       who is this\n  about        the short version\n  interests    my world\n  projects     things I create\n  lab          what I am exploring\n  log          latest entries\n  contact      ways to reach me\n  goto <x>     ' + sections.join(' | ') + '\n  theme <x>    ' + Object.keys(themes).join(' | ') + '\n  time         how much of your day is gone\n  reaper       say hello\n  clear        clear the screen\n  exit         close', 'ok'); },
    whoami: function () { say(D.profile.alias + ' / ' + D.profile.realName + '\n' + D.profile.tagline); },
    about: function () { say(D.profile.intro); },
    interests: function () { D.interests.forEach(function (w) { say('- ' + w.name + ': ' + w.keys); }); },
    projects: function () { D.projects.forEach(function (p) { say('- ' + p.name + ' [' + p.status + ']'); }); },
    lab: function () { D.lab.forEach(function (x) { say('- ' + x.name + ' [' + x.status + ']'); }); },
    log: function () { LOG.slice(0, 3).forEach(function (l) { say(l.date + '  [' + l.tag + ']  ' + l.title); }); },
    contact: function () { D.contact.links.forEach(function (l) { say(l.label.toLowerCase() + ': ' + l.value); }); },
    goto: function (a) {
      var t = (a[0] || '').replace('#', '');
      if (sections.indexOf(t) < 0) { say('usage: goto ' + sections.join(' | '), 'dim'); return; }
      var el = document.getElementById(t);
      if (el) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); say('> ' + t, 'ok'); }
    },
    theme: function (a) {
      var c = themes[a[0]];
      if (!c) { say('usage: theme ' + Object.keys(themes).join(' | '), 'dim'); return; }
      root.style.setProperty('--mint', c);
      root.style.setProperty('--mint-line', c + '61');
      root.style.setProperty('--mint-soft', c + '1F');
      $$('#reaper stop[stop-color="#8AFFD0"], #reaper ellipse.eye').forEach(function (n) { if (n.hasAttribute('stop-color')) { n.setAttribute('stop-color', c); } else { n.setAttribute('fill', c); } });
      say('theme: ' + a[0], 'ok');
    },
    time: function () { say(dayPct.textContent + ' of your day has gone. it does not come back.', 'ok'); },
    reaper: function () {
      say('...', 'dim');
      reaper.classList.add('awake');
      setTimeout(function () { reaper.classList.remove('awake'); }, 2600);
      say('it was always watching. time is the scariest thing.', 'ok');
    },
    clear: function () { tout.textContent = ''; },
    exit: function () { closeT(); },
    sudo: function () { say('permission denied. some doors stay closed.', 'dim'); }
  };
  function run(line) {
    say('$ ' + line, 'cmd');
    var p = line.trim().split(/\s+/), name = p[0].toLowerCase();
    if (!name) { return; }
    if (Object.prototype.hasOwnProperty.call(cmds, name)) { cmds[name](p.slice(1)); }
    else { say('command not found: ' + name + '. try "help".', 'dim'); }
  }
  tin.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var v = tin.value; tin.value = ''; if (v.trim()) { hist.push(v); hi = hist.length; } run(v); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) { hi--; tin.value = hist[hi]; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (hi < hist.length - 1) { hi++; tin.value = hist[hi]; } else { hi = hist.length; tin.value = ''; } }
  });
  tbtn.addEventListener('click', function () { if (tm.hidden) { openT(); } else { closeT(); } });
  $('#tx').addEventListener('click', closeT);
  document.addEventListener('keydown', function (e) {
    var tag = document.activeElement && document.activeElement.tagName;
    if (e.key === '`' && tag !== 'INPUT' && tag !== 'TEXTAREA') { e.preventDefault(); if (tm.hidden) { openT(); } else { closeT(); } }
    if (e.key === 'Escape') {
      if (!tm.hidden) { closeT(); }
      else if (railNav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
    }
  });

  if (window.console && console.log) {
    console.log('%cDEZ/ARCHIVE', 'color:#8AFFD0;font:600 14px monospace', '\nopen the terminal with ` and try: reaper');
  }
})();
