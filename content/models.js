/* Inputs for the Financial Models section. EVERY FIGURE HERE IS ILLUSTRATIVE.
   "Project Atlas" is hypothetical, and so are the peers and transactions. The IC memo and Deal Simulator read the same
   numbers, so changing them here updates all three.
   Percentages are written as whole numbers (12 = 12%). Money is ₹ Cr. */
(function (root) {
  var AJ = root.AJ = root.AJ || {};
  AJ.content = AJ.content || {};
  AJ.content.models = {
    company: { name: 'Project Atlas', revenue: 1000, margin: 15, pat: 75, netDebt: 200 },
    operating: { growth: 10, da: 3, capex: 4, nwc: 12, tax: 25.17 },
    capital: { rf: 6.8, beta: 1.0, erp: 6.5, kd: 9.5, dw: 20, g: 5 },
    lbo: { entryX: 9, senX: 2.5, subX: 1, senR: 10, subR: 13, amort: 5, sweep: 100, fee: 2, minCash: 20, exitX: 9, years: 5, hurdle: 20 },
    downside: { growth: 5, margin: 13, exitX: 8 },
    peers: [
      { name: 'Peer A', mcap: 2400, netDebt: 300, revenue: 2100, ebitda: 290, pat: 150 },
      { name: 'Peer B', mcap: 3600, netDebt: -100, revenue: 2900, ebitda: 340, pat: 205 },
      { name: 'Peer C', mcap: 1250, netDebt: 250, revenue: 1400, ebitda: 165, pat: 74 },
      { name: 'Peer D', mcap: 5200, netDebt: 400, revenue: 3900, ebitda: 490, pat: 290 },
      { name: 'Peer E', mcap: 900, netDebt: 180, revenue: 1050, ebitda: 130, pat: 58 },
      { name: 'Peer F', mcap: 2900, netDebt: 150, revenue: 2200, ebitda: 300, pat: 168 }
    ],
    deals: [
      { name: 'Deal 1', year: 'FY26', stake: 100, ev: 1850, revenue: 1350, ebitda: 170 },
      { name: 'Deal 2', year: 'FY25', stake: 74, ev: 940, revenue: 700, ebitda: 92 },
      { name: 'Deal 3', year: 'FY25', stake: 100, ev: 3100, revenue: 2100, ebitda: 262 },
      { name: 'Deal 4', year: 'FY24', stake: 60, ev: 1420, revenue: 1180, ebitda: 136 },
      { name: 'Deal 5', year: 'FY23', stake: 51, ev: 680, revenue: 610, ebitda: 70 },
      { name: 'Deal 6', year: 'FY24', stake: 26, ev: 1100, revenue: 980, ebitda: 131, off: true }
    ],
    vc: { inv: 20, pre: 80, pool: 10, r1: 20, r2: 15, exit: 1000, years: 7, target: 10 },
    debt: { amount: 500, rate: 10, years: 7, grace: 1, cfads: 130, growth: 6, sweep: 0, type: 'equal' }
  };

  /* Base-case results shared by the models overview, IC memo and Deal Simulator. */
  AJ.buildCase = function () {
    var F = AJ.finance, c = AJ.content.models, o = c.operating, k = c.capital, l = c.lbo, x = function (v) { return v / 100; };
    var ops = { revenue: c.company.revenue, margin: x(c.company.margin), growth: x(o.growth), da: x(o.da), capex: x(o.capex), nwc: x(o.nwc), tax: x(o.tax), netDebt: c.company.netDebt };
    var w = F.wacc({ rf: x(k.rf), beta: k.beta, erp: x(k.erp), kd: x(k.kd), dw: x(k.dw), tax: ops.tax });
    var dcfIn = Object.assign({ wacc: w.wacc, g: x(k.g) }, ops);
    var lboIn = Object.assign({}, ops, { margin0: ops.margin, entryX: l.entryX, senX: l.senX, subX: l.subX, senR: x(l.senR), subR: x(l.subR), amort: x(l.amort), sweep: x(l.sweep), fee: x(l.fee), minCash: l.minCash, exitX: l.exitX, years: l.years });
    var ebitda = ops.revenue * ops.margin, target = { revenue: ops.revenue, ebitda: ebitda, pat: c.company.pat, netDebt: c.company.netDebt };
    var on = function (r) { return !r.off; }, hurdle = x(l.hurdle);
    var hi = F.dcf(Object.assign({}, dcfIn, { wacc: w.wacc - 0.01 })), lo = F.dcf(Object.assign({}, dcfIn, { wacc: w.wacc + 0.01 }));
    var out = { ebitda: ebitda, target: target, wacc: w, dcfIn: dcfIn, lboIn: lboIn, hurdle: hurdle, dcf: F.dcf(dcfIn), dcfLow: lo, dcfHigh: hi, lbo: F.lbo(lboIn),
      comps: F.multiples(c.peers.filter(on), target), precedents: F.multiples(c.deals.filter(on), target),
      down: F.lbo(Object.assign({}, lboIn, { growth: x(c.downside.growth), margin: x(c.downside.margin), exitX: c.downside.exitX })),
      maxX: F.maxEntryMultiple(lboIn, hurdle), maxX25: F.maxEntryMultiple(lboIn, hurdle + 0.05) };
    out.askEv = l.entryX * ebitda;
    out.field = [
      { name: 'DCF', note: 'WACC ± 1 point', low: lo.ev, mid: out.dcf.ev, high: hi.ev },
      { name: 'Trading comparables', note: 'EV/EBITDA, 25th to 75th percentile', low: out.comps.implied.evEbitda.low, mid: out.comps.implied.evEbitda.mid, high: out.comps.implied.evEbitda.high },
      { name: 'Precedent transactions', note: 'EV/EBITDA, 25th to 75th percentile', low: out.precedents.implied.evEbitda.low, mid: out.precedents.implied.evEbitda.mid, high: out.precedents.implied.evEbitda.high },
      { name: 'LBO ability to pay', note: (l.hurdle + 5) + '% to ' + l.hurdle + '% IRR', low: out.maxX25 * ebitda, high: out.maxX * ebitda }
    ];
    return out;
  };
})(typeof self !== 'undefined' ? self : globalThis);
