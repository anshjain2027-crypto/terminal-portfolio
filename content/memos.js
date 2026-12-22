/* Investment Committee memos. `sections(c, f)` returns [title, blocks] pairs, using the block format from content/research.js.
   The illustrative memo takes its numbers from the live base case `c`. If you change content/models.js, run the tests: they check
   that the wording (for example "below the hurdle") still matches the numbers.
   For a real company, set illustrative: false and write the sections as plain text; c and f can be ignored. */
(function (AJ) {
  AJ.content = AJ.content || {};
  AJ.content.memos = [
    {
      id: 'project-atlas', company: 'Project Atlas', illustrative: true,
      subject: 'Proposed control buyout of a packaged foods manufacturer',
      basis: 'Illustrative asking price and financials',
      notice: 'Worked example on a hypothetical company. It is not a real transaction, and no investment committee has reviewed it. It shows how I structure an investment case; my actual professional record is under Experience.',
      sections: function (c, f) {
        var l = c.lbo, d = c.down, y1 = l.rows[0], y5 = l.rows[l.rows.length - 1], q = AJ.content.models, gap = c.askEv - c.maxX * c.ebitda;
        return [
          ['Executive summary', [
            'The seller is asking ₹' + f.n(c.askEv) + ' Cr, or ' + f.x(q.lbo.entryX) + ' trailing EBITDA of ₹' + f.n(c.ebitda) + ' Cr. At that price the base case returns ' + f.p(l.irr) + ' IRR and ' + f.x2(l.moic) + ' over ' + q.lbo.years + ' years, below a ' + f.p0(c.hurdle) + ' hurdle.',
            'The hurdle is met at ' + f.x(c.maxX) + ' or lower, an enterprise value of about ₹' + f.n(c.maxX * c.ebitda) + ' Cr. The business is attractive; the price is the open question.'
          ]],
          ['Business overview', [
            'Project Atlas is a hypothetical mid-market packaged foods manufacturer with ₹' + f.n(q.company.revenue) + ' Cr revenue, a ' + q.company.margin + '% EBITDA margin and ₹' + f.n(q.company.netDebt) + ' Cr net debt. The founder is looking for a majority partner ahead of succession.'
          ]],
          ['Investment thesis', [{ list: [
            'Volume-led growth of ' + q.operating.growth + '% a year from wider distribution, without relying on margin expansion.',
            'Moderate capital needs: capex at ' + q.operating.capex + '% of revenue leaves cash for debt service.',
            'Control allows a professional management team and tighter working capital. Neither is included in the base case.'
          ] }]],
          ['Financial analysis', [
            { table: { head: ['₹ Cr'].concat(l.rows.map(function (r) { return 'Year ' + r.t; })), rows: [
              ['Revenue'].concat(l.rows.map(function (r) { return f.n(r.rev); })),
              ['EBITDA'].concat(l.rows.map(function (r) { return f.n(r.ebitda); })),
              ['Cash flow before debt service'].concat(l.rows.map(function (r) { return f.n(r.cfads); })),
              ['Closing debt'].concat(l.rows.map(function (r) { return f.n(r.debt); })),
              ['Net debt / EBITDA'].concat(l.rows.map(function (r) { return f.x(r.leverage); })),
              ['DSCR'].concat(l.rows.map(function (r) { return f.x2(r.dscr); }))
            ] } },
            'Leverage falls from ' + f.x(q.lbo.senX + q.lbo.subX) + ' gross at entry to ' + f.x(y5.leverage) + ' net by year ' + y5.t + '. Debt service cover is thinnest in year 1, at ' + f.x2(y1.dscr) + '.'
          ]],
          ['Valuation', [
            { field: true },
            'The asking price sits between the DCF midpoint of ₹' + f.n(c.dcf.ev) + ' Cr and the comparables midpoint of ₹' + f.n(c.comps.implied.evEbitda.mid) + ' Cr. ' + f.p0(c.dcf.tvShare) + ' of DCF value is terminal value, so the DCF is a cross-check and not the anchor. What a leveraged buyer can pay is lower than every market-based range.'
          ]],
          ['Investment merits', [{ list: [
            'Returns come from earnings growth and debt paydown. The base case assumes no multiple expansion.',
            'The price is at or below the middle of peer and transaction multiples, which leaves some room on exit.',
            'The capital structure delevers from operating cash flow in every year of the base case.'
          ] }]],
          ['Risks', [{ table: { head: ['Risk', 'What would test it'], rows: [
            ['Input costs squeeze margins', 'Pass-through history over past commodity cycles, by product'],
            ['Dependence on the founder', 'Customer and distributor interviews, second-line management review'],
            ['Growth needs more capital than planned', 'Plant utilisation and maintenance capex review'],
            ['Earnings quality', 'Quality of earnings report, with one-off items stripped out']
          ], text: true } }]],
          ['Downside considerations', [
            'With growth of ' + q.downside.growth + '%, a margin of ' + q.downside.margin + '% and an exit at ' + f.x(q.downside.exitX) + ', the investment returns ' + f.x2(d.moic) + ' and ' + f.p(d.irr) + ' IRR. Capital is roughly preserved, but minimum debt service cover drops to ' + f.x2(d.minDscr) + '. There is almost no cash cushion in that case, so covenants and a revolving facility matter as much as price.'
          ]],
          ['Conclusion', [
            'On these assumptions the asking price does not clear the hurdle, and raising the exit multiple to make it work would only move the risk. The analysis supports continuing at or below ' + f.x(c.maxX) + ', about ₹' + f.n(gap) + ' Cr under the ask, or closing the gap through an earn-out or seller rollover. If neither is available, it supports stepping back.'
          ]]
        ];
      }
    }
  ];
})(self.AJ = self.AJ || {});
