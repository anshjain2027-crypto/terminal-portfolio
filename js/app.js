/* Navigation, routing and the optional command line. Routes look like #screen or #screen/item. */
(function (AJ) {
  'use strict';
  var U = AJ.ui, C = AJ.content, S = AJ.screens, $ = function (s) { return document.querySelector(s); };
  /* F5, F11 and F12 are left to the browser: refresh, full screen and developer tools. */
  var NAV = [['F1', 'home', 'OVERVIEW'], ['F2', 'work', 'WORK'], ['F3', 'experience', 'EXPERIENCE'], ['F4', 'research', 'RESEARCH'], ['F6', 'deals', 'DEAL ▶'], ['F7', 'cases', 'CASES'], ['F8', 'resume', 'RÉSUMÉ'], ['F9', 'contact', 'CONTACT'], ['?', 'help', 'HELP']];
  AJ.keyFor = function (route) { return (NAV.filter(function (n) { return n[1] === route; })[0] || ['–'])[0]; };
  /* Links from earlier versions of the site keep working. */
  var OLD = { port: 'home', career: 'experience', news: 'home', memo: 'deals', ic: 'deals', deal: 'deals', models: 'deals', dcf: 'deals', lbo: 'deals', vc: 'deals' };

  function cmd(c, route, label, item) { return { cmd: c, route: route, label: label, item: item }; }
  AJ.commands = [
    cmd('PORT', 'home', 'Overview'), cmd('EXP', 'experience', 'Experience'), cmd('WORK', 'work', 'Selected Work'), cmd('RESEARCH', 'research', 'Investment Journal'), cmd('CASES', 'cases', 'The Casebook'),
    cmd('DEALS', 'deals', 'Deal Game'), cmd('RESUME', 'resume', 'Résumé'), cmd('CONTACT', 'contact', 'Contact'), cmd('HELP', 'help', 'Available commands')
  ].concat(C.research.map(function (r) { return cmd(r.company.toUpperCase(), 'research/' + r.id, 'Investment Journal', 1); }), C.casebook.map(function (r) { return cmd(r.title.toUpperCase(), 'cases/' + r.id, 'The Casebook', 1); }));
  var ALIAS = { HOME: 'home', OVERVIEW: 'home', CAREER: 'experience', EXPERIENCE: 'experience', GAME: 'deals', DEAL: 'deals', JOURNAL: 'research', CASEBOOK: 'cases', CV: 'resume', 'RÉSUMÉ': 'resume', '?': 'help' };

  /* ---------- router ---------- */
  var screen = $('#screen'), nav = $('#nav'), pos = {}, key = 0, first = true;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  nav.innerHTML = U.map(NAV, function (n) { return '<a href="#' + n[1] + '"' + (n[1] === 'deals' ? ' class="play"' : '') + '><i>' + n[0] + '</i>' + n[2] + '</a>'; }) + '<span class="hint">Start typing anywhere · F1 = home</span>';
  $('#des').innerHTML = AJ.profile();
  function render() {
    var hash = decodeURIComponent(location.hash.slice(1)) || 'home';
    var p = hash.split('/');
    if (Object.prototype.hasOwnProperty.call(OLD, p[0])) { p = [OLD[p[0]]]; history.replaceState(history.state, '', '#' + p[0]); }
    var has = Object.prototype.hasOwnProperty.call(S, p[0]), view = has ? S[p[0]](p[1]) : null;
    if (!view) { p = ['']; view = { title: 'Not found', html: U.head('Page not found', null, 'That link does not match anything on this site.') + '<a class="btn primary" href="#home">Go to overview</a>' }; }
    screen.innerHTML = view.html;
    document.title = (view.title ? view.title + ' | ' : '') + 'Ansh Jain | AJ Terminal';
    nav.querySelectorAll('a').forEach(function (a) { if (a.getAttribute('href') === '#' + p[0]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.classList.toggle('at-home', p[0] === 'home');
    var cur = nav.querySelector('[aria-current]'), h = screen.querySelector('.pagehead h1'), n = AJ.keyFor(p[0]);
    if (cur) nav.scrollLeft = cur.offsetLeft - nav.offsetLeft - 40;
    if (h && n[0] === 'F') h.dataset.n = n;
    screen.onpointerdown = screen.onclick = null;
    if (view.after) view.after(screen);
    /* Tag each history entry so Back returns to the previous scroll position and new pages start at the top. */
    var st = history.state;
    if (st && st.k) { key = st.k; scrollTo(0, pos[key] || 0); }
    else { key = Date.now() + Math.random(); history.replaceState({ k: key }, ''); if (!first) { scrollTo(0, 0); $('#main-content').focus({ preventScroll: true }); } }
    if (!first) { screen.classList.remove('in'); void screen.offsetWidth; screen.classList.add('in'); }
    first = false;
  }
  addEventListener('scroll', function () { pos[key] = scrollY; }, { passive: true });
  addEventListener('hashchange', render);
  $('#skip').addEventListener('click', function (e) { e.preventDefault(); $('#main-content').focus(); });
  function go(route) { location.hash = route; }

  /* ---------- command line ---------- */
  var input = $('#cmd'), ac = $('#ac'), hits = [], sel = -1;
  function closeAC() { ac.hidden = true; hits = []; sel = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
  function mark() { [].forEach.call(ac.children, function (n, i) { n.classList.toggle('sel', i === sel); n.setAttribute('aria-selected', String(i === sel)); if (i === sel) { input.setAttribute('aria-activedescendant', n.id); n.scrollIntoView({ block: 'nearest' }); } }); }
  function match(q) {
    var start = AJ.commands.filter(function (c) { return c.cmd.indexOf(q) === 0; }), other = AJ.commands.filter(function (c) { return start.indexOf(c) < 0 && (c.cmd.indexOf(q) > -1 || c.label.toUpperCase().indexOf(q) > -1); });
    return start.concat(other).slice(0, 8);
  }
  input.addEventListener('input', function () {
    var q = input.value.trim().toUpperCase(); if (!q) return closeAC();
    hits = match(q); if (!hits.length) return closeAC();
    sel = 0; ac.innerHTML = U.map(hits, function (c, i) { return '<div role="option" id="ac-' + i + '" data-i="' + i + '"><b>' + U.esc(c.cmd) + '</b><span>' + U.esc(c.label) + '</span></div>'; });
    ac.hidden = false; input.setAttribute('aria-expanded', 'true'); mark();
  });
  input.addEventListener('keydown', function (e) {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && hits.length) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; mark(); }
    else if (e.key === 'Escape') { input.value = ''; closeAC(); input.blur(); }
  });
  input.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement !== input) closeAC(); }, 150); });
  ac.addEventListener('pointerdown', function (e) { var n = e.target.closest('[data-i]'); if (n) { e.preventDefault(); open(hits[+n.dataset.i].route); } });
  function open(route) { input.value = ''; closeAC(); input.blur(); if (location.hash === '#' + route) scrollTo(0, 0); else go(route); }
  $('#cmdform').addEventListener('submit', function (e) {
    e.preventDefault(); var q = input.value.trim().toUpperCase(); if (!q) return input.focus();
    var exact = AJ.commands.filter(function (c) { return c.cmd === q; })[0];
    if (sel > 0 && hits[sel]) return open(hits[sel].route);
    if (exact) return open(exact.route);
    if (Object.prototype.hasOwnProperty.call(ALIAS, q)) return open(ALIAS[q]);
    if (hits[sel]) return open(hits[sel].route);
    input.value = ''; closeAC(); U.toast('Unknown command: ' + q + '. Type HELP for the list.');
  });
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey && /^F\d/.test(e.key) || $('#viewer').open) return;
    var fk = NAV.filter(function (n) { return n[0] === e.key && e.key !== '?'; })[0];
    if (fk) { e.preventDefault(); return open(fk[1]); }
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range') return;
    if (e.key === '?') { e.preventDefault(); return open('help'); }
    if (e.key === '/') { e.preventDefault(); input.focus(); }
    else if (/^[a-z]$/i.test(e.key)) input.focus({ preventScroll: true });   /* the letter lands in the command line */
  });

  /* ---------- small actions ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (b) {
      var fail = function () { U.toast('Could not copy. Select the text instead.'); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(function () { U.toast('Copied ' + b.dataset.copy); }, fail); else fail();
    }
    if (e.target.closest('[data-print]')) print();
  });
  var tape = U.map(C.profile.ticker, function (t) { return '<span>AJ ' + U.esc(t[0]) + ' <b>' + U.esc(t[1]) + '</b></span>'; });
  $('#tape').innerHTML = tape + tape + tape + tape;

  /* India time. */
  function tick() { $('#clock').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date()).replace(',', '').toUpperCase() + ' IST'; }
  tick(); setInterval(tick, 1000);

  /* Short start-up screen, once per visit. */
  var seen = true; try { seen = sessionStorage.getItem('aj-boot'); sessionStorage.setItem('aj-boot', '1'); } catch (e) { /* storage blocked: skip it */ }
  if (!seen && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var boot = $('#boot'); boot.innerHTML = U.map(['AJ TERMINAL', 'LOADING VALUATION HISTORY ........ <b>100+ OK</b>', 'LOADING FUND COVERAGE ............ <b>10+ OK</b>', 'LOADING AUDIT REVIEWS ............ <b>60+ OK</b>', 'CONNECTING · GURUGRAM ............ <b>OK</b>'], function (l, i) { return '<p style="--i:' + i + '">' + l + '</p>'; }); boot.hidden = false;
    var end = function () { boot.hidden = true; document.removeEventListener('keydown', end, true); };
    boot.addEventListener('click', end); document.addEventListener('keydown', end, true); setTimeout(end, 1200);
  }
  render();
})(self.AJ);
