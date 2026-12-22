/* The Deal Game: six short rounds, from finding a company to selling it. Choices feed the sums in js/deal-math.js. */
(function (AJ) {
  'use strict';
  var U = AJ.ui, M = AJ.dealMath, K = M.K, f = U.f, esc = U.esc, map = U.map;
  var ROUNDS = ['Source', 'Screen', 'Investigate', 'Bid', 'Structure', 'Own and exit'];
  var TEASERS = [
    { n: 'Harbour Lines', t: 'Cargo shipping. EBITDA ₹120 Cr. A 15% stake is for sale.', no: 'Wrong sector, and a 15% stake gives no control.' },
    { n: 'Crunch Foods', t: 'Packaged snacks. EBITDA ₹100 Cr. The founder is retiring and selling everything.', ok: 'Consumer business, right size, full control.' },
    { n: 'Zesty Labs', t: 'Snack start-up. Loses ₹20 Cr a year. Raising a growth round.', no: 'Right sector, but it makes no profit to buy.' }
  ];
  var FACTS = [
    ['Sales have grown 14% a year for three years.', 1, 'Steady growth supports the price.'],
    ['One supermarket chain buys 45% of everything it sells.', 0, 'Losing one customer would hurt badly.'],
    ['Most of its EBITDA turns into cash.', 1, 'Cash pays down debt.'],
    ['It has changed auditor twice in three years.', 0, 'Worth asking why before trusting the numbers.']
  ];
  var CHECKS = [
    ['qoe', 'Earnings quality', '₹12 Cr of EBITDA came from a one-off land sale. True EBITDA is ₹88 Cr.', 1],
    ['office', 'Office lease', 'The lease is in order.'],
    ['tax', 'Tax records', 'A ₹30 Cr tax claim is likely next year.', 1],
    ['brand', 'Trademarks', 'All trademarks are registered.'],
    ['it', 'IT systems', 'Old, but they work.'],
    ['customer', 'Customer contracts', 'The biggest customer’s contract ends in two years.', 1]
  ];
  var EVENTS = [
    ['discount', 'Offer a discount', 'You keep part of the business at a lower margin. EBITDA falls 8%.'],
    ['invest', 'Spend ₹20 Cr winning new customers', 'New customers replace most of the lost sales. EBITDA falls only 3%.'],
    ['wait', 'Wait and see', 'Nobody replaces the lost orders. EBITDA falls 15%.']
  ];
  var g;
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function reset() { g = { round: 0, msg: '', tried: [], facts: [], bids: 0, won: false, year: 2, end: null, d: { wasted: 0, checks: {}, price: 700, debtX: 3, protect: 'none', event: null }, market: { 3: pick([8, 8.5, 9]), 4: pick([7.5, 8.5, 9.5]), 5: pick([7.5, 8.5, 9.5]) } }; }
  reset();
  function cr(v) { return '₹' + f.n(v) + ' Cr'; }
  function outs(a) { return '<div class="outs">' + map(a, function (o) { return '<div><span>' + esc(o[0]) + '</span><b>' + esc(o[1]) + '</b></div>'; }) + '</div>'; }
  function btn(act, label, primary, off) { return '<button class="btn' + (primary ? ' primary' : '') + '" data-act="' + act + '"' + (off ? ' disabled' : '') + '>' + esc(label) + '</button>'; }
  function next(label, off) { return '<div class="actions">' + btn('next', label, 1, off) + '</div>'; }
  function count(o) { return Object.keys(o).length; }

  var VIEW = [
    function () {
      var won = g.tried.indexOf(1) > -1;
      return ['Which company do you call?', 'Your fund buys full control of profitable Indian consumer companies. Each wrong call costs ₹2 Cr.',
        '<div class="picks">' + map(TEASERS, function (t, i) { var on = g.tried.indexOf(i) > -1; return '<button class="opt' + (on ? (t.ok ? ' right' : ' wrong') : '') + '" data-act="call" data-v="' + i + '"' + (on || won ? ' disabled' : '') + '><b>' + esc(t.n) + '</b>' + esc(t.t) + (on ? '<u>' + esc(t.ok || t.no) + '</u>' : '') + '</button>'; }) + '</div>' + (won ? next('Look closer') : '')];
    },
    function () {
      return ['Good sign or red flag?', 'Sort the four facts about Crunch Foods. Each miss costs ₹1 Cr.',
        map(FACTS, function (x, i) { var a = g.facts[i], done = a !== undefined, hit = a === x[1]; return '<div class="fact' + (done ? (hit ? ' right' : ' wrong') : '') + '"><p>' + esc(x[0]) + (done ? '<u>' + (hit ? 'Correct. ' : 'It is a ' + (x[1] ? 'good sign' : 'red flag') + '. ') + esc(x[2]) + '</u>' : '') + '</p>' + (done ? '' : '<span><button class="btn sm" data-act="fact" data-i="' + i + '" data-v="1">Good sign</button><button class="btn sm" data-act="fact" data-i="' + i + '" data-v="0">Red flag</button></span>') + '</div>'; }) +
        (g.facts.filter(function (x) { return x !== undefined; }).length === 4 ? next('Start investigating') : '')];
    },
    function () {
      var n = count(g.d.checks);
      return ['Where do you dig?', 'You can afford three checks. Three of the six hide a problem.',
        '<div class="picks">' + map(CHECKS, function (c) { var on = g.d.checks[c[0]]; return '<button class="opt' + (on ? (c[3] ? ' found' : ' clean') : '') + '" data-act="check" data-v="' + c[0] + '"' + (on || n === 3 ? ' disabled' : '') + '><b>' + esc(c[1]) + '</b>' + (on ? '<u>' + (c[3] ? 'Problem found' : 'Nothing wrong') + '</u>' + esc(c[2]) : 'Check this') + '</button>'; }) + '</div>' + (n === 3 ? next('Make a bid') : '<p class="cap">' + (3 - n) + ' left</p>')];
    },
    function () {
      if (g.won) return ['Your bid is accepted', 'You buy Crunch Foods for ' + cr(g.d.price) + '.', next('Structure the deal')];
      return ['What do you bid?', 'Too low and the seller says no. Too high and you give away your return. You have three bids.',
        '<div id="bid-out"></div><label class="slide"><span>Your bid</span><input type="range" id="bid" min="560" max="900" step="10" value="' + g.d.price + '"></label><div class="actions">' + btn('bid', 'Submit bid ' + (g.bids + 1) + ' of 3', 1) + btn('walk', 'Walk away') + '</div>'];
    },
    function () {
      var d = g.d, e = M.entry(d), o = function (act, v, cur, b, t, off) { return '<button class="opt' + (v === cur ? ' sel' : '') + '" aria-pressed="' + (v === cur) + '" data-act="' + act + '" data-v="' + v + '"' + (off ? ' disabled' : '') + '><b>' + esc(b) + '</b>' + esc(t) + '</button>'; };
      return ['How do you pay for it?', 'More debt means less of your own money, but lenders want ' + f.x(K.covenant) + ' EBITDA or less by year 2.',
        outs([['Price', cr(d.price)], ['Debt', cr(e.debt)], ['Your equity', cr(e.equity)]]) +
        '<h3 class="label">Debt</h3><div class="picks">' + o('debt', 2, d.debtX, '2.0x EBITDA', 'Careful') + o('debt', 3, d.debtX, '3.0x EBITDA', 'Middle') + o('debt', 4.5, d.debtX, '4.5x EBITDA', 'Aggressive') + '</div>' +
        '<h3 class="label">One protection from the seller</h3><div class="picks">' + o('protect', 'none', d.protect, 'None', 'Close quickly') +
        o('protect', 'tax', d.protect, 'Tax indemnity', d.checks.tax ? 'The seller covers the tax claim' : 'Locked. You did not check tax records', !d.checks.tax) +
        o('protect', 'earn', d.protect, 'Earn-out', d.checks.customer ? '₹30 Cr is paid only if the top customer stays' : 'Locked. You did not check customer contracts', !d.checks.customer) + '</div>' + next('Sign the deal')];
    },
    function () {
      var d = g.d;
      if (g.year === 2) return ['Year 2: your biggest customer cuts its orders', 'What do you do?', '<div class="picks">' + map(EVENTS, function (e) { return '<button class="opt" data-act="event" data-v="' + e[0] + '"><b>' + esc(e[1]) + '</b></button>'; }) + '</div>'];
      var s = M.sell(d, g.year, g.market[g.year]);
      return ['Year ' + g.year + ': a buyer offers ' + f.x(g.market[g.year]) + ' EBITDA', g.year === 5 ? 'Your fund has to return money this year, so you sell.' : 'Sell now, or hold and hope for a better offer?',
        outs([['Sale value', cr(s.value)], [s.debt > 0 ? 'Debt left' : 'Cash held', cr(Math.abs(s.debt))], ['You receive', cr(s.out)], ['Return a year (IRR)', s.irr === null ? 'n/a' : f.p(s.irr)]]) + '<div class="actions">' + btn('sell', 'Sell the company', 1) + (g.year < 5 ? btn('hold', 'Hold another year') : '') + '</div>'];
    }
  ];
  function finish() {
    if (g.end === 'walk') return ['You walked away', 'No deal, no loss beyond ' + cr(K.dealCost + g.d.wasted) + ' of costs. Sometimes that is the right answer.', ''];
    if (g.end === 'lost') return ['Another buyer won', 'The seller wanted at least ' + cr(M.reserve(g.d)) + '.' + (g.d.checks.qoe ? '' : ' Checking earnings quality would have given you a reason to pay less.'), ''];
    var d = g.d, s = g.end, r = M.reserve(d), found = ['qoe', 'tax', 'customer'].filter(function (k) { return d.checks[k]; }).length;
    var notes = ['You found ' + found + ' of the 3 hidden problems.' + (d.checks.qoe ? '' : ' True EBITDA was ₹88 Cr, not ₹100 Cr.'),
      d.price > r ? 'You paid ' + cr(d.price) + '. The seller would have taken ' + cr(r) + '.' : 'You paid the lowest price the seller would take.',
      d.protect === 'tax' ? 'The indemnity saved you a ₹30 Cr tax bill.' : d.protect === 'earn' ? 'The earn-out saved you ₹30 Cr, but the tax claim still landed.' : 'With no protection, you paid the ₹30 Cr tax claim yourself.',
      s.topUp > 0 ? 'Debt was above the lenders’ limit, so you had to add ' + cr(s.topUp) + '.' : 'Debt stayed within the lenders’ limit.'];
    return [s.irr >= 0.2 ? 'You beat the 20% target' : s.moic >= 1 ? 'You made money, but missed the 20% target' : 'You lost money', 'You sold in year ' + g.year + ' at ' + f.x(g.market[g.year]) + ' EBITDA.',
      outs([['Return a year (IRR)', s.irr === null ? 'n/a' : f.p(s.irr)], ['Money multiple', f.x2(s.moic)], ['You put in', cr(s.put)], ['You got back', cr(s.out)]]) + U.list(notes)];
  }

  AJ.screens.deals = function () {
    return { title: 'Deal Game', html: U.head('Deal Game', 'Find it, buy it, sell it', 'Buy a company, run it and sell it. Aim for a 20% return a year.') + '<div id="game"></div><p class="cap">Every company and number in this game is made up.</p>',
      after: function (root) {
        var box = root.querySelector('#game');
        function live() {
          var n = root.querySelector('#bid-out'); if (!n) return;
          n.innerHTML = outs([['Your bid', cr(g.d.price)], [g.d.checks.qoe ? 'True EBITDA' : 'Reported EBITDA', cr(M.known(g.d))], ['Price to EBITDA', f.x(g.d.price / M.known(g.d))]]);
        }
        function draw(focus) {
          var v = g.end ? finish() : VIEW[g.round]();
          box.innerHTML = '<ol class="rail" aria-label="Rounds">' + map(ROUNDS, function (r, i) { var done = i < g.round || g.end; return '<li' + (done ? ' class="done"' : '') + (i === g.round && !g.end ? ' aria-current="step"' : '') + '><i>' + (i + 1) + '</i>' + r + '</li>'; }) + '</ol>' +
            '<section class="panel"><div class="ph"><span>' + (g.end ? 'Result' : 'Round ' + (g.round + 1) + ' of 6') + '</span><span class="r">Deal costs ' + cr(K.dealCost + g.d.wasted) + '</span></div><div class="pb"><h2 class="ask" tabindex="-1">' + esc(v[0]) + '</h2><p class="dim say">' + esc(v[1]) + '</p>' + (g.msg ? '<p class="notice" role="status">' + esc(g.msg) + '</p>' : '') + v[2] +
            (g.end ? '<div class="actions" style="margin-top:18px">' + btn('again', 'Play again', 1) + '<a class="btn" href="#work">Selected Work</a></div>' : '') + '</div></section>';
          live();
          if (focus) { var h = box.querySelector('.ask'); h.focus({ preventScroll: true }); if (box.getBoundingClientRect().top < 0) box.scrollIntoView(); }
        }
        box.addEventListener('input', function (e) { if (e.target.id === 'bid') { g.d.price = +e.target.value; live(); } });
        box.addEventListener('click', function (e) {
          var b = e.target.closest('[data-act]'); if (!b) return;
          var v = b.dataset.v, d = g.d, a = b.dataset.act, before = g.round + '|' + g.year + '|' + !!g.end + '|' + g.won; g.msg = '';
          if (a === 'next') g.round++;
          else if (a === 'call') { g.tried.push(+v); if (!TEASERS[v].ok) d.wasted += 2; }
          else if (a === 'fact') { g.facts[b.dataset.i] = +v; if (+v !== FACTS[b.dataset.i][1]) d.wasted += 1; }
          else if (a === 'check') d.checks[v] = true;
          else if (a === 'bid') {
            g.bids++;
            if (d.price >= M.reserve(d)) g.won = true;
            else if (g.bids === 3) g.end = 'lost';
            else g.msg = 'The seller says no to ' + cr(d.price) + '. ' + (M.reserve(d) - d.price > 60 ? 'You are a long way off.' : 'You are close.');
          }
          else if (a === 'walk') g.end = 'walk';
          else if (a === 'debt') d.debtX = +v;
          else if (a === 'protect') d.protect = v;
          else if (a === 'event') { d.event = v; g.year = 3; var t = M.run(d, 2).topUp; g.msg = EVENTS.filter(function (x) { return x[0] === v; })[0][2] + (t > 0 ? ' Debt is now above the lenders’ limit, so you add ' + cr(t) + ' of equity.' : ''); }
          else if (a === 'hold') g.year++;
          else if (a === 'sell') g.end = M.sell(d, g.year, g.market[g.year]);
          else if (a === 'again') reset();
          var moved = before !== g.round + '|' + g.year + '|' + !!g.end + '|' + g.won;
          draw(moved);
          /* Keep keyboard users in place after a choice within a round. */
          if (!moved) { var same = [].filter.call(box.querySelectorAll('button:not([disabled])'), function (n) { return n.dataset.act === a && n.dataset.v === v; })[0] || box.querySelector('[data-act=next]') || box.querySelector('.pb button:not([disabled])'); if (same) same.focus({ preventScroll: true }); }
        });
        draw();
      } };
  };
})(self.AJ);
