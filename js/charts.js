/* The two homepage charts, drawn from content/profile.js. */
(function (AJ) {
  'use strict';
  var U = AJ.ui, esc = U.esc, map = U.map;

  function bars(r) {
    return '<div class="bars" role="img" aria-label="' + esc(r.rows.map(function (x) { return x[0] + ' ' + x[2]; }).join(', ')) + '">' + map(r.rows, function (x) {
      return '<div class="gbar"><span>' + esc(x[0]) + '</span><div class="t"><i style="--w:' + x[1] / r.max * 100 + '%"></i></div><b>' + esc(x[2]) + '</b></div>'; }) + '</div>' +
      '<div class="gaxis" aria-hidden="true"><div>' + map([0, .25, .5, .75, 1], function (k) { return '<span style="left:' + k * 100 + '%">' + r.max * k + '</span>'; }) + '</div></div>';
  }

  /* Career chart: one bar per role or course on a shared year axis, with a read-out below. */
  var DEFAULT = 'Hover or tap a bar for details.', watch = null;
  function timeline(node, t) {
    var d = new Date(), now = d.getFullYear() + d.getMonth() / 12, a = Math.min.apply(null, t.rows.map(function (r) { return r.start; })), b = Math.ceil(now + 0.05);
    node.innerHTML = '<div class="key"><span><i style="background:var(--s1)"></i>Work</span><span><i style="background:var(--s2)"></i>Study</span></div><div class="plot"></div><div class="read" role="status">' + DEFAULT + '</div><p class="cap">' + esc(t.note) + '</p>';
    var plot = node.querySelector('.plot'), read = node.querySelector('.read'), last = 0;
    function draw() {
      var w = Math.max(280, plot.clientWidth), L = 112, R = w - 10, H = 25, h = t.rows.length * H + 34, X = function (y) { return L + (y - a) / (b - a) * (R - L); }, s = '', y;
      if (w === last) return; last = w;
      for (y = a; y <= b; y++) s += '<line class="gl" x1="' + X(y) + '" x2="' + X(y) + '" y1="14" y2="' + (h - 18) + '"/><text x="' + X(y) + '" y="' + (h - 4) + '" text-anchor="' + (y === b ? 'end' : 'middle') + '">' + (w < 420 ? '’' + String(y).slice(2) : y) + '</text>';
      s += '<line class="now" x1="' + X(now) + '" x2="' + X(now) + '" y1="14" y2="' + (h - 18) + '"/><text class="nowt" x="' + X(now) + '" y="10" text-anchor="end">NOW</text>';
      t.rows.forEach(function (r, i) {
        var top = 18 + i * H, x = X(r.start), bw = Math.max(4, X(r.end || now) - x);
        s += '<g tabindex="0" role="button" data-i="' + i + '" aria-label="' + esc(r.name + ', ' + r.when) + '"><rect x="0" y="' + (top - 3) + '" width="' + w + '" height="' + H + '" fill="transparent"/><text class="lb" x="0" y="' + (top + 12) + '">' + esc(r.name) + '</text><rect class="m" x="' + x + '" y="' + (top + 1) + '" width="' + bw + '" height="14" fill="var(--' + (r.kind === 'work' ? 's1' : 's2') + ')"/>' +
          map(r.marks, function (m) { return '<path d="M' + X(m) + ' ' + (top + 3) + 'l5 5-5 5-5-5z" fill="#fff" stroke="#070707"/>'; }) + '</g>';
      });
      plot.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="group" aria-label="Career timeline, ' + a + ' to today">' + s + '</svg>';
    }
    function show(e) { var g = e.target.closest('[data-i]'); if (!g) return; var r = t.rows[g.dataset.i]; read.innerHTML = '<b>' + esc(r.name) + ' · ' + esc(r.when) + '</b><br>' + esc(r.text); }
    plot.addEventListener('pointerover', show); plot.addEventListener('focusin', show); plot.addEventListener('click', show);
    plot.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') read.textContent = DEFAULT; });
    draw();
    if (watch) watch.disconnect();
    watch = new ResizeObserver(draw); watch.observe(plot);
  }
  AJ.charts = { bars: bars, timeline: timeline };
})(self.AJ);
