/* Selected Work. One object per organisation; copy a block to add another.
   The board at #work shows only the sector, clue and type of work. Hovering reveals the logo, and opening a tile shows the full name.

   Fields
     id           used in the link, e.g. #work/dmart
     name         full name, shown on the detail page only
     sector       groups the tiles on the board
     clue         public description that does not give the name away
     logo         file in assets/logos/. Add tall: true for square or stacked logos
     quiz         the assignment without the name, used as the question in the quiz at #work/quiz
     types        kinds of work, e.g. ['Audit valuation', 'Impairment testing']
     description  what the assignment was, in one or two sentences. Leave as null until known: the page says details will follow
     scope        optional list, e.g. the companies or sites covered
     period, role optional; shown only when filled in
     sections     optional longer write-up, same format as content/research.js
     docs         [{ title: 'Valuation report', file: 'assets/docs/x.pdf' }]  (.pdf opens in the viewer, others download) */
(function (AJ) {
  AJ.content = AJ.content || {};
  AJ.content.work = [
    {
      id: 'mahindra', name: 'Mahindra & Mahindra Limited', sector: 'Automotive', logo: 'mahindra.webp',
      clue: 'It makes SUVs, electric cars and tractors.', types: ['Audit valuation'],
      quiz: 'Audit valuations of electric vehicle, agriculture and supply chain subsidiaries.',
      description: 'Audit valuations of companies in the Mahindra Group, across electric vehicles, agriculture and supply chain services.',
      scope: ['Mahindra Electric Automobile Limited', 'Mahindra Agri Solutions Limited', 'Mahindra Summit Agriscience Limited', 'Bristlecone']
    },
    {
      id: 'go-digit', name: 'Go Digit General Insurance', sector: 'Financial services', logo: 'go-digit.png',
      clue: 'It set out to make general insurance simple.', types: ['Portfolio company valuation'],
      quiz: 'Valuation of an insurance company held by A91 Partners.',
      description: 'Valuation of Go Digit as a portfolio company of A91 Partners.'
    },
    {
      id: 'crisil', name: 'Crisil Limited', sector: 'Financial services', logo: 'crisil.png',
      clue: 'It rates the creditworthiness of other companies.', types: ['Purchase price allocation'],
      quiz: 'Purchase price allocation for the 2023 acquisition of a renewable energy consultancy.',
      description: 'Purchase price allocation of Bridge To India, acquired by Crisil in 2023.'
    },
    {
      id: 'dmart', name: 'Avenue Supermarts Limited (DMart)', sector: 'Retail', logo: 'dmart.png',
      clue: 'A supermarket chain known for everyday low prices.', types: ['Subsidiary valuation'],
      quiz: 'Valuation of a supermarket group’s online grocery subsidiary.',
      description: 'Valuation of DMart Ready, the online grocery subsidiary of Avenue Supermarts Limited.'
    },
    {
      id: 'vishal-mega-mart', name: 'Vishal Mega Mart Limited', sector: 'Retail', logo: 'vishal.svg',
      clue: 'A value retailer selling clothes, groceries and home goods.', types: ['Portfolio company valuation'],
      quiz: 'Valuation of a value retailer held by Kedaara Capital.',
      description: 'Valuation of Vishal Mega Mart as a portfolio company of Kedaara Capital.'
    },
    {
      id: 'birla-carbon', name: 'Birla Carbon', sector: 'Chemicals', logo: 'birla.png', tall: true,
      clue: 'Its main product makes tyres black.', types: ['Business valuation', 'Audit valuation'],
      quiz: 'Audit of the valuation of companies that make and trade carbon black in Egypt, India and Mauritius.',
      description: 'Audit of the business valuation of companies that manufacture and trade carbon black.',
      scope: ['Egypt', 'India', 'Mauritius']
    },
    {
      id: 'ufo-moviez', name: 'UFO Moviez India Limited', sector: 'Media', logo: 'ufo.png',
      clue: 'It delivers films to cinema screens digitally.', types: ['Impairment testing', 'Audit valuation'],
      quiz: 'Impairment testing and audit valuation of a cinema brand.',
      description: 'Impairment testing and audit valuation of the cinema business.'
    },
    {
      id: 'artha-venture-fund', name: 'Artha Venture Fund', sector: 'Venture capital', logo: 'artha-venture-fund.png', tall: true,
      clue: 'An early-stage fund backing Indian start-ups.', types: ['Fund valuation'],
      quiz: 'Fund valuation covering a range of start-ups.',
      description: 'Fund valuation covering a range of companies in the Artha Venture Fund portfolio.'
    },
    {
      id: 'hexaware', name: 'Hexaware Technologies Limited', sector: 'Technology', logo: 'hexaware.svg',
      clue: 'An IT services company that returned to the stock market in 2025.', types: ['Impairment testing', 'IPO pricing', 'Audit valuation'],
      quiz: 'Impairment testing and IPO pricing work for an IT services company.',
      description: 'Audit valuation work covering impairment testing and the testing of IPO pricing.'
    },
    {
      id: 'leela', name: 'The Leela Palaces, Hotels and Resorts', sector: 'Hospitality', logo: 'leela.svg', tall: true,
      clue: 'A luxury brand of palaces and resorts.', types: ['Impairment testing', 'IPO pricing', 'Audit valuation'],
      quiz: 'Audit and impairment valuation of six hotels, with IPO pricing work.',
      description: 'Audit and impairment valuation of six hotel properties, and valuation clearance work for IPO pricing.'
    }
  ].map(function (w) { return Object.assign({ period: null, role: null, scope: [], sections: {}, docs: [] }, w, { logo: 'assets/logos/' + w.logo }); });
})(self.AJ = self.AJ || {});
