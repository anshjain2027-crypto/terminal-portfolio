/* Investment Journal. Copy the Barosi block to add a new thesis.
   `sections` is keyed by the ids in SECTIONS below. Each value is a list of blocks:
     'A paragraph of text.'
     { list: ['Point one', 'Point two'] }
     { table: { head: ['₹ Cr', 'FY24', 'FY25'], rows: [['Revenue', '10', '14']], note: 'Source: ...' } }
   While status is 'In preparation', sections left out are listed on the page as still to come.
   Optional: `points` is a short list of takeaways, and `deck` shows page images (page-1.webp, page-2.webp ...) as a flip-through deck.
   Keep each thesis in its own folder, e.g. assets/docs/suk-m/ */
(function (AJ) {
  AJ.content = AJ.content || {};
  AJ.content.researchSections = [
    ['business', 'Business overview'],
    ['industry', 'Industry and market analysis'],
    ['financials', 'Financial performance and ratios'],
    ['model', 'Business model and growth drivers'],
    ['valuation', 'Valuation methodology and assumptions'],
    ['considerations', 'Key investment considerations'],
    ['risks', 'Risks and sensitivities'],
    ['conclusion', 'Conclusion']
  ];
  AJ.content.research = [
    {
      id: 'barosi', company: 'Barosi', industry: 'Consumer: farm-fresh food and dairy', logo: 'assets/logos/barosi.png',
      title: 'Barosi: investment thesis', featured: true, date: 'December 2026', status: 'Published',
      summary: 'Barosi sells premium ghee, milk and other farm-fresh food. This thesis covers the business, its market, a five-year forecast and three valuation methods.',
      points: [
        'Fair value: enterprise value of INR 1,856 to 1,979 Mn, or 3.3 to 3.5 times FY26 revenue. This is where the private deals and DCF ranges overlap.',
        'Growth: revenue rose from INR 46.9 Mn in FY22 to INR 560.9 Mn in FY26, with only a small angel round.',
        'Main concern: EBITDA margin fell to 2.9% in FY26, from 5.4% in FY25.',
        'Dependence: Blinkit, Instamart and Zepto bring about half of sales.',
        'What to watch: the FY27 accounts. The value holds if revenue reaches about INR 1,122 Mn with an EBITDA margin near 7%.'
      ],
      sections: {},
      deck: { path: 'assets/docs/barosi/page-', pages: 26, width: 1800, height: 1012 },
      docs: [{ title: 'Barosi investment thesis', file: 'assets/docs/barosi/barosi-investment-thesis.pdf' }]
    },
    {
      id: 'suk-m', company: 'SUK-M', industry: 'Nuclear / deep tech', logo: null,
      title: 'SUK-M: A Nuclear Reactor on a Truck', date: '23 December 2026', status: 'Published',
      summary: 'SUK-M is an Indian startup designing a nuclear reactor small enough to move by road or rail. So far it is a computer simulation.',
      points: [
        'The company: IYNS TechSolutions, Pune. Pre-seed stage, with lab tests next and licensing targeted from 2031.',
        'The design: a molten salt reactor turning 30 MW of heat into 10 MW of electricity.',
        'The opportunity: India plans to grow nuclear power from 8.78 GW to 100 GW by 2047.',
        'The challenges: trained people, cost, uranium supply and competition.',
        'My view: the long-term opportunity is compelling, but the technology, approvals, economics and customers are still unproven.'
      ],
      sections: {},
      deck: { path: 'assets/docs/suk-m/page-', pages: 3, width: 1600, height: 2263 },
      docs: [{ title: 'SUK-M: A Nuclear Reactor on a Truck', file: 'assets/docs/suk-m/suk-m-nuclear-reactor-on-a-truck.pdf' }]
    }
  ];
})(self.AJ = self.AJ || {});
