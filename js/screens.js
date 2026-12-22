/* Content screens. Each takes (id) and returns { html, title, after(root) }, or null when the id does not exist. */
(function (AJ) {
  'use strict';
  var U = AJ.ui, C = AJ.content, esc = U.esc, map = U.map, P = C.profile, S = AJ.screens;
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function row(href, title, meta, d) { return '<a class="rowlink" href="' + href + '"><b>' + esc(title) + '</b><span class="meta">' + esc(meta) + '</span>' + (d ? '<span class="d">' + esc(d) + '</span>' : '') + '</a>'; }
  function more(href, t) { return '<a href="' + href + '">' + t + '</a>'; }
  function hasWriteUp(w) { return !!(w.description || w.docs.length || Object.keys(w.sections).length); }

  S.home = function () {
    return { html:
      '<section class="hero"><div class="photo"><img src="' + P.photo.src + '" alt="' + esc(P.photo.alt) + '" width="900" height="1350"></div><div class="body"><p class="name">' + esc(P.name) + '</p><h1>' + map(P.headline, function (h) { return '<span>' + esc(h) + '</span> '; }) + '</h1><p class="intro">' + esc(P.intro) + '</p>' +
      '<div class="actions"><a class="btn primary" href="#work">Selected Work</a><a class="btn" href="#experience">Experience</a><a class="btn" href="#resume">Résumé</a><a class="btn" href="#contact">Contact</a></div>' +
      '<dl class="kv">' + map(P.facts, function (k) { return '<dt>' + esc(k[0]) + '</dt><dd>' + esc(k[1]) + '</dd>'; }) + '</dl></div></section>' +
      '<section class="stats" aria-label="KPMG track record">' + map(P.stats, function (s) { return '<div><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>'; }) + '</section>' +
      '<div style="margin-top:12px">' + U.panel('Selected Work', '<div class="logorow">' + map(C.work, function (w) { return '<a href="#work/' + w.id + '" title="' + esc(w.name) + '">' + U.plate(w, w.name) + '</a>'; }) + '</div>', more('#work', 'View all')) + '</div>' +
      '<div class="grid2">' + U.panel('Experience', map(P.experience, function (j) { return row('#experience', j.org, j.period, j.unit || j.roles[0].title); }), more('#experience', 'Full timeline')) +
      U.panel('Investment Journal', map(C.research.slice(0, 3), function (r) { return row('#research/' + r.id, r.title, r.status, r.summary); }), more('#research', 'All research')) +
      U.panel('Financial Models', row('#models/dcf', 'DCF', 'Interactive', 'Projections, WACC build-up, terminal value and sensitivities') + row('#models/lbo', 'LBO', 'Interactive', 'Sources and uses, debt schedule, cash sweep, IRR and MOIC') + row('#models/comps', 'Comparables and precedents', 'Interactive', 'Multiples, quartiles and implied value'), more('#models', 'All six models')) +
      U.panel('The Casebook', map(C.casebook.slice(0, 3), function (r) { return row('#cases/' + r.id, r.title, r.year, r.context); }), more('#cases', 'All cases')) + '</div>' };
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
      U.panel('Certification', map(P.credentials, edu)) + '</div>' };
  };
  function edu(e) { return '<div class="rowlink"><b>' + esc(e.title) + '</b><span class="meta">' + esc(e.period) + '</span><span class="d">' + esc([e.org, e.note].filter(Boolean).join('. ')) + '</span></div>'; }

  /* ---------- selected work ---------- */
  var filter = { q: '', industry: '', category: '' };
  function options(key, label) {
    var seen = C.work.map(function (w) { return w[key]; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).sort();
    return seen.length ? '<select data-filter="' + key + '" aria-label="' + label + '"><option value="">' + label + ': all</option>' + map(seen, function (s) { return '<option' + (filter[key] === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }) + '</select>' : '';
  }
  S.work = function (id) {
    if (id) return workDetail(id);
    return { title: 'Selected Work', html: U.head('Selected Work', 'Professional and analytical projects', 'Companies and institutions I have worked on or analysed. Each entry states the type of project once its write-up is published.') +
      '<div class="tools"><input type="search" data-filter="q" placeholder="Search work" aria-label="Search work" value="' + esc(filter.q) + '">' + options('industry', 'Industry') + options('category', 'Category') + '<span class="count" id="work-count" role="status"></span></div><div class="cards" id="work-cards"></div>' +
      '<p class="cap" style="margin-top:18px">Logos are trademarks of their owners and are used here only to identify the organisation. They do not imply endorsement.</p>',
      after: function (root) {
        function draw() {
          var q = filter.q.toLowerCase(), hits = C.work.filter(function (w) { return (!filter.industry || w.industry === filter.industry) && (!filter.category || w.category === filter.category) && [w.name, w.industry, w.category, w.about, w.description].concat(w.areas).join(' ').toLowerCase().indexOf(q) > -1; });
          root.querySelector('#work-count').textContent = hits.length + ' of ' + C.work.length;
          root.querySelector('#work-cards').innerHTML = hits.length ? map(hits, function (w) {
            return '<a class="card" href="#work/' + w.id + '">' + U.plate(w, w.name) + '<div class="in"><h2>' + esc(w.name) + '</h2><p class="cat">' + esc([w.industry, w.category].filter(Boolean).join(' · ')) + '</p><p>' + esc(w.description || w.about) + '</p>' + (w.areas.length ? U.tags(w.areas) : '') + '<span class="end">' + (hasWriteUp(w) ? (w.docs.length ? 'View project and documents' : 'View project') : 'Write-up in preparation') + '</span></div></a>';
          }) : '<p class="pending">Nothing matches that search.</p>';
        }
        root.querySelectorAll('[data-filter]').forEach(function (i) { i.addEventListener('input', function () { filter[i.dataset.filter] = i.value; draw(); }); });
        draw();
      } };
  };
  function dhead(item, name, title, sub, text) { return '<header class="dhead">' + U.plate(item, name) + '<div><h1>' + esc(title) + '</h1><p class="sub">' + esc(sub) + '</p>' + (text ? '<p class="dim">' + esc(text) + '</p>' : '') + '</div></header>'; }
  function secs(pairs) { return map(pairs, function (s, i) { return '<section class="sec"><h2><i>' + (i + 1) + '</i>' + esc(s[0]) + '</h2>' + U.blocks(s[1]) + '</section>'; }); }
  function filled(sections) { return C.researchSections.filter(function (s) { return (sections[s[0]] || []).length; }).map(function (s) { return [s[1], sections[s[0]]]; }); }

  function workDetail(id) {
    var w = find(C.work, id); if (!w) return null;
    var body = [];
    if (w.description) body.push(['Project', [w.description]]);
    if (w.role) body.push(['My contribution', [w.role]]);
    if (w.areas.length) body.push(['Areas analysed', [{ list: w.areas }]]);
    body = body.concat(filled(w.sections));
    return { title: w.name, html: '<a class="back" href="#work">← Selected Work</a>' + dhead(w, w.name, w.name, [w.industry, w.category, w.period].filter(Boolean).join(' · '), w.about) +
      '<div class="doc">' + (body.length ? '<div class="panel"><div class="pb">' + secs(body) + '</div></div>' : U.panel('Project', '<p class="pending">The write-up for this project is in preparation. For details in the meantime, please <a href="#contact">get in touch</a>.</p>')) + (w.docs.length ? U.panel('Documents', U.docs(w.docs)) : '') + '</div>' };
  }

  /* ---------- investment journal ---------- */
  var RLEAD = 'Independent Investment Research. My own work, written for learning and discussion. It is not institutional research, is not issued on behalf of any employer, and is not investment advice.';
  S.research = function (id) {
    if (id) {
      var r = find(C.research, id); if (!r) return null;
      var done = filled(r.sections), missing = C.researchSections.filter(function (s) { return !(r.sections[s[0]] || []).length; });
      return { title: r.title, html: '<a class="back" href="#research">← Investment Journal</a>' + dhead(r, r.company, r.title, [r.industry, r.date, r.status].filter(Boolean).join(' · '), r.summary) + '<p class="notice">' + esc(RLEAD) + '</p><div class="doc">' +
        (done.length ? '<div class="panel"><div class="pb">' + secs(done) + '</div></div>' : '') + (r.docs.length ? U.panel('Documents', U.docs(r.docs)) : '') +
        (missing.length ? U.panel(done.length ? 'Still to be published' : 'What the thesis covers', '<p class="pending" style="margin-bottom:10px">' + (done.length ? 'These sections are being finalised.' : 'This thesis is being prepared for publication. It will cover:') + '</p>' + U.list(missing.map(function (s) { return s[1]; }))) : '') + '</div>' };
    }
    var list = C.research.slice().sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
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
      return '<a class="card" href="#cases/' + c.id + '"><div class="in"><p class="cat">' + esc(c.context + ' · ' + c.year) + '</p><h2>' + esc(c.title) + '</h2><p>' + esc(c.problem) + '</p>' + U.tags(c.areas) + '<span class="end">' + (c.docs.length ? 'View case and PDF' : 'View case') + '</span></div></a>'; }) + '</div>' };
  };

  /* ---------- investment committee memo ---------- */
  S.ic = function (id) {
    var m = id ? find(C.memos, id) : C.memos[0]; if (!m) return null;
    var c = AJ.buildCase();
    return { title: 'Investment Committee Memo', html: U.head('Investment Committee Memo', m.illustrative ? 'Illustrative example · ' + m.company : m.company) +
      (C.memos.length > 1 ? '<nav class="mtabs" aria-label="Memos">' + map(C.memos, function (x) { return '<a href="#ic/' + x.id + '"' + (x === m ? ' aria-current="page"' : '') + '>' + esc(x.company) + '</a>'; }) + '</nav>' : '') +
      (m.notice ? '<p class="notice">' + esc(m.notice) + '</p>' : '') + '<div class="panel doc"><div class="ph"><h2>MEMO</h2><span class="r">' + (m.illustrative ? 'Hypothetical company' : '') + '</span></div><div class="pb"><dl class="kv" style="padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid var(--amber)"><dt>Subject</dt><dd>' + esc(m.subject) + '</dd><dt>Prepared by</dt><dd>' + esc(P.name) + '</dd><dt>Basis</dt><dd>' + esc(m.basis) + '</dd></dl>' + secs(m.sections(c, U.f)) + '</div></div>' +
      (m.illustrative ? '<p class="cap">Figures come from the live <a href="#models">Financial Models</a> at their default inputs.</p>' : ''),
      after: function (root) { U.drawField(root, c); } };
  };

  /* ---------- contact, résumé, help ---------- */
  function contactRows() {
    var k = P.contact;
    return [['Email', k.email, 'mailto:' + k.email, 1], ['Phone', k.phone, 'tel:' + k.phone.replace(/\s/g, ''), 1], ['LinkedIn', k.linkedin.replace(/^https:\/\/www\./, ''), k.linkedin, 0]];
  }
  S.contact = function () {
    return { title: 'Contact', html: U.head('Contact', null, 'Happy to walk through any project, model or piece of research on this site.') + '<div class="panel contact doc"><div class="pb">' +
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
      '<h2>Skills and certification</h2>' + map(Object.keys(P.toolkit), function (k) { return '<p><b>' + esc(k) + ':</b> ' + esc(P.toolkit[k].join(', ')) + '</p>'; }) + map(P.credentials, function (e) { return '<p><b>' + esc(e.title) + '</b> (' + esc(e.period) + '): ' + esc(e.note) + '</p>'; }) + '</div></article>' };
  };
  S.help = function () {
    return { title: 'Available commands', html: U.head('Available commands', null, 'The command line at the bottom of the page is an optional shortcut. Everything is also in the menu.') + '<div class="panel doc"><div class="pb">' +
      U.table({ text: true, head: ['Command', 'Opens'], rows: AJ.commands.filter(function (c) { return !c.item; }).map(function (c) { return [c.cmd, c.label]; }) }) +
      '<p class="cap">Type a command and press Enter. You can also type a company name, for example DMART. Press / to jump to the command line and Esc to leave it.</p></div></div>' };
  };
})(self.AJ);
