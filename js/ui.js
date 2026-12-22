/* Shared helpers: escaping, number formats, reusable content blocks, and documents. */
(function (AJ) {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var map = function (a, f) { return (a || []).map(f).join(''); };
  var fin = function (v) { return typeof v === 'number' && isFinite(v); };
  var f = {
    n: function (v) { return fin(v) ? (Math.round(v) < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString('en-IN') : 'n/a'; },
    n1: function (v) { return fin(v) ? (v < -0.05 ? '−' : '') + Math.abs(v).toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : 'n/a'; },
    x: function (v) { return fin(v) ? v.toFixed(1).replace('-', '−') + 'x' : 'n/a'; },
    x2: function (v) { return fin(v) ? v.toFixed(2).replace('-', '−') + 'x' : 'n/a'; },
    p: function (v) { return fin(v) ? (v * 100).toFixed(1).replace('-', '−') + '%' : 'n/a'; },
    p0: function (v) { return fin(v) ? Math.round(v * 100) + '%' : 'n/a'; }
  };

  function list(items) { return '<ul>' + map(items, function (i) { return '<li>' + esc(i) + '</li>'; }) + '</ul>'; }
  function tags(items) { return '<ul class="tags">' + map(items, function (i) { return '<li>' + esc(i) + '</li>'; }) + '</ul>'; }

  /* rows: arrays of cells; the first cell is the row header. Prefix a row's first cell with * to emphasise it. */
  function table(t) {
    return '<div class="tw" tabindex="0" role="region" aria-label="' + esc(t.label || 'Table') + '"><table' + (t.text ? ' class="text"' : '') + '><thead><tr>' + map(t.head, function (h) { return '<th scope="col">' + esc(h) + '</th>'; }) + '</tr></thead><tbody>' +
      map(t.rows, function (r) { var s = String(r[0])[0] === '*'; return '<tr' + (s ? ' class="strong"' : '') + '><th scope="row">' + esc(s ? r[0].slice(1) : r[0]) + '</th>' + map(r.slice(1), function (c) { return '<td>' + esc(c) + '</td>'; }) + '</tr>'; }) +
      '</tbody></table></div>' + (t.note ? '<p class="cap">' + esc(t.note) + '</p>' : '');
  }
  function blocks(items) {
    return '<div class="blk">' + map(items, function (b) {
      if (typeof b === 'string') return '<p>' + esc(b) + '</p>';
      if (b.list) return list(b.list);
      if (b.table) return table(b.table);
      return '';
    }) + '</div>';
  }

  function plate(item, name) {
    return item.logo ? '<div class="plate"><img src="' + esc(item.logo) + '" alt="' + esc(name) + ' logo"' + (item.tall ? ' class="tall"' : '') + ' loading="lazy"></div>' : '<div class="plate text">' + esc(name) + '</div>';
  }
  function ext(file) { return file.split('.').pop().toLowerCase(); }
  function docs(items) {
    return '<div class="docs">' + map(items, function (d) {
      if (d.url) return '<div class="docrow"><span class="ext">LINK</span><b>' + esc(d.title) + '</b><a class="btn sm" href="' + esc(d.url) + '" target="_blank" rel="noopener">Open</a></div>';
      var e = ext(d.file);
      return '<div class="docrow"><span class="ext">' + esc(e.toUpperCase()) + '</span><b>' + esc(d.title) + '</b>' +
        (e === 'pdf' ? '<button class="btn sm" data-pdf="' + esc(d.file) + '" data-title="' + esc(d.title) + '">Preview</button>' : '') +
        '<a class="btn sm" href="' + esc(d.file) + '" download>Download</a></div>';
    }) + '</div>';
  }
  function head(title, sub, lead) {
    return '<header class="pagehead"><h1>' + esc(title) + '</h1>' + (sub ? '<p class="sub">' + esc(sub) + '</p>' : '') + (lead ? '<p class="lead">' + esc(lead) + '</p>' : '') + '</header>';
  }
  function panel(title, body, right) {
    return '<section class="panel"><div class="ph"><h2>' + esc(title) + '</h2>' + (right ? '<span class="r">' + right + '</span>' : '') + '</div><div class="pb">' + body + '</div></section>';
  }

  /* ---------- document viewer ---------- */
  var v = document.getElementById('viewer'), frame = document.getElementById('viewer-frame');
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pdf]'); if (!b) return;
    document.getElementById('viewer-title').textContent = b.dataset.title;
    document.getElementById('viewer-open').href = document.getElementById('viewer-dl').href = b.dataset.pdf;
    frame.src = b.dataset.pdf; v.showModal();
  });
  document.getElementById('viewer-close').addEventListener('click', function () { v.close(); });
  v.addEventListener('click', function (e) { if (e.target === v) v.close(); });
  v.addEventListener('close', function () { frame.src = 'about:blank'; });

  var toastTimer;
  function toast(m) { var t = document.getElementById('toast'); t.textContent = m; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2600); }

  AJ.ui = { esc: esc, map: map, f: f, list: list, tags: tags, table: table, blocks: blocks, plate: plate, docs: docs, head: head, panel: panel, toast: toast };
  AJ.screens = {};
})(self.AJ);
