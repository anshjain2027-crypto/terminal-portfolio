/* The sums behind the Deal Game. A small buyout model for a fictional company, ₹ Cr. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else { root.AJ = root.AJ || {}; root.AJ.dealMath = make(); }
})(this, function () {
  'use strict';
  var K = { reported: 100, actual: 88, growth: 0.10, rate: 0.10, tax: 0.25, da: 15, reinvest: 0.20, dealCost: 8, claim: 30, deferred: 30, covenant: 3.5, minPrice: 720, minPriceKnown: 650, invest: 20,
    hit: { discount: 0.08, invest: 0.03, wait: 0.15 } };
  /* What the seller accepts falls once you can show that earnings are overstated. */
  function reserve(d) { return d.checks.qoe ? K.minPriceKnown : K.minPrice; }
  function known(d) { return d.checks.qoe ? K.actual : K.reported; }
  /* An earn-out holds back part of the price. It is never paid, because the top customer does leave. */
  function entry(d) {
    var debt = d.debtX * known(d), paid = d.price - (d.protect === 'earn' ? K.deferred : 0);
    return { debt: debt, paid: paid, costs: K.dealCost + d.wasted, equity: paid + K.dealCost + d.wasted - debt };
  }
  /* Runs the company to a given year. Negative debt means surplus cash. */
  function run(d, year) {
    var e = entry(d), ebitda = K.actual, debt = e.debt, flows = [-e.equity], topUp = 0, y, cash, need;
    for (y = 1; y <= year; y++) {
      ebitda *= 1 + K.growth;
      if (y === 2) ebitda *= 1 - K.hit[d.event];
      var interest = Math.max(debt, 0) * K.rate;
      cash = ebitda - interest - Math.max(0, ebitda - K.da - interest) * K.tax - ebitda * K.reinvest;
      if (y === 1 && d.protect !== 'tax') cash -= K.claim;
      if (y === 2 && d.event === 'invest') cash -= K.invest;
      debt -= cash; flows[y] = 0;
      /* Lenders test debt to EBITDA in year 2. A breach means the fund puts in more equity. */
      if (y === 2) { need = debt - K.covenant * ebitda; if (need > 0) { topUp = need; debt -= need; flows[y] = -need; } }
    }
    return { ebitda: ebitda, debt: debt, topUp: topUp, flows: flows, entry: e };
  }
  function irr(flows) {
    var npv = function (r) { return flows.reduce(function (s, c, i) { return s + c / Math.pow(1 + r, i); }, 0); }, lo = -0.99, hi = 5, i, m;
    if (!(npv(lo) > 0 && npv(hi) < 0)) return null;
    for (i = 0; i < 100; i++) { m = (lo + hi) / 2; if (npv(m) > 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function sell(d, year, multiple) {
    var r = run(d, year), out = Math.max(0, r.ebitda * multiple - r.debt), put = r.entry.equity + r.topUp, flows = r.flows.slice();
    flows[year] += out;
    return { value: r.ebitda * multiple, debt: r.debt, ebitda: r.ebitda, topUp: r.topUp, put: put, out: out, moic: out / put, irr: out > 0 ? irr(flows) : -1, entry: r.entry };
  }
  return { K: K, reserve: reserve, known: known, entry: entry, run: run, irr: irr, sell: sell };
});
