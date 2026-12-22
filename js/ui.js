/* Shared helpers: escaping, number formats, reusable content blocks, documents and charts. */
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
  function sens(o) {
    return '<div class="tw" tabindex="0" role="region" aria-label="' + esc(o.title) + '"><table class="sens"><caption class="axis">' + esc(o.title) + '. Rows: ' + esc(o.rowName) + '. Columns: ' + esc(o.colName) + '.</caption><thead><tr><td></td>' + map(o.cols, function (c) { return '<th scope="col">' + esc(o.colFmt(c)) + '</th>'; }) + '</tr></thead><tbody>' +
      map(o.rows, function (r, i) { return '<tr><th scope="row">' + esc(o.rowFmt(r)) + '</th>' + map(o.cols, function (c, j) { return '<td' + (i === 2 && j === 2 ? ' class="base"' : '') + '>' + esc(o.cell(r, c)) + '</td>'; }) + '</tr>'; }) + '</tbody></table></div>';
  }
  /* Five steps centred on the current value. */
  function around(v, step) { return [-2, -1, 0, 1, 2].map(function (k) { return +(v + k * step).toFixed(6); }); }

  function blocks(items) {
    return '<div class="blk">' + map(items, function (b) {
      if (typeof b === 'string') return '<p>' + esc(b) + '</p>';
      if (b.list) return list(b.list);
      if (b.table) return table(b.table);
      if (b.field) return '<div class="chart" data-chart="field"></div>';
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

  /* ---------- charts: drawn at container width so text never shrinks on phones ---------- */
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v || 1))), k = v / p; return (k <= 1 ? 1 : k <= 1.5 ? 1.5 : k <= 2 ? 2 : k <= 3 ? 3 : k <= 5 ? 5 : k <= 7.5 ? 7.5 : 10) * p; }
  function svg(w, h, label, body) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '">' + body + '</svg>'; }
  function txt(x, y, s, cls, anchor) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (cls ? ' class="' + cls + '"' : '') + ' text-anchor="' + (anchor || 'start') + '">' + esc(s) + '</text>'; }
  function line(x1, y1, x2, y2, cls) { return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" class="' + cls + '"/>'; }

  var charts = {
    /* Football field: range bars with the midpoint marked, and an optional reference line. */
    field: function (w, d) {
      var step = 62, h = d.rows.length * step + 46, lo = Math.min.apply(null, d.rows.map(function (r) { return r.low; }).concat(d.ref ? [d.ref.v] : [])), hi = Math.max.apply(null, d.rows.map(function (r) { return r.high; }).concat(d.ref ? [d.ref.v] : []));
      var tick = niceMax((hi - lo) / 3), a = Math.floor(lo / tick) * tick, b = Math.ceil(hi / tick) * tick, L = 34, R = w - 34, X = function (v) { return L + (v - a) / (b - a) * (R - L); }, s = '', bot = h - 24, top = d.ref ? 20 : 4;
      for (var v = a; v <= b + 1; v += tick) s += line(X(v), top, X(v), bot, 'grid') + txt(X(v), h - 6, f.n(v), '', 'middle');
      d.rows.forEach(function (r, i) {
        var y = top + 14 + i * step, bw = Math.max(X(r.high) - X(r.low), 2);
        s += '<g data-tip="' + esc(r.name + '\n₹' + f.n(r.low) + ' to ₹' + f.n(r.high) + ' Cr' + (r.mid ? '\nMidpoint ₹' + f.n(r.mid) + ' Cr' : '')) + '">' + txt(0, y, r.name + (w > 480 ? '  (' + r.note + ')' : '')) + '<rect class="m" x="' + X(r.low).toFixed(1) + '" y="' + (y + 8) + '" width="' + bw.toFixed(1) + '" height="20" rx="4" fill="var(--s1)"/>' +
          (r.mid ? '<rect x="' + (X(r.mid) - 1).toFixed(1) + '" y="' + (y + 8) + '" width="2" height="20" fill="#0B0C0E"/>' : '') + txt(X(r.low) - 6, y + 23, f.n(r.low), 'v', 'end') + txt(X(r.high) + 6, y + 23, f.n(r.high), 'v') + '</g>';
      });
      if (d.ref) s += line(X(d.ref.v), top, X(d.ref.v), bot, 'ref') + txt(Math.max(70, Math.min(w - 70, X(d.ref.v))), 12, d.ref.name + ' ' + f.n(d.ref.v), 'v', 'middle');
      return svg(w, h, d.label, s);
    },
    /* Single-series columns. */
    columns: function (w, d) {
      var h = 230, L = 44, B = h - 26, T = 22, mx = niceMax(Math.max.apply(null, d.rows.map(function (r) { return r[1]; }).concat(0.0001))), mn = Math.min.apply(null, d.rows.map(function (r) { return r[1]; }).concat(0)), fmt = d.fmt || f.n;
      if (mn < 0) mn = -niceMax(-mn);
      var Y = function (v) { return B - (v - mn) / (mx - mn) * (B - T); }, slot = (w - L) / d.rows.length, bw = Math.min(24, slot * 0.6), s = '';
      [0, .5, 1].forEach(function (k) { s += line(L, Y(mx * k), w, Y(mx * k), k ? 'grid' : 'base') + txt(L - 8, Y(mx * k) + 4, (d.axis || fmt)(mx * k), '', 'end'); });
      d.rows.forEach(function (r, i) {
        var x = L + slot * i + slot / 2, y0 = Y(0), y1 = Y(r[1]), ht = Math.abs(y0 - y1), rr = Math.min(4, ht), up = r[1] >= 0, x0 = x - bw / 2, k = up ? 1 : -1;
        s += '<g data-tip="' + esc(r[0] + '\n' + fmt(r[1])) + '"><rect x="' + (x - slot / 2).toFixed(1) + '" y="' + T + '" width="' + slot.toFixed(1) + '" height="' + (B - T) + '" fill="transparent"/><path class="m" fill="var(--s1)" d="M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'V' + (y1 + k * rr).toFixed(1) + 'q0 ' + (-k * rr) + ' ' + rr + ' ' + (-k * rr) + 'h' + (bw - 2 * rr).toFixed(1) + 'q' + rr + ' 0 ' + rr + ' ' + (k * rr) + 'V' + y0.toFixed(1) + 'z"/></g>' +
          txt(x, up ? y1 - 6 : y1 + 15, fmt(r[1]), 'v', 'middle') + txt(x, h - 6, r[0], '', 'middle');
      });
      return svg(w, h, d.label, s);
    },
    /* Horizontal value bridge. steps: [name, value, isTotal]. */
    bridge: function (w, d) {
      var step = 42, h = d.steps.length * step + 6, run = 0, bars = d.steps.map(function (s) { var a = s[2] ? 0 : run, b = s[2] ? s[1] : run + s[1]; run = b; return { n: s[0], v: s[1], a: a, b: b, t: s[2] }; });
      var all = bars.reduce(function (q, b) { return q.concat(b.a, b.b); }, [0]), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), L = lo < 0 ? 50 : 2, R = w - 64, X = function (v) { return L + (v - lo) / (hi - lo) * (R - L); }, s = lo < 0 ? line(X(0), 0, X(0), h, 'base') : '';
      bars.forEach(function (b, i) {
        var y = i * step, x = X(Math.min(b.a, b.b)), bw = Math.max(Math.abs(X(b.b) - X(b.a)), 2), val = (b.t ? '' : b.v > 0.5 ? '+' : '') + f.n(b.v);
        s += '<g data-tip="' + esc(b.n + '\n' + val + ' ₹ Cr') + '">' + txt(2, y + 12, b.n) + '<rect class="m" x="' + x.toFixed(1) + '" y="' + (y + 17) + '" width="' + bw.toFixed(1) + '" height="16" rx="3" fill="' + (b.t ? 'var(--total)' : b.v >= 0 ? 'var(--up)' : 'var(--down)') + '"/>' + txt(x + bw + 6, y + 30, val, 'v') + '</g>';
        if (i < bars.length - 1) s += line(X(b.b), y + 33, X(b.b), y + step + 17, 'base');
      });
      return svg(w, h, d.label, s);
    }
  };
  /* Draw a chart into a node and keep it sized to that node. */
  var live = [];
  function draw(node, type, data) { node._c = [type, data]; paint(node); if (live.indexOf(node) < 0) live.push(node); }
  function paint(n) { var w = Math.max(260, Math.min(900, n.clientWidth)); n._w = n.clientWidth; n.innerHTML = charts[n._c[0]](w, n._c[1]); }
  addEventListener('resize', function () { live = live.filter(function (n) { return n.isConnected; }); live.forEach(function (n) { if (n.clientWidth !== n._w) paint(n); }); });

  var tip = document.getElementById('tip');
  document.addEventListener('pointermove', function (e) {
    var g = e.target.closest && e.target.closest('[data-tip]');
    if (!g) { tip.hidden = true; return; }
    tip.textContent = g.dataset.tip; tip.hidden = false;
    tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = Math.max(8, e.clientY - tip.offsetHeight - 10) + 'px';
  });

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

  AJ.ui = { esc: esc, map: map, f: f, list: list, tags: tags, table: table, sens: sens, around: around, blocks: blocks, plate: plate, docs: docs, head: head, panel: panel, draw: draw, toast: toast,
    drawField: function (root, c) { root.querySelectorAll('[data-chart=field]').forEach(function (n) { draw(n, 'field', { rows: c.field, ref: { name: 'Asking price', v: c.askEv }, label: 'Enterprise value range by valuation method, ₹ Cr' }); }); } };
  AJ.screens = {};
})(self.AJ);
