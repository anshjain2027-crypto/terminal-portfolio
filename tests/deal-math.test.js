const test = require('node:test'), assert = require('node:assert'), M = require('../js/deal-math.js');
const deal = o => Object.assign({ wasted: 0, checks: { qoe: true, tax: true, customer: true }, price: 650, debtX: 3, protect: 'tax', event: 'invest' }, o);
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('IRR matches known cases', () => { near(M.irr([-100, 0, 0, 172.8]), 0.2); near(M.irr([-100, 110]), 0.1); assert.equal(M.irr([-100, 0]), null); });
test('sources equal uses', () => { const e = M.entry(deal({ wasted: 3 })); near(e.debt + e.equity, e.paid + e.costs); near(e.debt, 264); near(e.equity, 650 + 11 - 264); });
test('year 1 cash flow by hand', () => {
  const r = M.run(deal(), 1);
  near(r.ebitda, 96.8); near(r.debt, 264 - (96.8 - 26.4 - 0.25 * (96.8 - 15 - 26.4) - 19.36));
});
test('IRR agrees with the money multiple when there are no extra cash flows', () => { const s = M.sell(deal(), 5, 8.5); near(Math.pow(s.moic, 1 / 5) - 1, s.irr); });
test('good play beats 20% and poor play does not', () => {
  assert.ok(M.sell(deal(), 3, 8.5).irr > 0.2);
  assert.ok(M.sell(deal({ checks: {}, price: 900, protect: 'none', event: 'wait' }), 3, 8).irr < 0.05);
});
test('each better choice improves the return', () => {
  const v = o => M.sell(deal(o), 4, 8.5).irr;
  assert.ok(v() > v({ price: 750 })); assert.ok(v() > v({ protect: 'none' })); assert.ok(v({ protect: 'earn' }) > v({ protect: 'none' }));
  assert.ok(v() > v({ event: 'wait' })); assert.ok(v() > v({ wasted: 6 }));
});
test('heavy debt breaches the lenders’ limit, moderate debt does not', () => { assert.ok(M.run(deal({ debtX: 4.5, event: 'wait', protect: 'none' }), 2).topUp > 0); assert.equal(M.run(deal(), 2).topUp, 0); });
test('every combination gives usable numbers', () => {
  for (const price of [650, 900]) for (const debtX of [2, 3, 4.5]) for (const protect of ['none', 'tax', 'earn']) for (const event of ['discount', 'invest', 'wait']) for (const y of [3, 4, 5]) for (const m of [7.5, 9.5]) {
    const s = M.sell(deal({ price, debtX, protect, event }), y, m);
    assert.ok(s.put > 0 && isFinite(s.moic) && isFinite(s.irr)); assert.ok((s.irr > 0) === (s.moic > 1));
  }
});
