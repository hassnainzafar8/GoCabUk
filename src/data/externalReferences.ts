/**
 * Verified authoritative external sources for GO CAB UK.
 * Every URL below has been verified against official airport or GOV.UK domains.
 * Do NOT add unverified, commercial affiliate, or invented external URLs.
 */

export interface ExternalReference {
  label: string;
  url: string;
  description: string;
}

export const GOV_UK_PHV_REFERENCES: ExternalReference[] = [
  {
    label: 'GOV.UK: Private hire vehicle licensing guidance note',
    url: 'https://www.gov.uk/government/publications/taxi-and-private-hire-vehicle-licensing-best-practice-guidance/private-hire-vehicle-licensing-guidance-note',
    description:
      'Official Department for Transport guidance explaining how private hire vehicles and operators are licensed in England.',
  },
  {
    label: 'GOV.UK: Statutory taxi and private hire vehicle standards',
    url: 'https://www.gov.uk/government/publications/statutory-taxi-and-private-hire-vehicle-standards',
    description:
      'Official national safeguarding and licensing standards published for UK licensing authorities.',
  },
];

/**
 * Easily updatable official London City Airport drop-off charge reference.
 * Airport fees may change without notice — verify at the official URL before quoting.
 */
export const LONDON_CITY_DROP_OFF_FEE = {
  baseCharge: '£8',
  baseMinutes: 5,
  additionalPerMinute: '£1',
  maxStayMinutes: 10,
  paymentDeadline: 'midnight the day after the visit',
  verifiedDate: '19 December 2026',
  officialUrl: 'https://www.londoncityairport.com/parking/drop-off',
} as const;

