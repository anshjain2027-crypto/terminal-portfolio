/* Investment Journal. Copy the Barosi block to add a new thesis.
   `sections` is keyed by the ids in SECTIONS below. Each value is a list of blocks:
     'A paragraph of text.'
     { list: ['Point one', 'Point two'] }
     { table: { head: ['₹ Cr', 'FY24', 'FY25'], rows: [['Revenue', '10', '14']], note: 'Source: ...' } }
   While status is 'In preparation', sections left out are listed on the page as still to come.
   Optional: `points` is a short list of takeaways, and `deck` is a list of page images shown as a flip-through deck.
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
      deck: ['assets/docs/suk-m/page-1.webp', 'assets/docs/suk-m/page-2.webp', 'assets/docs/suk-m/page-3.webp'],
      docs: [{ title: 'SUK-M: A Nuclear Reactor on a Truck', file: 'assets/docs/suk-m/suk-m-nuclear-reactor-on-a-truck.pdf' }]
    },
    {
      id: 'barosi', company: 'Barosi', industry: 'Consumer: farm-fresh food and dairy', logo: 'assets/logos/barosi.png',
      title: 'Barosi: investment thesis', featured: true,
      date: null,                       // e.g. 'December 2026'
      status: 'In preparation',         // 'In preparation' or 'Published'
      summary: 'Barosi sells milk and other farm-fresh food directly to households, including by subscription in Gurugram.',
      sections: {},
      docs: []                          // e.g. [{ title: 'Investment thesis', file: 'assets/docs/barosi-thesis.pdf' }]
    }
  ];
})(self.AJ = self.AJ || {});
