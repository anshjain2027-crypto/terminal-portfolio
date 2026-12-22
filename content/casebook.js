/* The Casebook: case competitions, academic projects and business problem-solving.
   Copy a block to add a case. Leave out anything you cannot support (awards, rankings, contribution). */
(function (AJ) {
  AJ.content = AJ.content || {};
  AJ.content.casebook = [
    {
      id: 'bank-mergers', title: 'Effects of bank mergers on customers', context: 'Published paper, IJSREM', year: '2024',
      problem: 'How do bank mergers change the way customers feel about their bank?',
      contribution: 'Surveyed 100+ Mumbai bank customers after mergers and linked merger changes to shifts in customer attitude, using a 21-factor behavioural questionnaire.',
      areas: ['Banking consolidation', 'Primary research', 'Customer behaviour'],
      docs: [{ title: 'Published paper on the IJSREM website', url: 'https://ijsrem.com/download/effects-of-bank-mergers-on-bank-customers' }]
    },
    {
      id: 'pms-india', title: 'Portfolio management services in India', context: 'Academic project', year: '2025',
      problem: 'What do investors want from portfolio management services, and what holds them back?',
      contribution: 'Surveyed investors on fees, risk appetite and awareness, and traced PMS through its regulatory history, fee models and market growth.',
      areas: ['Asset management', 'Fee models', 'Regulation', 'Investor survey'], docs: []
    },
    {
      id: 'crypto-perception', title: 'Investor perception of crypto assets', context: 'Academic project', year: '2023',
      problem: 'What stops investors of different ages from adopting crypto assets?',
      contribution: 'Surveyed respondents across age groups to identify barriers to adoption: awareness, risk appetite and ownership patterns.',
      areas: ['Digital assets', 'Risk appetite', 'Investor survey'], docs: []
    }
  ];
})(self.AJ = self.AJ || {});
