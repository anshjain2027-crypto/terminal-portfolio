const test = require('node:test'), assert = require('node:assert'), F = require('../js/finance.js');
globalThis.AJ = { finance: F }; require('../content/models.js');
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);
const c = AJ.buildCase();
const npv = (r, flows) => flows.reduce((s, f, t) => s + f / (1 + r) ** t, 0);

test('quartiles match Excel QUARTILE.INC', () => { near(F.quantile([1, 2, 3, 4], .25), 1.75); near(F.quantile([1, 2, 3, 4], .5), 2.5); near(F.quantile([4, 1, 3, 2], .75), 3.25); });

test('WACC', () => { const w = F.wacc({ rf: .07, beta: 1.2, erp: .06, kd: .1, dw: .25, tax: .25 }); near(w.ke, .142); near(w.wacc, .142 * .75 + .075 * .25); });

test('DCF collapses to a growing perpetuity when explicit growth equals terminal growth', () => {
  const p = { revenue: 1000, growth: .05, margin: .15, da: .03, capex: .04, nwc: .12, tax: .25, wacc: .12, g: .05, netDebt: 200 };
  const f1 = 1050 * .12 * .75 + 1050 * .03 - 1050 * .04 - 50 * .12, r = F.dcf(p);
  near(r.years[0].fcff, f1); near(r.ev, f1 / .07); near(r.equity, r.ev - 200); near(r.pvFcff + r.pvTv, r.ev);
});
test('DCF refuses WACC <= g', () => { assert.ok(F.dcf({ ...c.dcfIn, wacc: .05, g: .05 }).error); });
test('DCF moves the right way', () => { assert.ok(c.dcfLow.ev < c.dcf.ev && c.dcf.ev < c.dcfHigh.ev); });

test('LBO: sources equal uses, bridge reconciles, balances roll', () => {
  for (const p of [c.lboIn, { ...c.lboIn, sweep: 0 }, { ...c.lboIn, exitX: 7, growth: 0 }, { ...c.lboIn, senX: 0, subX: 0 }, { ...c.lboIn, margin: .13, years: 7 }]) {
    const r = F.lbo(p), b = r.bridge;
    near(r.sources.senior + r.sources.sub + r.sources.equity, r.total); near(r.uses.ev + r.uses.fees + r.uses.cash, r.total);
    near(r.equity + b.growth + b.multiple + b.deleveraging + b.fees, r.exitEquity, 1e-6);
    let cash = p.minCash;
    r.rows.forEach(y => { near(y.sen, y.senOpen - y.mandatory - y.sweep); cash += y.cfads - y.interest - y.mandatory - y.sweep; near(y.cash, cash); assert.ok(y.sen >= -1e-9); });
    near(npv(r.irr, [-r.equity, ...Array(p.years - 1).fill(0), r.exitEquity]), 0, 1e-6);
  }
});
test('LBO: first year by hand', () => {
  const y = c.lbo.rows[0], int = 375 * .1 + 150 * .13, tax = (165 - 33 - int) * .2517;
  near(y.interest, int); near(y.cfads, 165 - tax - 44 - 12); near(y.mandatory, 18.75); near(y.sweep, y.cfads - int - 18.75);
});
test('LBO: max entry multiple earns exactly the hurdle', () => { near(F.lbo({ ...c.lboIn, entryX: c.maxX }).irr, c.hurdle, 1e-6); });
test('LBO flags a cash shortfall', () => { assert.ok(F.lbo({ ...c.lboIn, senX: 5, subX: 2, margin: .1 }).shortfall); assert.ok(!c.lbo.shortfall); });

test('Debt schedule always amortises to zero; annuity payment is level', () => {
  for (const type of ['equal', 'annuity', 'bullet']) for (const sweep of [0, .5]) for (const grace of [0, 2]) {
    const r = F.debt({ amount: 500, rate: .1, years: 7, grace, cfads: 130, growth: .06, sweep, type });
    near(r.rows.at(-1).close, 0); near(F.sum(r.rows.map(x => x.principal + x.sweep)), 500);
  }
  const a = F.debt({ amount: 1000, rate: .1, years: 5, grace: 0, cfads: 400, growth: 0, sweep: 0, type: 'annuity' });
  a.rows.forEach(r => near(r.service, 263.7974808, 1e-6)); near(a.minDscr, 400 / 263.7974808, 1e-6);
  const e = F.debt({ amount: 1000, rate: .1, years: 5, grace: 0, cfads: 400, growth: 0, sweep: 0, type: 'equal' });
  near(e.interest, 300); near(e.wal, 3);
});

test('Multiples', () => {
  const r = F.multiples([{ mcap: 80, netDebt: 20, revenue: 50, ebitda: 10, pat: 5 }], { revenue: 100, ebitda: 20, pat: 8, netDebt: 30 });
  near(r.implied.evEbitda.mid, 200); near(r.implied.evRev.mid, 200); near(r.implied.pe.mid, 16 * 8 + 30);
});

test('VC round and VC method', () => {
  const r = F.vc({ inv: 20, pre: 80, pool: .1, later: [.2, .15], exit: 1000, years: 7, target: 10 });
  near(r.own, .2); near(r.exitOwn, .2 * .8 * .85); near(r.moic, 6.8); near(r.effectivePre, 70); near(r.maxPost, 68);
  r.stages.forEach(s => near(s.investor + s.pool + s.existing + s.later, 1));
  // Paying the VC-method post-money earns exactly the target multiple.
  near(F.vc({ inv: 20, pre: r.maxPre, pool: .1, later: [.2, .15], exit: 1000, years: 7, target: 10 }).moic, 10);
});

test('Statements made in the illustrative memo and simulator hold for the base case', () => {
  const r = c.lbo.rows, peers = c.comps.evEbitda, deals = c.precedents.evEbitda, x = AJ.content.models.lbo.entryX;
  assert.ok(c.lbo.irr < c.hurdle && c.maxX < x);                                             // ask is below the hurdle
  assert.ok(c.dcf.ev < c.askEv && c.askEv < c.comps.implied.evEbitda.mid);                   // ask sits between DCF and comps midpoints
  assert.ok(c.maxX * c.ebitda < Math.min(c.comps.implied.evEbitda.low, c.precedents.implied.evEbitda.low));
  assert.ok(x < peers.median && x < deals.median && c.lbo.bridge.multiple === 0);
  assert.ok(r.every(y => y.debt < y.senOpen + y.subOpen) && r.every(y => y.dscr >= r[0].dscr)); // delevers each year; year 1 is thinnest
  assert.ok(c.down.moic > 1 && c.down.moic < 1.3 && c.down.minDscr > 1 && c.down.minDscr < 1.1 && !c.down.shortfall);
});
