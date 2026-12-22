/* Pure calculation library. No DOM access, so it can be unit-tested: `node --test tests/*.test.js`.
   Rates are decimals (0.12 = 12%). Money is ₹ Cr. Cash flows fall at year end. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.AJ = root.AJ || {}; root.AJ.finance = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }

  /* Quartiles use the inclusive method, matching Excel's QUARTILE.INC. */
  function quantile(values, q) {
    var s = values.slice().sort(function (a, b) { return a - b; });
    if (!s.length) return NaN;
    var pos = (s.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
    return s[lo] + (s[hi] - s[lo]) * (pos - lo);
  }
  function stats(values) {
    return { n: values.length, min: quantile(values, 0), q1: quantile(values, 0.25), median: quantile(values, 0.5),
      q3: quantile(values, 0.75), max: quantile(values, 1), mean: sum(values) / values.length };
  }

  /* CAPM cost of equity, after-tax cost of debt, weighted by target capital structure. */
  function wacc(p) {
    var ke = p.rf + p.beta * p.erp, kd = p.kd * (1 - p.tax);
    return { ke: ke, kd: kd, wacc: ke * (1 - p.dw) + kd * p.dw };
  }

  /* One operating year: revenue to unlevered cash items. */
  function operatingYear(prevRev, growth, p) {
    var rev = prevRev * (1 + growth), ebitda = rev * p.margin, da = rev * p.da;
    return { rev: rev, ebitda: ebitda, da: da, ebit: ebitda - da, capex: rev * p.capex, dNwc: (rev - prevRev) * p.nwc };
  }

  /* Unlevered DCF, five explicit years, Gordon growth terminal value on a normalised terminal-year cash flow. */
  function dcf(p) {
    if (!(p.wacc > p.g)) return { error: 'WACC must be higher than terminal growth. The Gordon growth formula has no meaning otherwise.' };
    var years = [], prev = p.revenue, pv = 0, n = p.years || 5;
    function fcff(y) { y.tax = Math.max(0, y.ebit) * p.tax; y.fcff = y.ebit - y.tax + y.da - y.capex - y.dNwc; return y; }
    for (var t = 1; t <= n; t++) {
      var y = fcff(operatingYear(prev, p.growth, p));
      y.t = t; y.df = 1 / Math.pow(1 + p.wacc, t); y.pv = y.fcff * y.df;
      pv += y.pv; prev = y.rev; years.push(y);
    }
    var term = fcff(operatingYear(prev, p.g, p));
    var tv = term.fcff / (p.wacc - p.g), pvTv = tv * years[n - 1].df, ev = pv + pvTv, ltm = p.revenue * p.margin;
    return { years: years, terminal: term, tv: tv, pvTv: pvTv, pvFcff: pv, ev: ev, equity: ev - p.netDebt, tvShare: pvTv / ev,
      evEbitda: ev / ltm, impliedExit: tv / years[n - 1].ebitda };
  }

  /* LBO. Interest accrues on opening balances (no circularity). Cash after interest, tax, capex and working capital
     pays mandatory senior amortisation first, then a sweep of cash above the minimum balance. Subordinated debt is a bullet. */
  function lbo(p) {
    var ltm = p.revenue * p.margin0, ev0 = p.entryX * ltm, sen0 = p.senX * ltm, sub0 = p.subX * ltm, fees = p.fee * ev0;
    var uses = ev0 + fees + p.minCash, equity = uses - sen0 - sub0;
    if (equity <= 0) return { error: 'Debt exceeds total uses. Reduce leverage or raise the entry multiple.' };
    var sen = sen0, sub = sub0, cash = p.minCash, prev = p.revenue, rows = [], shortfall = false;
    for (var t = 1; t <= p.years; t++) {
      var y = operatingYear(prev, p.growth, p);
      y.t = t; y.senOpen = sen; y.subOpen = sub;
      y.interest = sen * p.senR + sub * p.subR;
      y.tax = Math.max(0, y.ebit - y.interest) * p.tax;
      y.cfads = y.ebitda - y.tax - y.capex - y.dNwc;
      y.mandatory = Math.min(sen, sen0 * p.amort);
      var after = cash + y.cfads - y.interest - y.mandatory;
      if (after < 0) shortfall = true;
      y.sweep = Math.min(sen - y.mandatory, Math.max(0, after - p.minCash) * p.sweep);
      cash = after - y.sweep; sen = sen - y.mandatory - y.sweep;
      y.sen = sen; y.sub = sub; y.debt = sen + sub; y.cash = cash;
      y.leverage = (y.debt - cash) / y.ebitda;
      var service = y.interest + y.mandatory; y.dscr = service > 0 ? y.cfads / service : Infinity;
      prev = y.rev; rows.push(y);
    }
    var last = rows[rows.length - 1], ev1 = p.exitX * last.ebitda, netDebt1 = last.debt - last.cash, exitEq = ev1 - netDebt1;
    var moic = exitEq / equity;
    return {
      ltm: ltm, sources: { senior: sen0, sub: sub0, equity: equity }, uses: { ev: ev0, fees: fees, cash: p.minCash }, total: uses,
      rows: rows, exitEv: ev1, exitNetDebt: netDebt1, equity: equity, exitEquity: exitEq, shortfall: shortfall,
      moic: moic, irr: moic > 0 ? Math.pow(moic, 1 / p.years) - 1 : -1,
      minDscr: Math.min.apply(null, rows.map(function (r) { return r.dscr; })),
      bridge: { growth: p.entryX * (last.ebitda - ltm), multiple: (p.exitX - p.entryX) * last.ebitda,
        deleveraging: (sen0 + sub0 - p.minCash) - netDebt1, fees: -fees }
    };
  }

  /* Highest entry multiple that still earns the target IRR, holding debt quantum constant. */
  function maxEntryMultiple(p, targetIrr) {
    var lo = p.senX + p.subX, hi = 40;
    for (var i = 0; i < 80; i++) {
      var mid = (lo + hi) / 2, r = lbo(Object.assign({}, p, { entryX: mid }));
      if (r.error || r.irr > targetIrr) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  /* Term loan. type: 'equal' (level principal), 'annuity' (level payment) or 'bullet'. Grace years are interest-only. */
  function debt(p) {
    var bal = p.amount, n = p.years - p.grace, rows = [];
    var pmt = p.rate > 0 ? p.amount * p.rate / (1 - Math.pow(1 + p.rate, -n)) : p.amount / n;
    for (var t = 1; t <= p.years; t++) {
      var interest = bal * p.rate, principal = 0, cfads = p.cfads * Math.pow(1 + p.growth, t - 1);
      if (t > p.grace) {
        if (p.type === 'bullet') principal = t === p.years ? bal : 0;
        else if (p.type === 'annuity') principal = Math.min(bal, pmt - interest);
        else principal = Math.min(bal, p.amount / n);
        if (t === p.years) principal = bal;
      }
      var service = interest + principal, sweep = Math.min(bal - principal, Math.max(0, cfads - service) * p.sweep);
      rows.push({ t: t, open: bal, interest: interest, principal: principal, sweep: sweep, service: service, close: bal - principal - sweep,
        cfads: cfads, dscr: service > 1e-9 ? cfads / service : null });
      bal = bal - principal - sweep;
    }
    var active = rows.filter(function (r) { return r.dscr !== null; });
    return { rows: rows, interest: sum(rows.map(function (r) { return r.interest; })),
      minDscr: Math.min.apply(null, active.map(function (r) { return r.dscr; })),
      avgDscr: sum(active.map(function (r) { return r.dscr; })) / active.length,
      wal: sum(rows.map(function (r) { return r.t * (r.principal + r.sweep); })) / p.amount,
      paidOff: (rows.filter(function (r) { return r.close < 1e-6; })[0] || {}).t };
  }

  /* Trading or transaction multiples applied to a target. Rows without a usable denominator are left out of that multiple. */
  function multiples(rows, target) {
    function col(f) { return rows.map(f).filter(function (v) { return isFinite(v) && v > 0; }); }
    function ev(r) { return r.ev != null ? r.ev : r.mcap + r.netDebt; }
    var out = {
      evEbitda: stats(col(function (r) { return r.ebitda > 0 ? ev(r) / r.ebitda : NaN; })),
      evRev: stats(col(function (r) { return r.revenue > 0 ? ev(r) / r.revenue : NaN; })),
      pe: stats(col(function (r) { return r.pat > 0 && r.mcap ? r.mcap / r.pat : NaN; }))
    };
    function imply(s, metric, addDebt) {
      var f = function (m) { return m * metric + (addDebt ? target.netDebt : 0); };
      return { low: f(s.q1), mid: f(s.median), high: f(s.q3) };
    }
    out.implied = { evEbitda: imply(out.evEbitda, target.ebitda), evRev: imply(out.evRev, target.revenue), pe: imply(out.pe, target.pat, true) };
    return out;
  }

  /* Priced VC round plus the VC method. The option pool is created before the money, so it dilutes existing holders only. */
  function vc(p) {
    var post = p.pre + p.inv, own = p.inv / post, retention = p.later.reduce(function (a, d) { return a * (1 - d); }, 1);
    if (own + p.pool >= 1) return { error: 'The investor stake and option pool together exceed 100%. Raise the pre-money valuation or shrink the pool.' };
    var exitOwn = own * retention, proceeds = p.exit * exitOwn, moic = proceeds / p.inv;
    var stages = [{ name: 'This round', investor: own, pool: p.pool, existing: 1 - own - p.pool, later: 0 }];
    p.later.forEach(function (d, i) {
      var s = stages[stages.length - 1], k = 1 - d;
      stages.push({ name: 'Later round ' + (i + 1), investor: s.investor * k, pool: s.pool * k, existing: s.existing * k, later: s.later * k + d });
    });
    var maxPost = p.exit * retention / p.target;
    return { post: post, own: own, effectivePre: p.pre - p.pool * post, retention: retention, exitOwn: exitOwn, proceeds: proceeds, moic: moic,
      irr: Math.pow(moic, 1 / p.years) - 1, stages: stages, maxPost: maxPost, maxPre: maxPost - p.inv, requiredOwn: p.inv / maxPost };
  }

  return { sum: sum, quantile: quantile, stats: stats, wacc: wacc, dcf: dcf, lbo: lbo, maxEntryMultiple: maxEntryMultiple, debt: debt, multiples: multiples, vc: vc };
});
