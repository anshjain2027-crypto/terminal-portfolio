/* Financial Models: one definition per model. Inputs are drawn from `fields`; `run` returns the results as HTML and draws charts.
   To add a model: append an entry with id, cmd, title, blurb, fields, defaults, run and method. Put its maths in js/finance.js. */
(function (AJ) {
  'use strict';
  var U = AJ.ui, F = AJ.finance, f = U.f, esc = U.esc, map = U.map, M = AJ.content.models, x = function (v) { return v / 100; };
  function outs(a) { return '<div class="outs">' + map(a, function (o) { return '<div><span>' + esc(o[0]) + '</span><b class="num">' + esc(o[1]) + '</b></div>'; }) + '</div>'; }
  function chart(id) { return '<div class="chart" id="' + id + '"></div>'; }
  function err(m) { return '<p class="err" role="alert">' + esc(m) + '</p>'; }
  function pct(v) { return +(v * 100).toFixed(2) + '%'; }
  var years = function (rows) { return rows.map(function (r) { return 'Year ' + r.t; }); };
  var pick = function (rows, name, fn) { return [name].concat(rows.map(fn)); };

  var OPS = [['growth', 'Revenue growth', '%', -20, 50, 1], ['margin', 'EBITDA margin', '%', 1, 60, .5], ['da', 'D&A, of revenue', '%', 0, 20, .5], ['capex', 'Capex, of revenue', '%', 0, 30, .5], ['nwc', 'Working capital, of added revenue', '%', -30, 60, 1], ['tax', 'Tax rate', '%', 0, 45, .5]];
  function ops(v) { return { revenue: v.revenue, growth: x(v.growth), margin: x(v.margin), da: x(v.da), capex: x(v.capex), nwc: x(v.nwc), tax: x(v.tax), netDebt: v.netDebt }; }
  function target(v) { return { revenue: v.revenue, ebitda: v.ebitda, pat: v.pat, netDebt: v.netDebt }; }

  /* Comparables and precedents share one screen: a table with include/exclude, quartiles and implied value. */
  function multiplesModel(o) {
    return Object.assign({
      fields: [['Target company (₹ Cr)', [['revenue', 'LTM revenue', '', 1, 1e6, 50], ['ebitda', 'LTM EBITDA', '', .1, 1e6, 10]].concat(o.pe ? [['pat', 'LTM net profit', '', .1, 1e6, 5]] : [], [['netDebt', 'Net debt', '', -1e6, 1e6, 10]])]],
      defaults: { revenue: M.company.revenue, ebitda: M.company.revenue * x(M.company.margin), pat: M.company.pat, netDebt: M.company.netDebt },
      state: { off: M[o.data].map(function (r) { return !!r.off; }) },
      run: function (v, root) {
        var self = this, rows = M[o.data], on = rows.filter(function (r, i) { return !self.state.off[i]; });
        var tbl = '<div class="tw" tabindex="0" role="region" aria-label="' + o.set + '"><table><thead><tr>' + map(o.head, function (h) { return '<th scope="col">' + h + '</th>'; }) + '</tr></thead><tbody>' + map(rows, function (r, i) {
          return '<tr' + (self.state.off[i] ? ' class="off"' : '') + '><td><label><input type="checkbox" data-row="' + i + '"' + (self.state.off[i] ? '' : ' checked') + '> ' + esc(r.name) + '</label></td>' + map(o.cells(r), function (c) { return '<td>' + esc(c) + '</td>'; }) + '</tr>'; }) + '</tbody></table></div><p class="cap">' + o.note + '</p>';
        if (on.length < 3) return err('Keep at least three rows selected. Quartiles on fewer than that are not meaningful.') + U.panel(o.set, tbl, 'Illustrative data');
        var r = F.multiples(on, target(v)), sets = [['EV / EBITDA', r.evEbitda, r.implied.evEbitda], ['EV / Revenue', r.evRev, r.implied.evRev]].concat(o.pe ? [['P / E', r.pe, r.implied.pe]] : []), i = r.implied.evEbitda;
        return { html: outs([['Implied EV at median EV/EBITDA', '₹' + f.n(i.mid) + ' Cr'], ['Interquartile range', f.n(i.low) + ' – ' + f.n(i.high)], ['Implied equity value', '₹' + f.n(i.mid - v.netDebt) + ' Cr'], ['Median EV/EBITDA', f.x(r.evEbitda.median)]]) +
          U.panel(o.set, tbl, 'Illustrative data') + U.panel('Multiple statistics', U.table({ head: ['Multiple', 'Minimum', '25th percentile', 'Median', 'Mean', '75th percentile', 'Maximum'], rows: sets.map(function (s) { var k = s[1], q = f.x2; return [s[0], q(k.min), q(k.q1), q(k.median), q(k.mean), q(k.q3), q(k.max)]; }) })) +
          U.panel('Implied enterprise value, ₹ Cr', chart('c1') + '<p class="cap">Bars run from the 25th to the 75th percentile. The dark mark is the median.' + (o.pe ? ' P/E gives equity value, so net debt is added back.' : '') + '</p>'),
          after: function () { U.draw(root.querySelector('#c1'), 'field', { rows: sets.map(function (s) { return { name: s[0], note: '25th to 75th percentile', low: s[2].low, mid: s[2].mid, high: s[2].high }; }), label: 'Implied enterprise value by multiple' }); } };
      }
    }, o);
  }

  var LIST = [
    {
      id: 'dcf', cmd: 'DCF', title: 'Discounted cash flow', blurb: 'Five-year projections, WACC build-up, terminal value and sensitivity analysis.',
      defaults: Object.assign({ revenue: M.company.revenue, margin: M.company.margin, netDebt: M.company.netDebt }, M.operating, M.capital),
      fields: [['Operating forecast', [['revenue', 'LTM revenue, ₹ Cr', '', 1, 1e6, 50]].concat(OPS)], ['Discount rate', [['rf', 'Risk-free rate', '%', 0, 20, .1], ['beta', 'Equity beta', 'x', 0, 3, .05], ['erp', 'Equity risk premium', '%', 0, 20, .25], ['kd', 'Pre-tax cost of debt', '%', 0, 30, .25], ['dw', 'Debt in capital structure', '%', 0, 90, 5]]], ['Terminal value and bridge', [['g', 'Terminal growth', '%', -2, 10, .25], ['netDebt', 'Net debt, ₹ Cr', '', -1e6, 1e6, 10]]]],
      run: function (v, root) {
        var w = F.wacc({ rf: x(v.rf), beta: v.beta, erp: x(v.erp), kd: x(v.kd), dw: x(v.dw), tax: x(v.tax) }), p = Object.assign(ops(v), { wacc: w.wacc, g: x(v.g) }), r = F.dcf(p);
        if (r.error) return err('WACC is ' + f.p(w.wacc) + ' and terminal growth is ' + f.p(p.g) + '. ' + r.error);
        var Y = r.years.concat(r.terminal), col = function (n, fn) { return pick(Y, n, fn); };
        return { html: outs([['Enterprise value', '₹' + f.n(r.ev) + ' Cr'], ['Equity value', '₹' + f.n(r.equity) + ' Cr'], ['EV / LTM EBITDA', f.x(r.evEbitda)], ['WACC', f.p(w.wacc)], ['Terminal value share', f.p0(r.tvShare)]]) +
          U.panel('Free cash flow, ₹ Cr', U.table({ head: ['₹ Cr'].concat(years(r.years), 'Terminal'), rows: [
            col('Revenue', function (y) { return f.n(y.rev); }), col('*EBITDA', function (y) { return f.n1(y.ebitda); }), col('Less: D&A', function (y) { return f.n1(-y.da); }), col('EBIT', function (y) { return f.n1(y.ebit); }), col('Less: tax on EBIT', function (y) { return f.n1(-y.tax); }), col('Add: D&A', function (y) { return f.n1(y.da); }), col('Less: capex', function (y) { return f.n1(-y.capex); }), col('Less: increase in working capital', function (y) { return f.n1(-y.dNwc); }), col('*Free cash flow to firm', function (y) { return f.n1(y.fcff); }),
            col('Discount factor', function (y) { return y.df ? y.df.toFixed(3) : ''; }), col('Present value', function (y) { return y.df ? f.n1(y.pv) : ''; })] })) +
          U.panel('Sensitivity', U.sens({ title: 'Enterprise value, ₹ Cr', rowName: 'WACC', colName: 'terminal growth', rows: U.around(w.wacc, .01), cols: U.around(p.g, .005), rowFmt: f.p, colFmt: f.p, cell: function (a, b) { var q = F.dcf(Object.assign({}, p, { wacc: a, g: b })); return q.error ? 'n/a' : f.n(q.ev); } })) +
          U.panel('From cash flows to equity, ₹ Cr', chart('c1') + '<p class="cap">The terminal value implies ' + f.x(r.impliedExit) + ' year-5 EBITDA. Compare that with peer multiples before relying on it.</p>'),
          after: function () { U.draw(root.querySelector('#c1'), 'bridge', { label: 'Bridge from present value of cash flows to equity value', steps: [['Present value of years 1 to 5', r.pvFcff], ['Present value of terminal value', r.pvTv], ['Enterprise value', r.ev, 1], ['Less: net debt', -v.netDebt], ['Equity value', r.equity, 1]] }); } };
      },
      method: ['The model forecasts free cash flow to the firm for five years, discounts it at the weighted average cost of capital, and adds a terminal value.', { formula: 'FCFF = EBIT × (1 − tax) + D&A − capex − increase in working capital\nCost of equity = risk-free rate + beta × equity risk premium\nTerminal value = terminal-year FCFF ÷ (WACC − g)' }, { list: ['The terminal year is rebuilt at the terminal growth rate, so working capital investment falls with growth.', 'Cash flows are discounted at year end.', 'Growth and margins are held level across the five years. A real model would vary them by year and build revenue bottom-up.', 'No tax credit is taken when EBIT is negative.'] }]
    },
    {
      id: 'lbo', cmd: 'LBO', title: 'Leveraged buyout', blurb: 'Sources and uses, two debt tranches, mandatory repayment, cash sweep, exit, IRR and MOIC.',
      defaults: Object.assign({ revenue: M.company.revenue, margin: M.company.margin, margin0: M.company.margin }, M.operating, M.lbo),
      fields: [['Entry', [['revenue', 'LTM revenue, ₹ Cr', '', 1, 1e6, 50], ['margin0', 'LTM EBITDA margin', '%', 1, 60, .5], ['entryX', 'Entry EV/EBITDA', 'x', 1, 40, .5], ['fee', 'Fees, of EV', '%', 0, 10, .25], ['minCash', 'Minimum cash, ₹ Cr', '', 0, 1e5, 5]]], ['Debt', [['senX', 'Senior debt / EBITDA', 'x', 0, 10, .25], ['senR', 'Senior interest', '%', 0, 30, .25], ['amort', 'Senior repayment a year', '%', 0, 100, 1], ['sweep', 'Cash sweep', '%', 0, 100, 10], ['subX', 'Subordinated / EBITDA', 'x', 0, 6, .25], ['subR', 'Subordinated interest', '%', 0, 35, .25]]], ['Operations', OPS], ['Exit', [['exitX', 'Exit EV/EBITDA', 'x', 1, 40, .5], ['years', 'Holding period, years', '', 3, 10, 1]]]],
      run: function (v, root) {
        var p = Object.assign(ops(v), { margin0: x(v.margin0), entryX: v.entryX, senX: v.senX, subX: v.subX, senR: x(v.senR), subR: x(v.subR), amort: x(v.amort), sweep: x(v.sweep), fee: x(v.fee), minCash: v.minCash, exitX: v.exitX, years: Math.round(v.years) }), r = F.lbo(p);
        if (r.error) return err(r.error);
        var s = r.sources, u = r.uses, tot = r.total, R = r.rows, col = function (n, fn) { return pick(R, n, fn); }, shr = function (a) { return f.p(a / tot); }, cell = function (o) { var q = F.lbo(Object.assign({}, p, o)); return q.error ? 'n/a' : q.irr <= -1 ? 'Loss' : f.p(q.irr); };
        return { html: (r.shortfall ? err('Cash runs out in at least one year, so this structure would need more equity or a revolving facility. Treat the returns below as indicative only.') : '') +
          outs([['Sponsor IRR', r.irr <= -1 ? 'Total loss' : f.p(r.irr)], ['MOIC', f.x2(r.moic)], ['Equity invested', '₹' + f.n(r.equity) + ' Cr'], ['Exit equity', '₹' + f.n(r.exitEquity) + ' Cr'], ['Minimum DSCR', f.x2(r.minDscr)]]) +
          U.panel('Sources and uses, ₹ Cr', '<div class="grid2" style="margin:0">' + U.table({ head: ['Sources', '₹ Cr', 'Share', 'x EBITDA'], rows: [['Senior debt', f.n(s.senior), shr(s.senior), f.x(s.senior / r.ltm)], ['Subordinated debt', f.n(s.sub), shr(s.sub), f.x(s.sub / r.ltm)], ['Sponsor equity', f.n(s.equity), shr(s.equity), f.x(s.equity / r.ltm)], ['*Total', f.n(tot), '100.0%', f.x(tot / r.ltm)]] }) + U.table({ head: ['Uses', '₹ Cr', 'Share', 'x EBITDA'], rows: [['Enterprise value', f.n(u.ev), shr(u.ev), f.x(u.ev / r.ltm)], ['Transaction fees', f.n(u.fees), shr(u.fees), f.x(u.fees / r.ltm)], ['Cash to balance sheet', f.n(u.cash), shr(u.cash), f.x(u.cash / r.ltm)], ['*Total', f.n(tot), '100.0%', f.x(tot / r.ltm)]] }) + '</div>') +
          U.panel('Cash flow and debt schedule, ₹ Cr', U.table({ head: ['₹ Cr'].concat(years(R)), rows: [
            col('*EBITDA', function (y) { return f.n1(y.ebitda); }), col('Less: tax', function (y) { return f.n1(-y.tax); }), col('Less: capex', function (y) { return f.n1(-y.capex); }), col('Less: increase in working capital', function (y) { return f.n1(-y.dNwc); }), col('*Cash available for debt service', function (y) { return f.n1(y.cfads); }), col('Less: interest', function (y) { return f.n1(-y.interest); }), col('Less: mandatory repayment', function (y) { return f.n1(-y.mandatory); }), col('Less: cash sweep', function (y) { return f.n1(-y.sweep); }),
            col('Closing senior debt', function (y) { return f.n1(y.sen); }), col('Closing subordinated debt', function (y) { return f.n1(y.sub); }), col('Closing cash', function (y) { return f.n1(y.cash); }), col('Net debt / EBITDA', function (y) { return f.x(y.leverage); }), col('DSCR', function (y) { return isFinite(y.dscr) ? f.x2(y.dscr) : 'No debt'; })] })) +
          U.panel('Where the return comes from, ₹ Cr', chart('c1')) +
          U.panel('Sensitivity', U.sens({ title: 'IRR', rowName: 'entry multiple', colName: 'exit multiple', rows: U.around(p.entryX, .5), cols: U.around(p.exitX, .5), rowFmt: f.x, colFmt: f.x, cell: function (a, b) { return a <= 0 || b <= 0 ? 'n/a' : cell({ entryX: a, exitX: b }); } }) + '<div style="height:18px"></div>' + U.sens({ title: 'IRR', rowName: 'revenue growth', colName: 'EBITDA margin', rows: U.around(p.growth, .02), cols: U.around(p.margin, .01), rowFmt: f.p, colFmt: f.p, cell: function (a, b) { return b <= 0 ? 'n/a' : cell({ growth: a, margin: b }); } })),
          after: function () { var b = r.bridge; U.draw(root.querySelector('#c1'), 'bridge', { label: 'Bridge from entry equity to exit equity', steps: [['Equity invested', r.equity, 1], ['EBITDA growth', b.growth], ['Change in multiple', b.multiple], ['Net debt reduction', b.deleveraging], ['Transaction fees', b.fees], ['Exit equity', r.exitEquity, 1]] }); } };
      },
      method: ['The buyer acquires the company free of cash and debt, funds it with two tranches of debt plus equity, and repays senior debt from operating cash flow until exit.', { formula: 'Sponsor equity = EV + fees + minimum cash − debt\nExit equity = exit multiple × final-year EBITDA − net debt\nMOIC = exit equity ÷ equity invested     IRR = MOIC^(1 ÷ years) − 1' }, { list: ['Interest is charged on opening balances, which avoids a circular reference.', 'Mandatory repayment is a share of the original senior loan. The sweep then applies to cash above the minimum balance.', 'Subordinated debt pays cash interest and is repaid at exit.', 'There are no interim dividends, so IRR follows directly from MOIC. Exit costs, management incentives and limits on interest deductibility are left out.'] }]
    },
    multiplesModel({
      id: 'comps', cmd: 'COMPS', title: 'Comparable company analysis', blurb: 'Trading multiples for a peer set, quartile statistics and implied value.', data: 'peers', pe: true, set: 'Peer set',
      head: ['Company', 'Market cap', 'Net debt', 'EV', 'Revenue', 'EBITDA', 'EBITDA margin', 'EV/Revenue', 'EV/EBITDA', 'P/E'],
      cells: function (r) { var ev = r.mcap + r.netDebt; return [f.n(r.mcap), f.n(r.netDebt), f.n(ev), f.n(r.revenue), f.n(r.ebitda), f.p(r.ebitda / r.revenue), f.x2(ev / r.revenue), f.x(ev / r.ebitda), f.x(r.mcap / r.pat)]; },
      note: '₹ Cr. Hypothetical peers. Untick a company to exclude it and see how much the result depends on it.',
      method: ['Listed peers show what investors pay today for similar businesses. Each peer’s enterprise value is divided by its trailing revenue and EBITDA, and the resulting range is applied to the target.', { formula: 'EV = market capitalisation + net debt\nImplied EV = peer multiple × target metric\nImplied EV from P/E = P/E × net profit + net debt' }, { list: ['The range uses the 25th to 75th percentile, so one outlier does not set the answer.', 'Quartiles use the inclusive method, the same as QUARTILE.INC in Excel.', 'Trading multiples reflect minority stakes and carry no control premium.', 'In practice, peers need adjusting for size, growth, accounting policy and one-off items before the multiples are compared.'] }]
    }),
    multiplesModel({
      id: 'precedents', cmd: 'PRECEDENTS', title: 'Precedent transaction analysis', blurb: 'Multiples paid in past deals, with control and minority stakes kept apart.', data: 'deals', set: 'Transactions',
      head: ['Transaction', 'Year', 'Stake', 'EV (100%)', 'LTM revenue', 'LTM EBITDA', 'EV/Revenue', 'EV/EBITDA'],
      cells: function (r) { return [r.year, r.stake + '%', f.n(r.ev), f.n(r.revenue), f.n(r.ebitda), f.x2(r.ev / r.revenue), f.x(r.ev / r.ebitda)]; },
      note: '₹ Cr. Hypothetical transactions. Deal 6 is a minority stake, so it starts excluded from a control valuation.',
      method: ['Past transactions show what buyers have paid for control of similar businesses. Enterprise value is stated for 100% of the company, whatever stake changed hands.', { formula: 'EV (100%) = price paid ÷ stake acquired + net debt\nImplied EV = transaction multiple × target metric' }, { list: ['Control deals usually include a premium for synergies and control, so this range tends to sit above trading comparables.', 'Minority deals are left out by default because they answer a different question.', 'Older deals reflect older market conditions. Check the dates before relying on the median.'] }]
    }),
    {
      id: 'vc', cmd: 'VC', title: 'Venture capital valuation', blurb: 'Pre- and post-money, ownership, dilution across rounds and investor returns.',
      defaults: M.vc,
      fields: [['This round', [['inv', 'Investment, ₹ Cr', '', .1, 1e5, 1], ['pre', 'Pre-money, ₹ Cr', '', .1, 1e6, 5], ['pool', 'Option pool after round', '%', 0, 40, 1]]], ['Later rounds', [['r1', 'Dilution, next round', '%', 0, 60, 1], ['r2', 'Dilution, round after', '%', 0, 60, 1]]], ['Exit', [['exit', 'Exit equity value, ₹ Cr', '', 1, 1e7, 100], ['years', 'Years to exit', '', 1, 15, 1], ['target', 'Target MOIC', 'x', 1, 100, 1]]]],
      run: function (v, root) {
        var p = { inv: v.inv, pre: v.pre, pool: x(v.pool), later: [x(v.r1), x(v.r2)], exit: v.exit, years: v.years, target: v.target }, r = F.vc(p);
        if (r.error) return err(r.error);
        var ok = r.maxPre > 0;
        return { html: outs([['Post-money', '₹' + f.n1(r.post) + ' Cr'], ['Ownership at entry', f.p(r.own)], ['Ownership at exit', f.p(r.exitOwn)], ['MOIC', f.x(r.moic)], ['IRR', f.p(r.irr)]]) +
          U.panel('Ownership by round', U.table({ head: ['Holder'].concat(r.stages.map(function (s) { return s.name; })), rows: [['This investor', 'investor'], ['Founders and existing holders', 'existing'], ['Option pool', 'pool'], ['Later investors', 'later']].map(function (h) { return [h[0]].concat(r.stages.map(function (s) { return f.p(s[h[1]]); })); }).concat([['*Total'].concat(r.stages.map(function () { return '100.0%'; }))]) }) + '<div style="height:16px"></div><p class="label">Investor ownership</p>' + chart('c1')) +
          U.panel('VC method: the most this round can be worth', '<p>' + (ok ? 'To earn ' + f.x(v.target) + ' on a ₹' + f.n(v.exit) + ' Cr exit after later dilution, post-money cannot exceed ₹' + f.n1(r.maxPost) + ' Cr. That is a pre-money of ₹' + f.n1(r.maxPre) + ' Cr and a stake of ' + f.p(r.requiredOwn) + '.' : 'No positive pre-money valuation reaches ' + f.x(v.target) + ' with this exit value and dilution.') + '</p>' + (ok ? '<p class="dim" style="margin-top:8px">The round as entered is priced ' + (r.post > r.maxPost + 1e-9 ? 'above' : 'at or below') + ' that limit.</p>' : '')) +
          U.panel('Sensitivity', U.sens({ title: 'MOIC', rowName: 'exit equity value, ₹ Cr', colName: 'pre-money, ₹ Cr', rows: [.25, .5, 1, 1.5, 2].map(function (k) { return v.exit * k; }), cols: [.6, .8, 1, 1.2, 1.4].map(function (k) { return v.pre * k; }), rowFmt: f.n, colFmt: f.n, cell: function (a, b) { var q = F.vc(Object.assign({}, p, { exit: a, pre: b })); return q.error ? 'n/a' : f.x(q.moic); } })) +
          '<p class="cap">After setting aside the option pool, existing holders are left with an effective pre-money of ₹' + f.n1(r.effectivePre) + ' Cr.</p>',
          after: function () { U.draw(root.querySelector('#c1'), 'columns', { label: 'Investor ownership by round', rows: r.stages.map(function (s) { return [s.name, s.investor]; }), fmt: f.p, axis: f.p0 }); } };
      },
      method: ['The first part prices the round and follows ownership to exit. The second works backwards from the exit to the highest valuation that still earns the target return.', { formula: 'Post-money = pre-money + investment     Ownership = investment ÷ post-money\nExit ownership = ownership × (1 − dilution 1) × (1 − dilution 2)\nMaximum post-money = exit value × retention ÷ target MOIC' }, { list: ['The option pool is created before the investment, so it dilutes founders and existing holders only.', 'The investor does not take part in later rounds.', 'Proceeds are pro rata. Liquidation preferences would raise investor proceeds in a low exit and are not modelled.', 'Most early-stage outcomes are losses, so a target multiple has to cover the whole portfolio and not just this company.'] }]
    },
    {
      id: 'debt', cmd: 'DEBT', title: 'Debt repayment schedule', blurb: 'Equal, annuity or bullet repayment, with grace period, cash sweep and debt service cover.',
      defaults: M.debt,
      fields: [['Loan', [['amount', 'Loan amount, ₹ Cr', '', 1, 1e6, 25], ['rate', 'Interest rate', '%', 0, 30, .25], ['years', 'Tenor, years', '', 2, 20, 1], ['grace', 'Interest-only years', '', 0, 10, 1], ['type', 'Repayment', 'select', [['equal', 'Equal principal'], ['annuity', 'Annuity'], ['bullet', 'Bullet']]]]], ['Cash flow', [['cfads', 'Year 1 cash for debt service', '', 0, 1e6, 10], ['growth', 'Annual growth', '%', -30, 50, 1], ['sweep', 'Sweep of excess cash', '%', 0, 100, 10]]]],
      run: function (v, root) {
        var n = Math.round(v.years), g = Math.round(v.grace);
        if (g >= n) return err('The interest-only period must be shorter than the loan tenor.');
        var p = { amount: v.amount, rate: x(v.rate), years: n, grace: g, type: v.type, cfads: v.cfads, growth: x(v.growth), sweep: x(v.sweep) }, r = F.debt(p), R = r.rows, min = function (o) { return f.x2(F.debt(Object.assign({}, p, o)).minDscr); };
        return { html: (r.minDscr < 1 ? err('Debt service cover falls below 1.00x, so cash flow does not cover scheduled payments in every year.') : '') +
          outs([['Minimum DSCR', f.x2(r.minDscr)], ['Average DSCR', f.x2(r.avgDscr)], ['Total interest', '₹' + f.n(r.interest) + ' Cr'], ['Average life', r.wal.toFixed(1) + ' years'], ['Repaid by', 'Year ' + r.paidOff]]) +
          U.panel('Schedule, ₹ Cr', U.table({ head: ['Year', 'Opening', 'Interest', 'Principal', 'Debt service', 'Sweep', 'Closing', 'Cash available', 'DSCR'], rows: R.map(function (y) { return ['Year ' + y.t, f.n1(y.open), f.n1(y.interest), f.n1(y.principal), f.n1(y.service), f.n1(y.sweep), f.n1(y.close), f.n1(y.cfads), y.dscr === null ? 'Repaid' : f.x2(y.dscr)]; }).concat([['*Total', '', f.n1(r.interest), f.n1(F.sum(R.map(function (y) { return y.principal; }))), f.n1(F.sum(R.map(function (y) { return y.service; }))), f.n1(F.sum(R.map(function (y) { return y.sweep; }))), '', '', '']]) })) +
          U.panel('Closing balance, ₹ Cr', chart('c1')) +
          U.panel('Sensitivity', U.sens({ title: 'Minimum DSCR', rowName: 'interest rate', colName: 'year 1 cash for debt service, ₹ Cr', rows: U.around(p.rate, .01).map(function (q) { return Math.max(0, q); }), cols: [.8, .9, 1, 1.1, 1.2].map(function (k) { return p.cfads * k; }), rowFmt: f.p, colFmt: f.n, cell: function (a, b) { return min({ rate: a, cfads: b }); } })),
          after: function () { U.draw(root.querySelector('#c1'), 'columns', { label: 'Closing loan balance by year', rows: R.map(function (y) { return [(root.clientWidth < 600 ? 'Y' : 'Year ') + y.t, y.close]; }) }); } };
      },
      method: ['The schedule rolls the loan forward year by year, compares each payment with the cash available, and applies any sweep to reduce the balance early.', { formula: 'DSCR = cash available for debt service ÷ (interest + scheduled principal)\nAnnuity payment = loan × rate ÷ (1 − (1 + rate)^−n)\nAverage life = Σ(year × principal repaid) ÷ loan' }, { list: ['Payments are annual and interest is charged on the opening balance.', 'DSCR uses scheduled payments only, before the sweep.', 'Early repayment shortens the loan. It does not lower later scheduled payments until the balance runs out.', 'The model pays every instalment even when cash is short, so a DSCR below 1.00x marks a funding gap.'] }]
    }
  ];
  AJ.modelList = LIST;

  function tabs(id) { return '<nav class="mtabs" aria-label="Models"><a href="#models"' + (id ? '' : ' aria-current="page"') + '>Overview</a>' + map(LIST, function (m) { return '<a href="#models/' + m.id + '"' + (m.id === id ? ' aria-current="page"' : '') + '>' + esc(m.cmd === 'PRECEDENTS' ? 'Precedents' : m.cmd === 'COMPS' ? 'Comparables' : m.cmd === 'VC' ? 'VC' : m.cmd === 'DEBT' ? 'Debt schedule' : m.cmd) + '</a>'; }) + '</nav>'; }

  function overview() {
    var c = AJ.buildCase();
    return { title: 'Financial Models', html: U.head('Financial Models', 'Six working models, with methodology', 'Change any input and every output recalculates. All figures are illustrative and describe a hypothetical company, Project Atlas. None of this is client data.') + tabs() +
      '<div class="mcards">' + map(LIST, function (m) { return '<a class="card" href="#models/' + m.id + '"><div class="in"><h2>' + esc(m.title) + '</h2><p>' + esc(m.blurb) + '</p><span class="end">Open model</span></div></a>'; }) + '</div>' +
      U.panel('Valuation summary: Project Atlas, ₹ Cr', '<div class="chart" data-chart="field"></div><p class="cap">Enterprise value by method at default inputs. The dark mark shows the midpoint. The LBO range is what a buyer could pay and still earn a 20% to 25% IRR. See the <a href="#ic">memo</a> for how these are weighed.</p>', 'Illustrative'),
      after: function (root) { U.drawField(root, c); } };
  }

  function fieldHTML(d, v) {
    var id = 'in-' + d[0];
    if (d[2] === 'select') return '<div class="field"><label for="' + id + '">' + esc(d[1]) + '</label><select id="' + id + '" data-k="' + d[0] + '">' + map(d[3], function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }) + '</select></div>';
    return '<div class="field"><label for="' + id + '">' + esc(d[1]) + (d[2] ? ' <small>' + d[2] + '</small>' : '') + '</label><input id="' + id + '" data-k="' + d[0] + '" type="number" inputmode="decimal" min="' + d[3] + '" max="' + d[4] + '" step="' + d[5] + '" value="' + v + '"></div>';
  }
  AJ.screens.models = function (id) {
    if (!id) return overview();
    var m = LIST.filter(function (k) { return k.id === id; })[0]; if (!m) return null;
    var defs = {};
    m.fields.forEach(function (g) { g[1].forEach(function (d) { defs[d[0]] = d; }); });
    m.v = m.v || Object.assign({}, m.defaults);
    return { title: m.title, html: U.head(m.title, null, m.blurb) + tabs(id) + '<div class="model"><section class="panel inputs"><div class="ph"><h2>Assumptions</h2><button class="btn sm" type="button" id="reset">Reset</button></div><div class="pb"><form id="inputs" novalidate>' + map(m.fields, function (g) { return '<fieldset><legend>' + esc(g[0]) + '</legend>' + map(g[1], function (d) { return fieldHTML(d, m.v[d[0]]); }) + '</fieldset>'; }) + '</form><p class="cap" id="bad" role="status"></p><p class="cap">Illustrative inputs, not client data.</p></div></section>' +
      '<div><div id="results"></div>' + U.panel('How it works', '<div class="howto">' + map(m.method, function (b) { return typeof b === 'string' ? '<p>' + esc(b) + '</p>' : b.formula ? '<pre class="formula">' + esc(b.formula) + '</pre>' : U.list(b.list); }) + '</div>') + '</div></div>',
      after: function (root) {
        var box = root.querySelector('#results'), form = root.querySelector('#inputs'), bad = root.querySelector('#bad');
        function calc() {
          var r = m.run(m.v, box);
          var keep = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.row : null;
          box.innerHTML = typeof r === 'string' ? r : r.html; if (r.after) r.after();
          if (box.lastElementChild) box.style.marginBottom = '12px';
          if (keep != null) { var n = box.querySelector('[data-row="' + keep + '"]'); if (n) n.focus({ preventScroll: true }); }
        }
        /* An out-of-range entry is flagged and ignored; the last valid value stays in use until it is corrected. */
        form.addEventListener('input', function (e) {
          var i = e.target, d = defs[i.dataset.k], val = d[2] === 'select' ? i.value : parseFloat(i.value), ok = d[2] === 'select' || (isFinite(val) && val >= d[3] && val <= d[4]);
          i.setAttribute('aria-invalid', String(!ok));
          bad.textContent = ok ? '' : d[1] + ' must be between ' + d[3].toLocaleString('en-IN') + ' and ' + d[4].toLocaleString('en-IN') + '. Using ' + m.v[d[0]] + ' for now.';
          if (ok) { m.v[d[0]] = val; calc(); }
        });
        form.addEventListener('change', function (e) { var i = e.target; if (i.getAttribute('aria-invalid') === 'true') { i.value = m.v[i.dataset.k]; i.setAttribute('aria-invalid', 'false'); bad.textContent = ''; } });
        form.addEventListener('submit', function (e) { e.preventDefault(); });
        box.addEventListener('change', function (e) { if (e.target.dataset.row) { m.state.off[+e.target.dataset.row] = !e.target.checked; calc(); } });
        root.querySelector('#reset').addEventListener('click', function () { m.v = Object.assign({}, m.defaults); if (m.state) m.state.off = M[m.data].map(function (r) { return !!r.off; }); form.querySelectorAll('[data-k]').forEach(function (i) { i.value = m.v[i.dataset.k]; i.setAttribute('aria-invalid', 'false'); }); bad.textContent = ''; calc(); });
        calc();
      } };
  };
})(self.AJ);
