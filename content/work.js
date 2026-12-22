/* Selected Work. One object per organisation; copy a block to add another.
   Leave a field as null or [] until it is known: the site marks the write-up as in preparation instead of guessing.

   Fields
     id           used in the link, e.g. #work/dmart
     name, industry, about     public description of the organisation, not of your work
     logo         file in assets/logos/, or null to show the name as text. Add { tall: true } for square or stacked logos
     category     e.g. 'Equity research', 'Business valuation', 'Case competition'
     period       e.g. '2025'
     description  what the project was, in one or two sentences
     role         your own contribution
     areas        analytical areas, e.g. ['DCF', 'Trading comparables']
     sections     optional longer write-up, same format as content/research.js
     docs         [{ title: 'Valuation report', file: 'assets/docs/x.pdf' }]  (.pdf opens in the viewer, others download) */
(function (AJ) {
  AJ.content = AJ.content || {};
  function entry(id, name, industry, about, logo, extra) {
    return Object.assign({ id: id, name: name, industry: industry, about: about, logo: logo && 'assets/logos/' + logo,
      category: null, period: null, description: null, role: null, areas: [], sections: {}, docs: [] }, extra);
  }
  AJ.content.work = [
    entry('mahindra', 'Mahindra & Mahindra Limited', 'Automotive', 'Indian manufacturer of SUVs, commercial vehicles and tractors.', 'mahindra.webp'),
    entry('go-digit', 'Go Digit General Insurance', 'Financial services', 'Indian general insurance company, known as Digit Insurance.', 'go-digit.png'),
    entry('dmart', 'Avenue Supermarts Limited (DMart)', 'Retail', 'Operator of the DMart supermarket chain in India.', 'dmart.png'),
    entry('vishal-mega-mart', 'Vishal Mega Mart Limited', 'Retail', 'Indian value retailer of apparel, general merchandise and groceries.', 'vishal.svg'),
    entry('birla-carbon', 'Birla Carbon', 'Chemicals', 'Carbon black manufacturer, part of the Aditya Birla Group.', 'birla.png', { tall: true }),
    entry('ufo-moviez', 'UFO Moviez India Limited', 'Media', 'Indian digital cinema distribution and in-cinema advertising company.', 'ufo.png'),
    entry('artha-venture-fund', 'Artha Venture Fund', 'Venture capital', 'Early-stage Indian venture capital fund.', 'artha-venture-fund.png', { tall: true }),
    entry('hexaware', 'Hexaware Technologies Limited', 'Technology', 'Global IT services company headquartered in India.', 'hexaware.svg'),
    entry('edelweiss', 'Edelweiss Financial Services Limited', 'Financial services', 'Indian diversified financial services group.', 'edelweiss.png'),
    entry('leela', 'The Leela Palaces, Hotels and Resorts', 'Hospitality', 'Indian luxury hotel and resort brand.', 'leela.svg', { tall: true })
  ];
})(self.AJ = self.AJ || {});