export const AIRPORT_OFFICIAL_REFERENCES: Record<string, ExternalReference[]> = {
  'heathrow-airport': [
    {
      label: 'Official Heathrow Airport website',
      url: 'https://www.heathrow.com',
      description: 'Live flight departures, arrivals, and terminal maps.',
    },
    {
      label: 'Heathrow Terminal Drop-Off Charge guidance',
      url: 'https://www.heathrow.com/transport-and-directions/terminal-drop-off-charge',
      description: 'Official rules, fees, and payment deadline for terminal forecourt drop-offs.',
    },
    {
      label: 'Heathrow Official Parking (Terminal Parking, formerly Short Stay)',
      url: 'https://www.heathrow.com/transport-and-directions/heathrow-parking',
      description: 'Official parking, arrival pickup car parks, and Terminal 4 updates.',
    },
    {
      label: 'Heathrow driving & road access directions',
      url: 'https://www.heathrow.com/transport-and-directions/by-car',
      description: 'Official terminal road approach guidance from the M4 and M25.',
    },
    {
      label: 'Heathrow transport & directions hub',
      url: 'https://www.heathrow.com/transport-and-directions',
      description: 'Official overview of public transport, rail, coach, and road options.',
    },
  ],
  'gatwick-airport': [
    {
      label: 'Official London Gatwick Airport website',
      url: 'https://www.gatwickairport.com',
      description: 'Live flight status and North/South Terminal passenger guidance.',
    },
    {
      label: 'Gatwick drop-off charges & forecourt rules',
      url: 'https://www.gatwickairport.com/transport-options/drop-off.html',
      description: 'Official forecourt drop-off charges, payment rules, and free alternatives.',
    },
    {
      label: 'Gatwick official parking & arrival pickup',
      url: 'https://www.gatwickairport.com/parking.html',
      description: 'Official Short Stay and Long Stay car park options for North and South Terminals.',
    },
    {
      label: 'Gatwick driving & road access information',
      url: 'https://www.gatwickairport.com/transport-options/driving.html',
      description: 'Official M23/A23 approach directions and terminal access notes.',
    },
    {
      label: 'Gatwick rail & onward transport links',
      url: 'https://www.gatwickairport.com/transport-options/train.html',
      description: 'Official Gatwick Airport rail station and public transport guidance.',
    },
    {
      label: 'Gatwick coach services',
      url: 'https://www.gatwickairport.com/business/commuter/coach.html',
      description: 'Official coach transport overview serving Gatwick North and South Terminals.',
    },
    {
      label: 'National Express Gatwick Airport coaches',
      url: 'https://www.nationalexpress.com/en/airports/gatwick',
      description: 'Direct coach services to Central London, Brighton, Heathrow, and UK towns.',
    },
  ],
  'luton-airport': [
    {
      label: 'Official London Luton Airport website',
      url: 'https://www.london-luton.co.uk',
      description: 'Official terminal maps, live arrivals, and passenger updates.',
    },
    {
      label: 'Luton Airport dropping-off guidance & charges',
      url: 'https://www.london-luton.co.uk/to-and-from-lla/dropping-off',
      description: 'Official Drop Off & Pick Up zone rules, charges, and free Long Stay alternative.',
    },
    {
      label: 'Luton Airport picking-up arrangements',
      url: 'https://www.london-luton.co.uk/to-and-from-lla/picking-up',
      description: 'Official arrival collection areas and car park pickup guidance.',
    },
    {
      label: 'Luton Airport official parking',
      url: 'https://www.london-luton.co.uk/parking',
      description: 'Short Stay, Mid Stay, and Long Stay parking information.',
    },
    {
      label: 'Luton Airport transport options',
      url: 'https://www.london-luton.co.uk/to-and-from-lla',
      description: 'Official directions, DART rail link, bus, and road transport information.',
    },
    {
      label: 'Luton DART rail shuttle (London Luton Airport)',
      url: 'https://www.london-luton.co.uk/to-and-from-lla/trains/luton-dart',
      description: 'Official Luton DART shuttle guidance linking Luton Airport Parkway to the terminal.',
    },
    {
      label: 'National Express Luton Airport coaches',
      url: 'https://www.nationalexpress.com/en/airports/luton',
      description: 'Direct coach connections between Luton Airport, Central London, and UK cities.',
    },
  ],
  'stansted-airport': [
    {
      label: 'Official London Stansted Airport website',
      url: 'https://www.stanstedairport.com',
      description: 'Official flight updates, terminal information, and passenger guidance.',
    },
    {
      label: 'Stansted pick-up, drop-off & Express Set Down',
      url: 'https://www.stanstedairport.com/getting-to-and-from/pick-up-and-drop-off/',
      description: 'Official Express Set Down charges, Short Stay zones, and free Mid Stay alternative.',
    },
    {
      label: 'Stansted getting to and from the airport',
      url: 'https://www.stanstedairport.com/getting-to-and-from/',
      description: 'Official road directions off the M11 and onward rail/coach links.',
    },
    {
      label: 'National Express Stansted Airport coaches',
      url: 'https://www.nationalexpress.com/en/airports/stansted',
      description: 'Direct coach services linking Stansted with London, Cambridge, and East Anglia.',
    },
  ],
  'london-city-airport': [
    {
      label: 'Official London City Airport website',
      url: 'https://www.londoncityairport.com',
      description: 'Official arrivals, departures, and Docklands passenger guidance.',
    },
    {
      label: 'London City Airport drop-off charges & rules',
      url: 'https://www.londoncityairport.com/parking/drop-off',
      description:
        'Official drop-off fee terms, maximum stay rules, and payment deadline (always verify current charges before travel).',
    },
    {
      label: 'London City Airport getting to and from',
      url: 'https://www.londoncityairport.com/getting-to-and-from',
      description: 'Official DLR, road access, and Docklands transport information.',
    },
    {
      label: 'Transport for London (TfL) ways to travel',
      url: 'https://tfl.gov.uk/help-with-travel/ways-to-travel',
      description: 'Official London public transport overview including DLR, Elizabeth line, and bus routes.',
    },
  ],
  'manchester-airport': [
    {
      label: 'Official Manchester Airport website',
      url: 'https://www.manchesterairport.co.uk',
      description: 'Official flight status, terminal guidance, and passenger updates.',
    },
    {
      label: 'Manchester Airport Terminal 1 closure & Ryanair check-in notice',
      url: 'https://www.manchesterairport.co.uk/at-the-airport/terminal-1/',
      description:
        'Official guidance confirming Terminal 1 departures lounge is closed and explaining the Ryanair check-in hall arrangement.',
    },
    {
      label: 'Manchester Airport: Which terminal?',
      url: 'https://www.manchesterairport.co.uk/which-terminal/',
      description: 'Check which terminal serves your airline (Terminals 2 and 3).',
    },
    {
      label: 'Manchester Airport Terminal 2 guide',
      url: 'https://www.manchesterairport.co.uk/at-the-airport/terminal-2/',
      description: 'Official Terminal 2 departures, arrivals, and facilities.',
    },
    {
      label: 'Manchester Airport Terminal 3 guide',
      url: 'https://www.manchesterairport.co.uk/at-the-airport/terminal-3/',
      description: 'Official Terminal 3 departures, arrivals, and facilities.',
    },
    {
      label: 'Manchester Airport pick-up & drop-off zones',
      url: 'https://www.manchesterairport.co.uk/getting-to-and-from/pick-up-and-drop-off/',
      description: 'Official drop-off charges, pickup car parks, and free drop-off alternatives.',
    },
    {
      label: 'Manchester Airport transport & directions',
      url: 'https://www.manchesterairport.co.uk/getting-to-and-from/',
      description: 'Official M56 road directions, rail station, Metrolink tram, and bus links.',
    },
    {
      label: 'National Express Manchester Airport coaches',
      url: 'https://www.nationalexpress.com/en/airports/manchester',
      description: 'Direct coach routes connecting Manchester Airport across Northern England.',
    },
  ],
  'birmingham-airport': [
    {
      label: 'Official Birmingham Airport website',
      url: 'https://www.birminghamairport.co.uk',
      description: 'Official live flight status, terminal facilities, and travel updates.',
    },
    {
      label: 'Birmingham Airport drop-off & pick-up guidance',
      url: 'https://www.birminghamairport.co.uk/parking/drop-off-and-pick-up/',
      description: 'Official arrival pickup and departure drop-off options and charges.',
    },
    {
      label: 'Birmingham Airport Drop Off Car Park',
      url: 'https://www.birminghamairport.co.uk/parking/drop-off-car-park/',
      description: 'Official Drop Off Car Park location, access rules, and free alternatives.',
    },
    {
      label: 'National Express Birmingham Airport coaches',
      url: 'https://www.nationalexpress.com/en/airports/birmingham',
      description: 'Direct coach services connecting Birmingham Airport across the Midlands and UK.',
    },
  ],
  'bristol-airport': [
    {
      label: 'Official Bristol Airport website',
      url: 'https://www.bristolairport.co.uk',
      description: 'Official arrivals, departures, and terminal passenger updates.',
    },
    {
      label: 'Bristol Airport drop-off & pick-up information',
      url: 'https://www.bristolairport.co.uk/parking/drop-off-and-pick-up/',
      description: 'Official Drop & Go and Short Stay & Pick Up rules and charges.',
    },
    {
      label: 'Bristol Airport free Waiting Zone',
      url: 'https://www.bristolairport.co.uk/parking/waiting-zone/',
      description: 'Official free alternative waiting area for drivers collecting passengers.',
    },
    {
      label: 'National Express Bristol Airport coaches',
      url: 'https://www.nationalexpress.com/en/airports/bristol',
      description: 'Direct coach routes connecting Bristol Airport with UK cities and towns.',
    },
  ],
  'edinburgh-airport': [
    {
      label: 'Official Edinburgh Airport website',
      url: 'https://www.edinburghairport.com',
      description: 'Official flight updates, terminal guidance, and passenger services.',
    },
    {
      label: 'Edinburgh Airport drop-off & pickup charges',
      url: 'https://www.edinburghairport.com/edinburgh-airport-parking/drop-off',
      description: 'Official multi-storey Pickup & Dropoff zone rules and current tariffs.',
    },
    {
      label: 'Edinburgh Airport transport links',
      url: 'https://www.edinburghairport.com/transport-links',
      description: 'Official tram, bus, taxi, and A8 road access guidance.',
    },
    {
      label: 'Edinburgh Trams official website',
      url: 'https://edinburghtrams.com/',
      description: 'Official tram routes, stops, and fare information between the airport and city centre.',
    },
    {
      label: 'National Express Edinburgh Airport coaches',
      url: 'https://www.nationalexpress.com/en/airports/edinburgh',
      description: 'Coach services connecting Edinburgh Airport with destinations across Scotland and the UK.',
    },
  ],
  'glasgow-airport': [
    {
      label: 'Official Glasgow Airport website',
      url: 'https://www.glasgowairport.com',
      description: 'Official passenger guidance, live flights, and terminal facilities.',
    },
    {
      label: 'Glasgow Airport pick-up & drop-off information',
      url: 'https://www.glasgowairport.com/to-and-from/pick-up-and-drop-off/',
      description: 'Official M8 forecourt drop-off, pickup car park rules, and free alternatives.',
    },
    {
      label: 'Glasgow Airport Express (Service 500) — First Bus',
      url: 'https://www.firstbus.co.uk/greater-glasgow/routes-and-maps/glasgow-airport-express',
      description: 'Official express bus service connecting Glasgow Airport with Glasgow city centre.',
    },
    {
      label: 'National Express Glasgow Airport coaches',
      url: 'https://www.nationalexpress.com/en/airports/glasgow',
      description: 'Coach connections serving Glasgow Airport and onward UK routes.',
    },
  ],
};
