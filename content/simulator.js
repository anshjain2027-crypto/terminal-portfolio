/* Deal Simulator: six stages. `caseNote`, `question`, `options` and `why` may be functions of the live base case (c, f). */
(function (AJ) {
  AJ.content = AJ.content || {};
  AJ.content.simulator = [
    {
      name: 'Deal Sourcing', objective: 'Build a pipeline of companies that fit the mandate, and reach them before a process starts.',
      questions: ['Does the company fit our sector, size and ownership mandate?', 'Why would the owner sell, and why now?', 'Do we have an angle that other buyers do not?'],
      framework: ['Map the sector by segment, size and ownership', 'Rank targets on fit, quality and likelihood of a transaction', 'Track triggers: succession, funding runway, carve-outs, fund exits'],
      financial: ['Revenue and EBITDA scale', 'Growth and margin trend over three to five years', 'Capacity to carry debt, if a buyout'],
      outputs: ['Target long list', 'One-page company profile', 'Outreach plan'],
      criteria: ['Fits the mandate', 'A credible reason to transact', 'Enough information to screen'],
      caseNote: 'The mandate is control buyouts of profitable consumer businesses with ₹100 Cr to ₹250 Cr EBITDA. Three ideas arrive in the same week.',
      question: 'Which one goes to screening first?',
      options: ['A packaged foods maker with ₹150 Cr EBITDA whose founder wants a majority partner', 'A delivery app growing 60% a year with negative gross margin, raising a minority round', 'A strong brand whose owners have said they will not sell'], answer: 0,
      why: 'It fits the size, sector and control mandate, and succession gives the owner a reason to transact. The other two may be good companies, but not for this mandate.',
      experience: ['Benchmarked companies on Tracxn, PitchBook and VCC Edge', 'Core member of the ₹5 Cr MU Investment Fund'], link: ['work', 'Selected Work']
    },
    {
      name: 'Initial Screening', objective: 'Decide quickly whether the opportunity deserves time and diligence cost.',
      questions: ['What has to be true for this to be a good investment?', 'How does the asking price compare with peers, and why?', 'What would make us stop?'],
      framework: ['Compare growth, margins and returns on capital against peers', 'Triangulate price with trading and transaction multiples', 'Run a back-of-envelope return at the asking price'],
      financial: ['EV/EBITDA, EV/revenue and P/E against peers', 'Cash conversion', 'Indicative leverage and IRR'],
      outputs: ['Screening note', 'Preliminary valuation range', 'List of diligence priorities'],
      criteria: ['Returns plausible at a realistic price', 'No early deal-breaker', 'Key risks can be tested'],
      caseNote: function (c, f) { return 'The seller asks ' + f.x(AJ.content.models.lbo.entryX) + ' EBITDA. The peer median is ' + f.x(c.comps.evEbitda.median) + '.'; },
      question: 'What do you ask first?',
      options: ['How quickly can we sign, since it is cheap?', 'Why the discount: growth, margins, size or risk?', 'Can we leave the peers out of the analysis?'], answer: 1,
      why: 'A discount is a question before it is an opportunity. It may simply reflect smaller scale or lower growth.',
      experience: ['Comparable company and precedent transaction analysis on 40+ valuations', 'Financial statement analysis behind each report'], link: ['models/comps', 'Comparable companies model']
    },
    {
      name: 'Due Diligence', objective: 'Test the assumptions that drive value, and find what the seller has not said.',
      questions: ['Are reported earnings repeatable?', 'Which few assumptions explain most of the value?', 'What could we inherit: tax, legal, environmental, customer concentration?'],
      framework: ['Financial, commercial, legal and tax workstreams', 'Quality of earnings bridge from reported to normalised EBITDA', 'Issue log ranked by value at stake'],
      financial: ['Normalised EBITDA', 'Normal level of working capital', 'Net debt and debt-like items', 'Maintenance against growth capex'],
      outputs: ['Quality of earnings findings', 'Updated model', 'Price adjustments and contract protections'],
      criteria: ['Normalised earnings support the price', 'Material risks priced, insured or covenanted', 'No unresolved deal-breaker'],
      caseNote: function (c, f) { return 'Management reports ₹' + f.n(c.ebitda + 12) + ' Cr EBITDA. Diligence finds that ₹12 Cr of it is a one-off insurance claim.'; },
      question: function (c, f) { return 'At ' + f.x(AJ.content.models.lbo.entryX) + ' EBITDA, how much value does that adjustment remove?'; },
      options: ['Nothing, the cash was received', 'About ₹12 Cr', function (c, f) { return 'About ₹' + f.n(12 * AJ.content.models.lbo.entryX) + ' Cr'; }], answer: 2,
      why: 'The multiple applies to repeatable earnings, so each rupee of non-recurring EBITDA is capitalised at the full multiple. This is why quality of earnings work comes before price.',
      experience: ['Stress-tested valuer assumptions on 60+ audit valuations', 'Sensitivity analysis on discount rates and growth'], link: ['experience', 'Experience']
    },
    {
      name: 'Valuation', objective: 'Form a defensible value range and the highest price that still earns the required return.',
      questions: ['What is the business worth on its own cash flows?', 'What have others paid for similar companies?', 'What can we pay and still reach our return?'],
      framework: ['DCF for intrinsic value', 'Trading and transaction multiples for market evidence', 'LBO for ability to pay', 'Football field to compare them'],
      financial: ['WACC and terminal growth', 'Terminal value share and implied exit multiple', 'Leverage, debt service cover and cash sweep'],
      outputs: ['Valuation summary', 'Sensitivity tables', 'Walk-away price'],
      criteria: ['Methods reconcile, or the gaps are explained', 'Conclusion holds under reasonable sensitivities', 'Price leaves a margin of safety'],
      caseNote: function (c, f) { return 'The DCF gives ₹' + f.n(c.dcf.ev) + ' Cr. Terminal value makes up ' + f.p0(c.dcf.tvShare) + ' of it.'; },
      question: 'Which check matters most before relying on that number?',
      options: ['Extend the forecast until the share looks smaller', 'Flex WACC and terminal growth, and compare the implied exit multiple with peers', 'Round the tax rate more precisely'], answer: 1,
      why: function (c, f) { return 'Most of the value rests on two inputs. Here one point of WACC either way moves enterprise value between ₹' + f.n(c.dcfLow.ev) + ' Cr and ₹' + f.n(c.dcfHigh.ev) + ' Cr, and the terminal value implies ' + f.x(c.dcf.impliedExit) + ' EBITDA.'; },
      experience: ['100+ valuation assignments: businesses, PPAs and impairment tests', 'Clients in India, the UK, the US and the Middle East'], link: ['models/dcf', 'DCF model']
    },
    {
      name: 'Investment Committee', objective: 'Present the case, the price and the risks so that a committee can make a decision.',
      questions: ['What is the recommendation, and at what price?', 'What are the three risks that matter most?', 'What happens in the downside case?'],
      framework: ['Lead with the conclusion, then the evidence', 'Base, upside and downside cases on the same model', 'State what would change the recommendation'],
      financial: ['IRR and MOIC by case', 'Debt service cover in the downside', 'Return attribution: growth, multiple, deleveraging'],
      outputs: ['Investment committee memo', 'Returns summary', 'Proposed terms and conditions'],
      criteria: ['Base case clears the hurdle', 'Downside protects capital', 'Open diligence points are closed or priced'],
      caseNote: function (c, f) { return 'At the asking price the base case returns ' + f.p(c.lbo.irr) + ' against a ' + f.p0(c.hurdle) + ' hurdle.'; },
      question: 'Which recommendation is easiest to defend?',
      options: ['Proceed at the ask, because the business is strategic', 'Raise the exit multiple until the model reaches the hurdle', function (c, f) { return 'Proceed only at ' + f.x(c.maxX) + ' EBITDA or below, otherwise step back'; }], answer: 2,
      why: 'It keeps the assumptions honest and turns the shortfall into a price. Changing the exit multiple changes the spreadsheet, not the investment.',
      experience: ['Valuation reports used for investor and auditor sign-off', 'RFPs and pitch decks that won 4 mandates'], link: ['ic', 'Full investment committee memo']
    },
    {
      name: 'Portfolio Monitoring', objective: 'Track performance against the thesis, act early on problems and prepare for exit.',
      questions: ['Is the company on plan, and if not, why?', 'Are liquidity and covenants comfortable?', 'What is the holding worth today?'],
      framework: ['Monthly KPI pack against budget and investment case', 'Covenant and liquidity forecast', 'Periodic fair value measurement'],
      financial: ['Revenue, EBITDA and cash against plan', 'Net debt / EBITDA and debt service cover', 'Fair value, and unrealised IRR and MOIC'],
      outputs: ['Portfolio review', 'Valuation update', 'Value creation and exit plan'],
      criteria: ['Hold, support or exit based on forward returns', 'Corrective plan with owners and dates', 'Valuation supported by current evidence'],
      caseNote: function (c, f) { return 'In year 2, EBITDA is 10% below plan. The plan had debt service cover of ' + f.x2(c.lbo.rows[1].dscr) + ' that year.'; },
      question: 'What do you look at first?',
      options: ['Liquidity and covenant headroom, then the cause of the miss', 'Nothing until the year-end audit', 'Keep the holding at cost so the fund report is unchanged'], answer: 0,
      why: 'Cash and covenants set how much time there is to fix the problem. The shortfall should also feed into the next fair value measurement; funds do not carry holdings at cost indefinitely.',
      experience: ['Portfolio valuations for 10+ PE/VC funds, with 100% of filings on time', 'Audit valuation of the PE holdings of the world’s sixth-largest sovereign wealth fund'], link: ['models/debt', 'Debt repayment schedule']
    }
  ];
})(self.AJ = self.AJ || {});
