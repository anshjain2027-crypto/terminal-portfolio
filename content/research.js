/* Investment Journal. Copy the Barosi block to add a new thesis.
   `sections` is keyed by the ids in SECTIONS below. Each value is a list of blocks:
     'A paragraph of text.'
     { list: ['Point one', 'Point two'] }
     { table: { head: ['₹ Cr', 'FY24', 'FY25'], rows: [['Revenue', '10', '14']], note: 'Source: ...' } }
   Sections left out are listed on the page as still to be published. */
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
      title: 'Barosi: investment thesis', featured: true,
      date: null,                       // e.g. 'December 2026'
      status: 'In preparation',         // 'In preparation' or 'Published'
      summary: 'Barosi sells milk and other farm-fresh food directly to households, including by subscription in Gurugram.',
      sections: {},
      docs: []                          // e.g. [{ title: 'Investment thesis', file: 'assets/docs/barosi-thesis.pdf' }, { title: 'Financial model', file: 'assets/docs/barosi-model.xlsx' }]
    }
  ];
})(self.AJ = self.AJ || {});
