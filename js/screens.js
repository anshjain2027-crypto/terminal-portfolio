/* Content screens. Each takes (id) and returns { html, title, after(root) }, or null when the id does not exist. */
(function (AJ) {
  'use strict';
  var U = AJ.ui, C = AJ.content, esc = U.esc, map = U.map, P = C.profile, S = AJ.screens;
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function row(href, title, meta, d) { return '<a class="rowlink" href="' + href + '"><b>' + esc(title) + '</b><span class="meta">' + esc(meta) + '</span>' + (d ? '<span class="d">' + esc(d) + '</span>' : '') + '</a>'; }
  function more(href, t) { return '<a href="' + href + '">' + t + '</a>'; }

  function mn(cmd, title) { return cmd + ' · ' + title; }
  S.home = function () {
    return { html: '<div class="home"><section class="panel"><div class="ph"><h2>' + mn('SUM', 'Summary') + '</h2><span class="r">Former KPMG India</span></div><div class="pb"><h1>' + esc(P.headline.join(' ')) + '</h1><p class="intro">' + esc(P.intro) + '</p></div></section>' +
      '<div class="grid2">' + U.panel(mn('GP', 'Track record'), AJ.charts.bars(P.record), esc(P.record.title)) + U.panel(mn('TL', 'Career chart'), '<div class="tl"></div>', more('#experience', 'Full timeline')) + '</div>' +
      '<div style="margin-top:4px">' + U.panel(mn('WORK', 'Selected work'), '<div class="logorow">' + map(C.work, function (w) { return tile(w, 1); }) + '</div><p class="cap">' + esc(PRIVATE) + '</p>', 'Hover or tap to reveal · ' + more('#work', 'By sector')) + '</div>' +
      '<div class="grid2">' + U.panel(mn('RESEARCH', 'Investment journal'), map(C.research.slice(0, 3), function (r) { return row('#research/' + r.id, r.title, r.status, r.summary); }), more('#research', 'All research')) +
      U.panel(mn('DEALS', 'Run the deal'), '<p style="margin-bottom:6px">Find a company, buy it, run it and sell it. Can you make 20% a year?</p><p class="dim" style="margin-bottom:12px">SOURCE → SCREEN → INVESTIGATE → BID → STRUCTURE → EXIT</p><a class="btn primary" href="#deals">▶ START THE DEAL</a>', 'F6 to play') +
      U.panel(mn('CASES', 'The casebook'), map(C.casebook.slice(0, 3), function (r) { return row('#cases/' + r.id, r.title, r.year, r.context); }), more('#cases', 'All cases')) +
      U.panel(mn('EXP', 'Experience'), map(P.experience, function (j) { return row('#experience', j.org, j.period, j.unit || j.roles[0].title); }), more('#experience', 'Full record')) + '</div></div>',
      after: function (root) { board(root); AJ.charts.timeline(root.querySelector('.tl'), P.timeline); } };
  };
  /* The profile docked beside every screen. */
  AJ.profile = function () {
    var k = P.contact;
    return '<div class="ph"><h2>DES · Description</h2><span class="r">AJ &lt;EQUITY&gt;</span></div><div class="pb"><div class="photo"><img src="' + P.photo.src + '" alt="' + esc(P.photo.alt) + '" width="900" height="1350"><span aria-hidden="true">HOVER → FULL COLOUR</span></div><p class="nm">' + esc(P.name.toUpperCase()) + '</p>' +
      '<dl class="kv">' + map(P.facts, function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }) + '</dl><div class="actions"><a class="btn primary" href="#resume">Résumé</a><a class="btn" href="mailto:' + esc(k.email) + '">Email</a><a class="btn" href="' + esc(k.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a></div></div>';
  };

  S.experience = function () {
    return { title: 'Experience', html: U.head('Experience', 'Valuation · Deal Advisory · Investing') +
      '<div class="panel"><div class="pb">' + map(P.experience, function (j) {
        return '<article class="job"><p class="when">' + esc(j.period) + '<br>' + esc(j.place) + '</p><div class="what"><h2>' + esc(j.org) + '</h2>' + (j.unit ? '<p class="unit">' + esc(j.unit) + '</p>' : '') +
          '<ul class="roles">' + map(j.roles, function (r) { return '<li><b>' + esc(r.title) + '</b>' + (r.period !== j.period ? '<span>' + esc(r.period) + '</span>' : '') + (r.note ? '<em>' + esc(r.note) + '</em>' : '') + '</li>'; }) + '</ul><p class="nature">' + esc(j.nature) + '</p>' + (j.points.length ? U.list(j.points) : '') +
          (j.areas ? '<h3>Nature of work</h3><div class="areas">' + map(j.areas, function (a) { return '<div><b>' + esc(a[0]) + '</b>' + esc(a[1]) + '</div>'; }) + '</div>' : '') +
          (j.deliverables ? '<h3>Deliverables</h3>' + U.tags(j.deliverables) : '') + (j.note ? '<p class="cap">' + esc(j.note) + '</p>' : '') + '</div></article>';
      }) + '</div></div><div class="grid2">' +
      U.panel('Education', map(P.education, edu)) + U.panel('Leadership', map(P.leadership, edu)) +
      U.panel('Methods and platforms', map(Object.keys(P.toolkit), function (k) { return '<p class="label" style="margin:0 0 8px">' + esc(k) + '</p><div style="margin-bottom:16px">' + U.tags(P.toolkit[k]) + '</div>'; })) +
      U.panel('Certifications and awards', map(P.credentials.concat(P.awards), edu)) + '</div>' };
  };
  function edu(e) { return '<div class="rowlink"><b>' + esc(e.title) + '</b><span class="meta">' + esc(e.period) + '</span><span class="d">' + esc([e.org, e.note].filter(Boolean).join('. ')) + '</span></div>'; }

  /* ---------- selected work: a sector board where hovering, focusing or tapping a tile shows the logo until you move away ---------- */
  var sector = '', PRIVATE = 'Other transactions and deals worked on are confidential, therefore not shared.';
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }
  function tile(w, tag) {
    return '<a class="tile" data-tile="' + w.id + '" href="#work/' + w.id + '"><span class="face"><span class="clue">' + (tag ? '<i>' + esc(w.sector) + '</i>' : '') + esc(w.clue) + '</span>' + U.plate(w, w.name) + '</span><span class="kind">' + esc(w.types.join(' · ') || 'Details to follow') + '</span></a>';
  }
  /* Hover is handled in CSS. Touch has no hover: the first tap reveals, a second opens, and tapping elsewhere hides it again. */
  function board(root) {
    var touch = false, open = null;
    function set(t) { if (open) open.classList.remove('on'); open = t; if (t) t.classList.add('on'); }
    root.onpointerdown = function (e) { touch = e.pointerType !== 'mouse'; if (touch && open && !open.contains(e.target)) set(null); };
    root.onclick = function (e) { var t = e.target.closest('[data-tile]'); if (t && touch && e.detail && t !== open) { e.preventDefault(); set(t); } };
  }
  S.work = function (id) {
    if (id) return workDetail(id);
    var all = uniq(C.work.map(function (w) { return w.sector; }));
    return { title: 'Selected Work', html: U.head('Selected Work', 'Guess the company', 'Read the clue, then hover or tap to see the logo. Open a tile for the assignment.') +
      '<div class="tools"><select id="work-sector" aria-label="Sector"><option value="">All sectors</option>' + map(all, function (s) { return '<option' + (s === sector ? ' selected' : '') + '>' + esc(s) + '</option>'; }) + '</select></div><div class="board" id="work-board"></div>' +
      '<p class="notice" style="margin:4px 0 0">' + esc(PRIVATE) + '</p><p class="cap">Logos are trademarks of their owners and are used here only to identify the organisation. They do not imply endorsement.</p>',
      after: function (root) {
        function draw() {
          root.querySelector('#work-board').innerHTML = map(all.filter(function (s) { return !sector || s === sector; }), function (s) {
            var ws = C.work.filter(function (w) { return w.sector === s; });
            return '<section class="sector' + (ws.length > 1 ? ' two' : '') + '"><h2>' + esc(s) + '</h2><div>' + map(ws, function (w) { return tile(w); }) + '</div></section>';
          });
        }
        root.querySelector('#work-sector').addEventListener('change', function () { sector = this.value; draw(); });
        board(root); draw();
      } };
  };
  function dhead(item, name, title, sub, text) { return '<header class="dhead">' + U.plate(item, name) + '<div><h1>' + esc(title) + '</h1><p class="sub">' + esc(sub) + '</p>' + (text ? '<p class="dim">' + esc(text) + '</p>' : '') + '</div></header>'; }
  function secs(pairs) { return map(pairs, function (s, i) { return '<section class="sec"><h2><i>' + (i + 1) + '</i>' + esc(s[0]) + '</h2>' + U.blocks(s[1]) + '</section>'; }); }
  function filled(sections) { return C.researchSections.filter(function (s) { return (sections[s[0]] || []).length; }).map(function (s) { return [s[1], sections[s[0]]]; }); }

  function workDetail(id) {
    var w = find(C.work, id); if (!w) return null;
    var body = [];
    if (w.description) body.push(['Assignment', [w.description]]);
    if (w.types.length) body.push(['Type of work', [{ list: w.types }]]);
    if (w.scope.length) body.push(['Coverage', [{ list: w.scope }]]);
    if (w.role) body.push(['My contribution', [w.role]]);
    body = body.concat(filled(w.sections));
    return { title: w.name, html: '<a class="back" href="#work">← Selected Work</a>' + dhead(w, w.name, w.name, [w.sector, w.period].filter(Boolean).join(' · ')) +
      '<div class="doc">' + (body.length ? '<div class="panel"><div class="pb">' + secs(body) + '</div></div>' : U.panel('Assignment', '<p class="pending">Details of this assignment will follow. In the meantime, please <a href="#contact">get in touch</a>.</p>')) + (w.docs.length ? U.panel('Documents', U.docs(w.docs)) : '') + '</div>' };
  }

  /* ---------- investment journal ---------- */
  var RLEAD = 'Independent Investment Research. My own work, written for learning and discussion. It is not institutional research, is not issued on behalf of any employer, and is not investment advice.';
  /* A deck is a row of page images: swipe, use the buttons, or press the arrow keys. */
  function deck(r) {
    var d = r.deck, pages = Array.from({ length: d.pages }, function (x, i) { return d.path + (i + 1) + '.webp'; });
    return '<section class="panel deck' + (d.width > d.height ? ' wide-page' : '') + '"><div class="ph"><h2>Deck</h2><span class="r" role="status"></span></div><div class="track" tabindex="0" role="region" aria-label="' + esc(r.title) + ', pages">' +
      map(pages, function (src, i) { return '<div><img src="' + esc(src) + '" alt="' + esc(r.title) + ', page ' + (i + 1) + '. The full text is in the PDF below." width="' + d.width + '" height="' + d.height + '"' + (i ? ' loading="lazy"' : '') + '></div>'; }) +
      '</div><div class="turn"><button class="btn" data-turn="-1">← Previous</button><button class="btn" data-turn="1">Next →</button></div></section>';
  }
  function flip(root) {
    var box = root.querySelector('.deck'), track = box.querySelector('.track'), n = track.children.length, at = 0;
    function mark() { at = Math.round(track.scrollLeft / track.clientWidth); box.querySelector('.r').textContent = 'Page ' + (at + 1) + ' of ' + n; box.querySelectorAll('[data-turn]').forEach(function (b) { b.disabled = b.dataset.turn < 0 ? at === 0 : at === n - 1; }); }
    function turn(d) { var to = Math.max(0, Math.min(n - 1, at + d)); if (to === at) return; track.scrollLeft = to * track.clientWidth; mark(); if (box.getBoundingClientRect().top < 0) box.scrollIntoView(); }
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-turn]'); if (b) turn(+b.dataset.turn); });
    track.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); turn(d); } });
    track.addEventListener('scroll', mark, { passive: true });
    mark();
  }
  S.research = function (id) {
    if (id) {
      var r = find(C.research, id); if (!r) return null;
      var done = filled(r.sections), missing = r.status === 'Published' ? [] : C.researchSections.filter(function (s) { return !(r.sections[s[0]] || []).length; });
      return { title: r.title, html: '<a class="back" href="#research">← Investment Journal</a>' + dhead(r, r.company, r.title, [r.industry, r.date, r.status].filter(Boolean).join(' · '), r.summary) + '<p class="notice">' + esc(RLEAD) + '</p><div class="doc">' +
        (r.points ? U.panel('Key points', U.list(r.points)) : '') + (r.deck ? deck(r) : '') +
        (done.length ? '<div class="panel"><div class="pb">' + secs(done) + '</div></div>' : '') + (r.docs.length ? U.panel('Documents', U.docs(r.docs)) : '') +
        (missing.length ? U.panel(done.length ? 'Still to be published' : 'What the thesis covers', '<p class="pending" style="margin-bottom:10px">' + (done.length ? 'These sections are being finalised.' : 'This thesis is being prepared for publication. It will cover:') + '</p>' + U.list(missing.map(function (s) { return s[1]; }))) : '') + '</div>', after: r.deck ? flip : null };
    }
    var list = C.research.slice().sort(function (a, b) { return (b.status === 'Published') - (a.status === 'Published') || (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    return { title: 'Investment Journal', html: U.head('Investment Journal', 'Research · Valuation · Investment Thesis') + '<p class="notice">' + esc(RLEAD) + '</p><div class="cards">' + map(list, function (r) {
      return '<a class="card" href="#research/' + r.id + '">' + U.plate(r, r.company) + '<div class="in"><p class="cat">' + (r.featured ? 'Featured · ' : '') + esc(r.industry) + '</p><h2>' + esc(r.title) + '</h2><p>' + esc(r.summary) + '</p><span class="end">' + esc([r.date, r.status].filter(Boolean).join(' · ')) + '</span></div></a>'; }) + '</div>' };
  };

  /* ---------- casebook ---------- */
  S.cases = function (id) {
    if (id) {
      var c = find(C.casebook, id); if (!c) return null;
      return { title: c.title, html: '<a class="back" href="#cases">← The Casebook</a>' + U.head(c.title, c.context + ' · ' + c.year) + '<div class="doc"><div class="panel"><div class="pb">' +
        secs([['Problem', [c.problem]]].concat(c.contribution ? [['My contribution', [c.contribution]]] : []).concat([['Areas analysed', [{ list: c.areas }]]])) + '</div></div>' +
        U.panel('Documents', c.docs.length ? U.docs(c.docs) : '<p class="pending">The PDF is not online yet. <a href="#contact">Ask me for a copy</a>.</p>') + '</div>' };
    }
    return { title: 'The Casebook', html: U.head('The Casebook', 'Strategy · Analysis · Problem Solving', 'Case competitions, academic projects and business problems. Company investment research is in the Investment Journal.') + '<div class="cards">' + map(C.casebook, function (c) {
      return '<a class="card" href="#cases/' + c.id + '"><div class="in"><p class="cat">' + esc(c.context + ' · ' + c.year) + '</p><h2>' + esc(c.title) + '</h2><p>' + esc(c.problem) + '</p>' + U.tags(c.areas) + '<span class="end">' + (c.docs.length ? 'View case and documents' : 'View case') + '</span></div></a>'; }) + '</div>' };
  };

  /* ---------- contact, résumé, help ---------- */
  function contactRows() {
    var k = P.contact;
    return [['Email', k.email, 'mailto:' + k.email, 1], ['Phone', k.phone, 'tel:' + k.phone.replace(/\s/g, ''), 1], ['LinkedIn', k.linkedin.replace(/^https:\/\/www\./, ''), k.linkedin, 0]];
  }
  S.contact = function () {
    return { title: 'Contact', html: U.head('Contact', null, 'Happy to walk through any project or piece of research on this site.') + '<div class="panel contact doc"><div class="pb">' +
      map(contactRows(), function (r) { return '<div class="row"><span class="k">' + r[0] + '</span><a class="v" href="' + esc(r[2]) + '"' + (r[3] ? '' : ' target="_blank" rel="noopener"') + '>' + esc(r[1]) + '</a>' + (r[3] ? '<button class="btn sm" data-copy="' + esc(r[1]) + '">Copy</button>' : '<a class="btn sm" href="' + esc(r[2]) + '" target="_blank" rel="noopener">Open</a>') + '</div>'; }) +
      '<div class="row"><span class="k">Résumé</span><span class="v">' + (P.resume.file ? 'PDF' : 'View, print or save as PDF') + '</span><a class="btn sm primary" href="#resume">View</a></div><div class="row"><span class="k">Location</span><span class="v">' + esc(P.contact.location) + '</span></div></div></div>' };
  };
  S.resume = function () {
    var it = function (t, per, sub, pts) { return '<div class="it"><div class="hd"><b>' + esc(t) + '</b><span>' + esc(per) + '</span></div>' + (sub ? '<p class="dim">' + esc(sub) + '</p>' : '') + (pts ? U.list(pts) : '') + '</div>'; };
    return { title: 'Résumé', html: '<div class="actions noprint" style="margin-bottom:16px">' + (P.resume.file ? '<a class="btn primary" href="' + esc(P.resume.file) + '" download>Download PDF</a><button class="btn" data-pdf="' + esc(P.resume.file) + '" data-title="Résumé">Preview PDF</button>' : '<button class="btn primary" data-print>Print or save as PDF</button>') + '<a class="btn" href="#contact">Contact</a></div>' +
      '<article class="panel cv"><div class="pb"><h1>' + esc(P.name) + '</h1><p style="margin-top:8px">' + map(contactRows(), function (r, i) { return (i ? ' · ' : '') + '<a href="' + esc(r[2]) + '">' + esc(r[1]) + '</a>'; }) + '</p>' +
      '<h2>Experience</h2>' + map(P.experience.filter(function (j) { return j.org !== 'Masters’ Union'; }), function (j) { return it(j.org + (j.unit ? ', ' + j.unit : ''), j.period, j.roles.map(function (r) { return r.title + (j.roles.length > 1 ? ' (' + r.period + ')' : '') + (r.note ? '. ' + r.note : ''); }).join('; '), j.points); }) +
      it('MU Investment Fund, Masters’ Union', '2026 – Present', null, ['Core member of the ₹5 Cr student-led investment fund.']) +
      '<h2>Education</h2>' + map(P.education, function (e) { return it(e.title, e.period, [e.org, e.note].filter(Boolean).join('. ')); }) +
      '<h2>Research</h2>' + map(C.casebook, function (c) { return it(c.title, c.year, c.context + '. ' + c.contribution); }) +
      '<h2>Leadership</h2>' + map(P.leadership, function (e) { return it(e.title, e.period, e.org + '. ' + e.note); }) +
      '<h2>Awards</h2>' + map(P.awards, function (e) { return it(e.title, e.period, e.org + '. ' + e.note); }) +
      '<h2>Skills and certifications</h2>' + map(Object.keys(P.toolkit), function (k) { return '<p><b>' + esc(k) + ':</b> ' + esc(P.toolkit[k].join(', ')) + '</p>'; }) + map(P.credentials, function (e) { return '<p><b>' + esc(e.title) + '</b> (' + esc(e.period) + '): ' + esc(e.note) + '</p>'; }) + '</div></article>' };
  };
  S.help = function () {
    return { title: 'Available commands', html: U.head('Available commands', null, 'Use the function keys, click a button in the key row, or type a command.') + '<div class="panel doc"><div class="pb">' +
      U.table({ text: true, head: ['Command', 'Key', 'Opens'], rows: AJ.commands.filter(function (c) { return !c.item; }).map(function (c) { return [c.cmd, AJ.keyFor(c.route), c.label]; }) }) +
      '<p class="cap">Type a command and press Enter. You can also type part of a page name, for example BAROSI. Start typing anywhere to use the command line, and press Esc to leave it. F5, F11 and F12 keep their normal browser use. On a Mac, hold fn with the function keys.</p></div></div>' };
  };
})(self.AJ);
