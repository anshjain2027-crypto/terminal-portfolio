/* Who you are: homepage, Experience, résumé view and contact details all read from here. */
(function (AJ) {
  AJ.content = AJ.content || {};
  AJ.content.profile = {
    name: 'Ansh Jain',
    headline: ['Valuation.', 'Financial Analysis.', 'Investment Research.'],
    intro: 'Former Senior Analyst in KPMG India’s Deal Advisory practice, with 100+ valuation assignments across business valuations, purchase price allocations, impairment testing and PE/VC fund portfolios. Now at Masters’ Union, and a core member of its ₹5 Cr student-led investment fund.',
    photo: { src: 'assets/ansh.jpg', alt: 'Ansh Jain in a navy suit' },
    facts: [
      ['Focus', 'Valuation and deal advisory'],
      ['Previously', 'Senior Analyst, KPMG India, CF Deal Advisory'],
      ['Now', 'Masters’ Union, PG Program in Technology and Business Management'],
      ['Markets', 'India, UK, US, Middle East'],
      ['Based in', 'Gurugram, India']
    ],
    stats: [
      ['100+', 'valuation assignments'],
      ['10+', 'PE/VC fund portfolios valued'],
      ['60+', 'audit valuations stress-tested'],
      ['4', 'client mandates won through RFPs and pitch decks']
    ],

    contact: {
      email: 'ansh.jain2027@mastersunion.org',
      phone: '+91 89891 47035',
      linkedin: 'https://www.linkedin.com/in/anshjainn',
      location: 'Gurugram, India'
    },
    /* To update the résumé, replace this PDF. The web version at #resume is built from this file, so keep the two in step.
       With file: null, #resume offers printing instead of a download. */
    resume: { file: 'assets/docs/ansh-jain-resume.pdf' },

    experience: [
      {
        org: 'Masters’ Union', place: 'Gurugram', period: '2026 – Present',
        roles: [
          { title: 'Core Member, MU Investment Fund', period: '2026 – Present' },
          { title: 'Postgraduate Program in Technology and Business Management', period: '2026 – Present' }
        ],
        nature: 'Core member of the institute’s ₹5 Cr student-led investment fund, alongside the postgraduate programme.',
        points: []
      },
      {
        org: 'KPMG India', place: 'Mumbai', unit: 'CF Deal Advisory, Valuations', period: 'Jun 2023 – Oct 2025',
        roles: [
          { title: 'Senior Analyst', period: 'Apr 2025 – Oct 2025', note: 'Promoted April 2025' },
          { title: 'Valuations team', period: 'Jun 2023 – Mar 2025', note: 'Valuation New Debut Award, August 2023, within three months of joining' }
        ],
        nature: 'Independent valuations for transactions, financial reporting, audit and fund reporting. 100+ assignments in total.',
        points: [
          'Delivered 40+ on-time valuations applying income and market approaches across India, the Middle East, the UK and the US.',
          'Managed portfolio valuations for 10+ PE/VC funds, with 100% of regulatory filings on time.',
          'Delivered the audit valuation for the world’s sixth-largest sovereign wealth fund, covering its complex private equity holdings.',
          'Stress-tested valuer assumptions on 60+ audit valuations through sensitivity analysis.',
          'Helped win 4 client mandates by drafting RFP responses and pitch decks, benchmarking comparables on market databases.',
          'Trained 3 new analysts through weekly reviews and engagement sign-offs.'
        ],
        areas: [
          ['Business valuations', 'DCF, trading comparables and precedent transactions'],
          ['Purchase price allocation', 'Purchase price allocated across identifiable assets and goodwill'],
          ['Impairment testing', 'Recoverable value of assets and goodwill against carrying value'],
          ['Fund portfolio valuations', 'Fair value of PE/VC holdings for regulatory reporting'],
          ['Audit valuation reviews', 'Independent challenge of valuer assumptions']
        ],
        deliverables: ['Valuation reports for investor and auditor sign-off', 'DCF and multiples models', 'Sensitivity analyses', 'RFP responses and pitch decks']
      },
      {
        org: 'Agile Capital Services', place: 'Remote', period: 'Jul – Sep 2022',
        roles: [{ title: 'Marketing and Financial Strategy Intern', period: 'Jul – Sep 2022' }],
        nature: 'Internship in marketing and financial strategy.',
        points: ['Researched mutual fund and insurance products and prepared investor decks.']
      }
    ],
    education: [
      { org: 'Masters’ Union, Gurugram', title: 'Postgraduate Program in Technology and Business Management', period: '2026 – Present' },
      { org: 'H.R. College, Mumbai', title: 'Master of Commerce, Advanced Accounting', period: '2023 – 2025', note: 'CGPA 9.20, top 10 percentile. Completed while working full-time at KPMG.' },
      { org: 'H.R. College, Mumbai', title: 'Bachelor of Accounting and Finance', period: '2020 – 2023', note: 'CGPA 9.63. Class Representative for 240 students.' }
    ],
    leadership: [
      { title: 'Chairperson, R.I.S.E. Entrepreneurship Fest', org: 'H.R. College', period: '2022 – 2023', note: 'Promoted from Fest Head. Led 30+ students, secured 5 corporate sponsors, reached 100+ colleges and 200+ registrations.' },
      { title: 'President, Entrepreneurship and Incubation Cell', org: 'H.R. College', period: '2023', note: 'Led five departments, organised 10+ sessions with industry leaders and helped the college earn a 4.5-star IIC rating.' }
    ],
    credentials: [
      { title: 'Financial Modeling (Intermediate)', note: '350-hour programme covering valuation models, forecasting and financial analysis. FinOptions Institute of Financial Services', period: '2021' },
      { title: 'Advanced Excel', note: '24-hour instructor-led training. FinOptions Institute of Financial Services', period: '2021' }
    ],
    awards: [
      { title: 'General Leadership Award', org: 'Entrepreneurship Cell, H.R. College', period: '2023', note: '30 of 2,000 students' },
      { title: 'Best Organizer Award', org: 'Investment Club, H.R. College', period: '2023', note: '5 of 120 students' },
      { title: 'Promising Young Leader Award', org: 'Entrepreneurship Cell, H.R. College', period: '2022', note: '30 of 2,000 students' },
      { title: 'Best Contingent Leader and overall championship', org: 'Mathematrix, R.A. Poddar College', period: '2022', note: '25 colleges took part' }
    ],
    toolkit: {
      Methods: ['DCF', 'Trading comparables', 'Precedent transactions', 'Purchase price allocation', 'Impairment testing', 'Sensitivity analysis'],
      Platforms: ['S&P Capital IQ', 'PitchBook', 'Refinitiv', 'Tracxn', 'VCC Edge', 'Advanced Excel']
    }
  };
})(self.AJ = self.AJ || {});
