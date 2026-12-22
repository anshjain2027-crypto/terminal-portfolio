/* Navigation, routing and the optional command line. Routes look like #screen or #screen/item. */
(function (AJ) {
  'use strict';
  var U = AJ.ui, C = AJ.content, S = AJ.screens, $ = function (s) { return document.querySelector(s); };
  var NAV = [['home', 'Overview'], ['experience', 'Experience'], ['work', 'Selected Work'], ['research', 'Investment Journal'], ['cases', 'The Casebook'], ['models', 'Financial Models'], ['ic', 'IC Memo'], ['deals', 'Deal Simulator'], ['contact', 'Contact']];
  /* Old links from the first version of the site keep working. */
  var OLD = { port: 'home', career: 'experience', memo: 'ic', deal: 'deals', dcf: 'models/dcf', lbo: 'models/lbo', vc: 'models/vc', news: 'home' };

  function cmd(c, route, label, item) { return { cmd: c, route: route, label: label, item: item }; }
  AJ.commands = [
    cmd('PORT', 'home', 'Overview'), cmd('EXP', 'experience', 'Experience'), cmd('WORK', 'work', 'Selected Work'), cmd('RESEARCH', 'research', 'Investment Journal'), cmd('CASES', 'cases', 'The Casebook'),
    cmd('MODELS', 'models', 'Financial Models')
  ].concat(AJ.modelList.map(function (m) { return cmd(m.cmd, 'models/' + m.id, 'Model: ' + m.title); }), [
    cmd('IC', 'ic', 'Investment Committee Memo'), cmd('DEALS', 'deals', 'Deal Simulator'), cmd('RESUME', 'resume', 'Résumé'), cmd('CONTACT', 'contact', 'Contact'), cmd('HELP', 'help', 'Available commands')
  ], C.work.map(function (w) { return cmd(w.name.toUpperCase(), 'work/' + w.id, 'Selected Work', 1); }), C.research.map(function (r) { return cmd(r.company.toUpperCase(), 'research/' + r.id, 'Investment Journal', 1); }), C.casebook.map(function (r) { return cmd(r.title.toUpperCase(), 'cases/' + r.id, 'The Casebook', 1); }));
  var ALIAS = { HOME: 'home', OVERVIEW: 'home', CAREER: 'experience', EXPERIENCE: 'experience', MEMO: 'ic', DEAL: 'deals', JOURNAL: 'research', CASEBOOK: 'cases', CV: 'resume', 'RÉSUMÉ': 'resume', '?': 'help' };

  /* ---------- router ---------- */
  var screen = $('#screen'), nav = $('#nav'), pos = {}, key = 0, first = true;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  nav.innerHTML = U.map(NAV, function (n) { return '<a href="#' + n[0] + '">' + n[1] + '</a>'; });
  function closeMenu() { nav.classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); }
  function render() {
    var hash = decodeURIComponent(location.hash.slice(1)) || 'home';
    if (Object.prototype.hasOwnProperty.call(OLD, hash)) { history.replaceState(history.state, '', '#' + OLD[hash]); hash = OLD[hash]; }
    var p = hash.split('/'), has = Object.prototype.hasOwnProperty.call(S, p[0]), view = has ? S[p[0]](p[1]) : null;
    if (!view) { p = ['']; view = { title: 'Not found', html: U.head('Page not found', null, 'That link does not match anything on this site.') + '<a class="btn primary" href="#home">Go to overview</a>' }; }
    screen.innerHTML = view.html;
    document.title = (view.title ? view.title + ' | ' : '') + 'Ansh Jain | AJ Terminal';
    nav.querySelectorAll('a').forEach(function (a) { if (a.getAttribute('href') === '#' + p[0]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    closeMenu();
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
  $('#menu').addEventListener('click', function () { var o = nav.classList.toggle('open'); this.setAttribute('aria-expanded', String(o)); });
  $('#skip').addEventListener('click', function (e) { e.preventDefault(); $('#main-content').focus(); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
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
  input.addEventListener('blur', function () { setTimeout(closeAC, 150); });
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
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || $('#viewer').open) return;
    e.preventDefault(); input.focus();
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
  var k = C.profile.contact;
  $('#footlinks').innerHTML = '<a href="mailto:' + U.esc(k.email) + '">' + U.esc(k.email) + '</a><a href="' + U.esc(k.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a><a href="#resume">Résumé</a>';

  /* India time, to the minute. */
  function tick() { $('#clock').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()) + ' IST'; }
  tick(); setInterval(tick, 15000);

  /* Short start-up screen, once per visit. */
  var seen = true; try { seen = sessionStorage.getItem('aj-boot'); sessionStorage.setItem('aj-boot', '1'); } catch (e) { /* storage blocked: skip it */ }
  if (!seen && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var boot = $('#boot'); boot.innerHTML = '<p>AJ TERMINAL</p><p>Valuation · Financial Analysis · Investment Research</p><p>Ready</p>'; boot.hidden = false;
    var end = function () { boot.hidden = true; document.removeEventListener('keydown', end, true); };
    boot.addEventListener('click', end); document.addEventListener('keydown', end, true); setTimeout(end, 950);
  }
  render();
})(self.AJ);
