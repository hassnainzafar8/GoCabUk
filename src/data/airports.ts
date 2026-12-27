import type { AirportPageData } from '../types/booking';
import { LONDON_CITY_DROP_OFF_FEE } from './externalReferences';

export const AIRPORTS: AirportPageData[] = [
  {
    slug: 'heathrow-airport',
    routePath: '/heathrow-airport-transfers/',
    name: 'Heathrow Airport',
    iata: 'LHR',
    region: 'London & South East',
    h1: 'Affordable Heathrow Airport Transfers',
    seoTitle: 'Heathrow Airport Transfers (LHR) – Private Hire | GO CAB UK',
    metaDescription:
      'Request affordable Heathrow Airport transfers for Terminals 2, 3, 4 and 5. Pre-booked private hire quotes to Central London, Gatwick, and UK destinations.',
    cardExcerpt:
      'Pre-booked transfers across Terminals 2, 3, 4 and 5, with clear pickup car park guidance and M4/M25 access notes.',
    intro:
      'Book Heathrow Airport transfers in advance for Terminals 2, 3, 4 and 5 with GO CAB UK’s own fleet and drivers. Request a clear written quote for your UK journey.',
    pickupInfo:
      'Pre-booked arrivals cannot collect on Heathrow forecourts. Terminals 2, 3 and 5 typically use Terminal Parking (formerly Short Stay Parking). Terminal 4 uses alternative pickup areas during redevelopment. GO CAB UK confirms your exact meeting point directly.',
    dropoffInfo:
      'Departing passengers are dropped outside their terminal on the departures forecourt. Heathrow charges vehicles entering these ramps. Any applicable drop-off or parking charge is set out clearly in your written quote before you confirm.',
    roadAccess:
      'Terminals 2 and 3 sit in the central area via the M4 Junction 4 tunnel. Terminal 4 uses the A30 and A3044, while Terminal 5 joins M25 Junction 14. Central London trips usually use the M4 and A4.',
    terminals: [
      {
        name: 'Heathrow Terminal 2 (The Queen’s Terminal)',
        pickupNote:
          'Used primarily by Star Alliance carriers and several European and transatlantic airlines. Arrival collections are typically arranged in Terminal Parking (formerly Short Stay Parking) for Terminal 2; GO CAB UK confirms exact meeting instructions directly.',
        dropoffNote:
          'Departures drop-off sits on the upper forecourt outside Level 5 Departures (check-in zones A–J). Follow the airport’s overhead digital screens to confirm your airline’s exact check-in zone.',
      },
      {
        name: 'Heathrow Terminal 3',
        pickupNote:
          'Handles long-haul services to North America, Asia, Australia, and select European destinations. Pre-booked collections are typically coordinated in Terminal Parking (formerly Short Stay Parking) for Terminal 3; GO CAB UK confirms the exact meeting point directly.',
        dropoffNote:
          'Reached via the same central tunnel as Terminal 2, so allow extra buffer time during busy morning bank arrivals when tunnel traffic slows.',
      },
      {
        name: 'Heathrow Terminal 4',
        pickupNote:
          'Serves SkyTeam and international airlines on Heathrow’s southern edge. Due to redevelopment, alternative pickup areas—such as Terminal 4 Park & Ride Zone A or Priority Pick-Up—may apply. GO CAB UK confirms the exact collection point directly.',
        dropoffNote:
          'Accessed via Southern Perimeter Road and A3044 rather than the central M4 tunnel — double-check Terminal 4 on your itinerary so your driver follows the current airport approach signage.',
      },
      {
        name: 'Heathrow Terminal 5',
        pickupNote:
          'Home primarily to British Airways and Iberia flights. Pre-booked collections are typically arranged in Terminal Parking (formerly Short Stay Parking) for Terminal 5, linked to the ground-floor arrivals hall; GO CAB UK confirms exact bay directions directly.',
        dropoffNote:
          'Direct motorway entry from M25 Junction 14 serves the upper-level departures forecourt. All T5 main, B, and C gate arrivals clear customs into the main T5 arrivals building.',
      },
    ],
    keyTransfers: [
      {
        title: 'Heathrow to Central London Transfers',
        distanceNote: 'Approx. 15–18 road miles',
        corridor: 'M4 / A4 Great West Road corridor',
        description:
          'Direct door-to-door transfers from any Heathrow terminal to Central London hotels, offices, rail termini (Paddington, Euston, St Pancras), or residential postcodes. Central London Congestion Charge and kerbside stopping rules are accounted for inside your written quotation.',
        destinationPrefill: 'Central London',
        routeSlug: 'heathrow-to-central-london',
      },
      {
        title: 'Heathrow to Gatwick Airport Transfers',
        distanceNote: 'Approx. 42 road miles',
        corridor: 'M25 orbital motorway and M23 spur',
        description:
          'Avoid dragging suitcases through Central London rail interchanges when connecting between Heathrow and Gatwick North or South Terminals. Always include both terminal numbers and leave a generous buffer for M25 south-west traffic and airport check-in deadlines.',
        destinationPrefill: 'Gatwick Airport',
        routeSlug: 'heathrow-to-gatwick',
      },
      {
        title: 'Heathrow to Other UK Destinations',
        distanceNote: 'Direct regional & long-distance',
        corridor: 'M40, M4, M1, M6 & M25 corridors',
        description:
          'Submit enquiries for direct private hire travel from Heathrow to Oxford, Cambridge, Reading, Windsor, Bath, Bristol, Birmingham, Cardiff, Manchester, and university towns across the UK. Rest stops can be requested on longer motorway drives inside the booking notes.',
        destinationPrefill: 'Oxford',
        routeSlug: 'heathrow-to-manchester',
      },
    ],
    popularDestinations: [
      { name: 'Central London', approximateNote: 'Approx. 15–18 miles east via M4/A4', slug: 'london' },
      { name: 'Hounslow', approximateNote: 'Approx. 3–5 miles east via A4 / Great West Road' },
      { name: 'Hayes', approximateNote: 'Approx. 3–4 miles north via A408 / M4 J4' },
      { name: 'Slough', approximateNote: 'Approx. 8–10 miles west via M4 / A4' },
      { name: 'Windsor', approximateNote: 'Approx. 10–12 miles west via M4 / A308' },
      { name: 'Gatwick Airport', approximateNote: 'Approx. 42 miles south via M25/M23' },
      { name: 'Oxford', approximateNote: 'Approx. 46 miles north-west via M40', slug: 'oxford' },
      { name: 'Cambridge', approximateNote: 'Approx. 70 miles north-east via M25/M11', slug: 'cambridge' },
      { name: 'Bristol', approximateNote: 'Approx. 102 miles west via M4', slug: 'bristol' },
      { name: 'Birmingham', approximateNote: 'Approx. 110 miles north-west via M40', slug: 'birmingham' },
      { name: 'Cardiff', approximateNote: 'Approx. 136 miles west via M4', slug: 'cardiff' },
      { name: 'Manchester', approximateNote: 'Approx. 195 miles north via M40/M6', slug: 'manchester' },
    ],
    relatedRouteSlugs: ['heathrow-to-central-london', 'heathrow-to-gatwick', 'heathrow-to-manchester'],
    faqs: [
      {
        question: 'Which Heathrow terminal should I enter when requesting a quote?',
        answer:
          'Enter Terminal 2, 3, 4 or 5 alongside your flight number. Terminals 4 and 5 use separate perimeter roads from Terminals 2 and 3. Listing the exact terminal helps our team plan the right approach and pickup car park.',
      },
      {
        question: 'Do you show instant prices for a Heathrow Airport taxi?',
        answer:
          'No. We do not display estimated or invented prices. Every enquiry is reviewed manually so our team can confirm fleet availability and send a clear written fixed-fare quotation before you choose to proceed.',
      },
      {
        question: 'How do Heathrow terminal drop-off and car park fees work?',
        answer:
          'Heathrow charges vehicles entering the departures forecourt ramp. Arrival collections use designated car parks such as Terminal Parking (formerly Short Stay Parking) or Terminal 4 alternative areas. Applicable charges appear clearly in your written quotation before confirmation.',
      },
      {
        question: 'Can I request Heathrow Airport transfers to Hounslow, Hayes, Slough, or Windsor?',
        answer:
          'Yes. You can enquire for Hounslow, Hayes, Slough, Windsor, and nearby Berkshire or West London postcodes. Availability is checked directly across our own fleet before any booking is confirmed.',
      },
      {
        question: 'How much time should I leave for a Heathrow to Gatwick Airport transfer?',
        answer:
          'The drive is roughly 42 miles via the M25 and M23. South-west M25 traffic can slow at peak times. Leave generous room for immigration, baggage, and check-in, and include both flight times and terminals.',
      },
      {
        question: 'How do Heathrow to Central London transfers handle Congestion Charge and hotels?',
        answer:
          'If your Central London destination postcode falls inside the Congestion Charge zone, your manual quotation will explain how it is handled. Drivers drop off as close to your hotel or office entrance as local kerbside and red-route stopping rules allow.',
      },
      {
        question: 'What happens if my flight into Heathrow is delayed?',
        answer:
          'Include your flight number so the GO CAB UK team can plan around your arrival timing. GO CAB UK does not offer a fixed waiting-time guarantee. Exact waiting-time and parking terms are confirmed in writing before you book.',
      },
      {
        question: 'Which vehicle size should I pick for Heathrow private hire with suitcases?',
        answer:
          'A Saloon or Executive car fits up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage; an Estate holds up to 4 passengers plus 4 standard suitcases (23kg max). MPV 6 (up to 5 passengers plus 5 suitcases, or 6 with hand luggage), MPV 7, and 8 Seater Minibus vehicles suit larger groups or extra bags. If unsure, choose vehicle recommendation and list bulky items.',
      },
    ],
  },
  {
    slug: 'gatwick-airport',
    routePath: '/gatwick-airport-transfers/',
    name: 'Gatwick Airport',
    iata: 'LGW',
    region: 'London & South East',
    h1: 'Gatwick Airport Transfers',
    seoTitle: 'Gatwick Airport Transfers (LGW) – Quotes | GO CAB UK',
    metaDescription:
      'Request affordable Gatwick Airport (LGW) private hire quotes for North and South Terminals. Transfers to London, Brighton, Heathrow, Sussex, and Surrey.',
    cardExcerpt:
      'North and South Terminal private hire guides serving London, Brighton, Heathrow, Surrey, and Sussex.',
    intro:
      'Located south of London in West Sussex beside Crawley, London Gatwick is one of the UK’s busiest hubs for European leisure flights, charter services, and long-haul routes across its North and South Terminals. Submit your journey details for a direct written quotation from GO CAB UK’s own fleet.',
    pickupInfo:
      'Pre-booked arrival collections are coordinated through the authorised Short Stay Car Park serving either North Terminal or South Terminal. Because both buildings sit on separate road loops linked inside by a free 24/7 inter-terminal shuttle, always confirm your landing terminal and flight number.',
    dropoffInfo:
      'Departures set down in the designated North or South Terminal forecourt drop-off zones. As verified on 20 December 2026, Gatwick charges £10 for up to 10 minutes, £1 per additional minute up to 20 minutes, and £30 maximum (30-minute limit), payable by midnight the day after travel. Fees are set by the airport, may change, and are disclosed clearly in your written quotation separately from the transfer fare.',
    roadAccess:
      'Gatwick links immediately onto M23 Junction 9, giving direct northbound access to M25 Junction 7 for Greater London, Surrey, Kent, and Heathrow, and straight southbound travel along the M23 and A23 towards Crawley, Brighton, and the South Coast.',
    terminals: [
      {
        name: 'Gatwick North Terminal',
        pickupNote:
          'Used by airlines including easyJet (selected routes), Emirates, TUI, and several long-haul carriers. Private hire collections are normally directed to the designated Short Stay car park level beside North Terminal.',
        dropoffNote:
          'Reached via the northern spur off M23 Junction 9 onto the North Terminal forecourt set-down lane. Check your booking confirmation as some airlines operate from both terminals.',
      },
      {
        name: 'Gatwick South Terminal',
        pickupNote:
          'Houses the mainline Gatwick Airport rail station alongside check-in desks for British Airways (selected services), Vueling, and European carriers. Pre-booked cars meet inside South Terminal Short Stay parking.',
        dropoffNote:
          'Direct loop road access serves the South Terminal departures forecourt outside the upper-level check-in entrance.',
      },
    ],
    guideSections: [
      {
        heading: 'Airport Charges, Short Stay Parking & Free Alternatives',
        paragraphs: [
          'Gatwick’s designated terminal drop-off zones use Automatic Number Plate Recognition (ANPR) cameras rather than barriers. Charges apply solely to airport access and are separate from GO CAB UK transfer fares — any applicable drop-off or short-stay car park charge is disclosed clearly inside your manual written quotation before you confirm.',
          'Airport tariffs can change without notice, so passengers dropping off privately can check Gatwick’s official drop-off page for current fees and payment deadlines. Travellers wishing to avoid the forecourt fee altogether may use Gatwick’s Long Stay car park free for up to two hours, with a complimentary shuttle bus to the terminals.',
        ],
      },
      {
        heading: 'Inter-Terminal Shuttle, Rail & Coach Alternatives',
        paragraphs: [
          'Moving between North and South Terminals landside is straightforward via Gatwick’s free 24/7 automated inter-terminal shuttle. Gatwick Airport railway station sits inside South Terminal, so North Terminal arrivals using rail take the shuttle first.',
        ],
        bullets: [
          'Train services — Thameslink, Southern, and Gatwick Express run direct routes between South Terminal station, Central London, and Brighton. Practical for solo travellers carrying light bags near mainline stations.',
          'Coach services — National Express and other coach operators run direct connections from both terminals to Brighton, Heathrow, Central London, and regional UK towns.',
          'Pre-booked private hire — useful for families, groups sharing one vehicle, late-night landings, bulky holiday luggage, or door-to-door addresses across Sussex, Surrey, and Kent.',
        ],
      },
      {
        heading: 'Nearby Towns & Regional Coverage',
        paragraphs: [
          'Alongside London and coastal runs, passengers regularly request Gatwick private hire quotes for nearby West Sussex and Surrey towns including Crawley, Horley, Redhill, Reigate, Horsham, East Grinstead, and Guildford, as well as Brighton, Hove, Worthing, and Eastbourne.',
          'Availability for every town and postcode is checked manually across our own fleet before confirmation. GO CAB UK does not guarantee coverage or instant dispatch for any location without confirming vehicle availability.',
        ],
      },
      {
        heading: 'Choosing the Right Vehicle & Booking Process',
        paragraphs: [
          'A Saloon or Executive car suits up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage—ideal for short city breaks or solo business flyers. An Estate accommodates up to 4 passengers plus 4 standard suitcases (23kg max), while MPV 6 (up to 5 passengers plus 5 suitcases, or 6 with hand luggage), MPV 7, and 8 Seater Minibus vehicles let larger families keep everyone, checked bags, and folding pushchairs together.',
          'Every enquiry is reviewed manually so our team can confirm vehicle space, fleet availability, and any airport charges before emailing your fixed-fare written quotation. No payment is taken on enquiry.',
        ],
      },
    ],
    keyTransfers: [
      {
        title: 'Gatwick to Heathrow Transfers',
        distanceNote: 'Approx. 42 road miles',
        corridor: 'M23 northbound & M25 orbital',
        description:
          'Direct road connection between Gatwick North/South and Heathrow Terminals 2–5 without carrying bags through Central London stations.',
        destinationPrefill: 'Heathrow Airport',
        routeSlug: 'gatwick-to-heathrow',
      },
      {
        title: 'Gatwick to Brighton & South Coast',
        distanceNote: 'Approx. 28 road miles',
        corridor: 'M23 / A23 southbound',
        description:
          'Popular with seafront hotel guests, Sussex university students, and families heading to Brighton, Hove, Worthing, or Eastbourne.',
        destinationPrefill: 'Brighton',
        routeSlug: 'gatwick-to-brighton',
      },
      {
        title: 'Gatwick to Central London',
        distanceNote: 'Approx. 28–32 road miles',
        corridor: 'A23 / M23 northbound',
        description:
          'Convenient door-to-door transport into South, Central, or West London for late-night arrivals or luggage-heavy groups.',
        destinationPrefill: 'Central London',
      },
    ],
    popularDestinations: [
      { name: 'Central London', approximateNote: 'Approx. 28–32 miles north via A23/M23', slug: 'london' },
      { name: 'Crawley & Horley', approximateNote: 'Local West Sussex & Surrey towns beside LGW' },
      { name: 'Redhill & Reigate', approximateNote: 'North via M23 / A23 corridor in Surrey' },
      { name: 'Brighton', approximateNote: 'Approx. 28 miles south via M23/A23' },
      { name: 'Heathrow Airport', approximateNote: 'Approx. 42 miles north-west via M25' },
      { name: 'Oxford', approximateNote: 'Approx. 78 miles north-west via M25/M40', slug: 'oxford' },
      { name: 'Cambridge', approximateNote: 'Approx. 92 miles north via M25/M11', slug: 'cambridge' },
      { name: 'Bristol', approximateNote: 'Approx. 135 miles west via M25/M4', slug: 'bristol' },
    ],
    relatedRouteSlugs: ['gatwick-to-heathrow', 'gatwick-to-brighton', 'heathrow-to-gatwick'],
    relatedServiceSlugs: ['airport-transfers', 'family-airport-transfers', 'long-distance-transfers'],
    faqs: [
      {
        question: 'Does it matter whether I land at Gatwick North or South Terminal?',
        answer:
          'Yes. North and South Terminals use separate road exits and Short Stay car parks. Stating the correct terminal and flight number helps avoid pickup delays. Both terminals are linked landside by a free 24/7 inter-terminal shuttle.',
      },
      {
        question: 'How is Gatwick’s terminal drop-off charge handled in my quotation?',
        answer:
          'As checked on 20 December 2026, Gatwick charges £10 for up to 10 minutes at the forecourt drop-off zones (£1 per extra minute up to 20 minutes, max £30 / 30 minutes). Airport charges are separate from our transfer fare and are stated clearly in your written quotation before confirmation.',
      },
      {
        question: 'Is there a free drop-off alternative at Gatwick Airport?',
        answer:
          'Yes. Gatwick’s official guidance notes drivers can use Long Stay car parks free for up to two hours and take the complimentary shuttle bus to either terminal. Check Gatwick’s official site for current rules before travel.',
      },
      {
        question: 'Which Gatwick terminal has the railway station?',
        answer:
          'Gatwick Airport railway station sits inside South Terminal, serving Thameslink, Southern, and Gatwick Express routes. North Terminal passengers comparing rail first use the free inter-terminal shuttle.',
      },
      {
        question: 'Do you cover early-morning pickups from Crawley, Horley, Redhill, and Brighton?',
        answer:
          'Enquiries from Crawley, Horley, Redhill, Horsham, Brighton, Guildford, and surrounding towns are welcome. Fleet availability is checked manually on every request.',
      },
    ],
  },
  {
    slug: 'luton-airport',
    routePath: '/luton-airport-transfers/',
    name: 'Luton Airport',
    iata: 'LTN',
    region: 'London & South East',
    h1: 'Luton Airport Transfers',
    seoTitle: 'Luton Airport Transfers (LTN) – Quotes | GO CAB UK',
    metaDescription:
      'Pre-book Luton Airport (LTN) private hire taxi enquiries across Bedfordshire, Hertfordshire, Milton Keynes, Cambridge, and North London.',
    cardExcerpt:
      'Single-terminal private hire guidance off M1 Junction 10 for North London, Bedfordshire, and Cambridge.',
    intro:
      'London Luton Airport operates a single compact passenger terminal just east of Luton town centre, serving European city breaks, leisure charters, and early-morning departures. A pre-booked private hire transfer takes you directly door-to-door without changing between mainline trains and the Luton DART shuttle.',
    pickupInfo:
      'Arrival collections are coordinated in the designated car park pickup areas close to the single terminal exit walkway (such as the Drop Off & Pick Up zone or authorised short-stay bays). Exact meeting directions and operator contact details are provided once your booking is confirmed.',
    dropoffInfo:
      'Departures drop off at the terminal-adjacent Drop Off & Pick Up zone. As verified on 20 December 2026, Luton charges £9 for up to 12 minutes, plus £1 per additional minute up to a 30-minute maximum stay, using barrier-free ANPR cameras with online payment by midnight the day after travel. Airport fees are separate from GO CAB UK transfer fares and disclosed in your written quote.',
    roadAccess:
      'Located just off M1 Junction 10 via the A1081 dual carriageway, linking Luton directly to North and West London, St Albans, Watford, Milton Keynes, Bedford, and east along the A505 towards Cambridge.',
    terminals: [
      {
        name: 'Luton Single Main Terminal',
        pickupNote:
          'All commercial arrivals exit through one arrivals hall into a compact forecourt plaza. Private hire pickups use the designated nearby car park zones to keep kerbside lanes clear.',
        dropoffNote:
          'Follow A1081 signage for the Drop Off & Pick Up zone. Early-morning departure waves and school holidays can create queues, so allow extra buffer time.',
      },
    ],
    guideSections: [
      {
        heading: 'Drop-Off Charges, Parking & Free Long Stay Option',
        paragraphs: [
          'Luton’s Drop Off & Pick Up area operates cashless ANPR monitoring with no exit barriers. Airport charges can change over time, so drivers and passengers should check the official Luton Airport dropping-off page for current tariffs and deadlines. GO CAB UK separates airport access charges from the vehicle fare and states any applicable fees inside your written quotation.',
          'For passengers wanting to avoid the terminal-zone charge, Luton’s Long Stay Car Park (postcode LU2 9NW) offers free parking for up to two hours with a complimentary shuttle bus to the terminal. Note that shuttle transfers add extra time compared with direct kerbside set-down.',
        ],
      },
      {
        heading: 'Luton DART, Rail & Coach Alternatives',
        paragraphs: [
          'London Luton Airport does not have a mainline railway station built inside the terminal building. Instead, rail travellers use Luton Airport Parkway station and connect via the Luton DART automated shuttle.',
        ],
        bullets: [
          'Luton DART — links Luton Airport Parkway directly to the terminal. As verified on 20 December 2026, a standalone adult single DART ticket costs £4.90 (fares are subject to change; included when purchasing an integrated National Rail ticket to or from Luton Airport).',
          'Coach services — National Express and other operators run direct coaches between the terminal forecourt, Central London, and regional towns.',
          'Pre-booked private hire — removes station transfers with checked suitcases, prams, or late-night landings across Bedfordshire, Hertfordshire, Buckinghamshire, and North London.',
        ],
      },
      {
        heading: 'Nearby Towns & Practical Coverage',
        paragraphs: [
          'Common Luton Airport enquiries cover Luton, Dunstable, Harpenden, St Albans, Watford, Hitchin, Stevenage, Bedford, Milton Keynes, and cross-county journeys toward Cambridge and North/Central London.',
          'Availability across our own fleet is checked manually for every pickup and destination postcode before any booking is confirmed.',
        ],
      },
      {
        heading: 'Vehicle Categories & Manual Quotation Process',
        paragraphs: [
          'Low-cost European flights often mix light weekend bags with family holiday suitcases. A Saloon or Executive car fits up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage; an Estate holds up to 4 passengers plus 4 standard suitcases (23kg max). MPV 6 (up to 5 passengers plus 5 suitcases, or 6 with hand luggage), MPV 7, and 8 Seater Minibus vehicles suit families, ski bags, or larger groups travelling together.',
          'Submit your date, flight number, passenger count, and luggage total for a manually reviewed fixed-fare written quotation. No payment is taken on enquiry.',
        ],
      },
    ],
    keyTransfers: [
      {
        title: 'Luton to North & Central London',
        distanceNote: 'Approx. 34 road miles',
        corridor: 'M1 / A1 southbound',
        description:
          'Direct rides to Hampstead, Camden, St Pancras, Wembley, and Central London postcodes — especially practical after late-night landings.',
        destinationPrefill: 'Central London',
      },
      {
        title: 'Luton to Cambridge & East Anglia',
        distanceNote: 'Approx. 40 road miles',
        corridor: 'A505 / M11 eastbound',
        description:
          'Skip cross-country rail changes by travelling directly across Hertfordshire and Cambridgeshire to colleges, business parks, or home addresses.',
        destinationPrefill: 'Cambridge',
      },
    ],
    popularDestinations: [
      { name: 'Central London', approximateNote: 'Approx. 34 miles south via M1', slug: 'london' },
      { name: 'St Albans & Harpenden', approximateNote: 'South via A1081 / M1 corridor in Hertfordshire' },
      { name: 'Milton Keynes & Bedford', approximateNote: 'North-west via M1 corridor' },
      { name: 'Cambridge', approximateNote: 'Approx. 40 miles north-east via A505', slug: 'cambridge' },
      { name: 'Oxford', approximateNote: 'Approx. 52 miles south-west via A418/M40', slug: 'oxford' },
      { name: 'Birmingham', approximateNote: 'Approx. 86 miles north-west via M1/M6', slug: 'birmingham' },
      { name: 'Nottingham', approximateNote: 'Approx. 95 miles north via M1', slug: 'nottingham' },
    ],
    relatedServiceSlugs: ['airport-transfers', 'family-airport-transfers', 'private-taxi-transfers'],
    faqs: [
      {
        question: 'How does the Luton DART connect to the railway station?',
        answer:
          'The Luton DART is an automated shuttle connecting Luton Airport Parkway railway station directly to the airport terminal. As verified on 20 December 2026, a standalone adult single ticket costs £4.90 (subject to change), or it is included with integrated rail tickets booked to Luton Airport.',
      },
      {
        question: 'What is Luton Airport’s Drop Off & Pick Up charge?',
        answer:
          'As checked on 20 December 2026, Luton’s Drop Off & Pick Up area charges £9 for up to 12 minutes, plus £1 per additional minute (max stay 30 minutes). Airport charges are separate from transfer fares and clearly stated in your written quotation.',
      },
      {
        question: 'Is there a free drop-off alternative at Luton Airport?',
        answer:
          'Yes. Luton Airport’s Long Stay Car Park (postcode LU2 9NW) offers free parking for up to two hours with a complimentary shuttle bus to the terminal. Always check official airport guidance for current rules before travel.',
      },
      {
        question: 'Can I enquire for late-night arrivals or early departures at Luton?',
        answer:
          'Yes. Enter your scheduled landing or departure time and flight number so our team can manually confirm fleet availability for overnight or early-morning journeys.',
      },
      {
        question: 'Which vehicle should I choose for holiday suitcases and pushchairs?',
        answer:
          'A Saloon or Executive car carries up to 3 standard suitcases (23kg max) with 3 passengers (or 4 with hand luggage), while an Estate carries up to 4 standard suitcases with 4 passengers. Choose an MPV 6, MPV 7, or 8 Seater Minibus — or select vehicle recommendation — if carrying pushchairs, ski gear, or multiple large cases.',
      },
    ],
  },
  {
    slug: 'stansted-airport',
    routePath: '/stansted-airport-transfers/',
    name: 'Stansted Airport',
    iata: 'STN',
    region: 'London & South East',
    h1: 'Stansted Airport Transfers',
    seoTitle: 'Stansted Airport Transfers (STN) – Quotes | GO CAB UK',
    metaDescription:
      'Request affordable Stansted Airport (STN) private hire quotes across Essex, Cambridge, Suffolk, Hertfordshire, and East London.',
    cardExcerpt:
      'M11 Junction 8 pickup and drop-off guidance covering Cambridge, Essex, Hertfordshire, and East London.',
    intro:
      'Situated beside M11 Junction 8 in Essex, London Stansted is a major hub for short-haul European and regional flights through one main passenger terminal. Pre-booking a private hire transfer offers door-to-door convenience for early departures and late arrivals across Cambridge, Essex, Hertfordshire, Suffolk, and East London.',
    pickupInfo:
      'Pre-booked arrival pickups take place in the official Short Stay car parks (Green and Blue zones) a short walk from the terminal exit, rather than on the Express Set Down forecourt. Exact zone and meeting instructions are issued once your booking is confirmed.',
    dropoffInfo:
      'Departures drop off at the Express Set Down zone outside the terminal entrance. As verified on 20 December 2026, Stansted charges £10 for up to 15 minutes and £28 for stays over 15 minutes (30-minute maximum), monitored by ANPR cameras with payment due by midnight the day after travel. Airport fees are separate from GO CAB UK transfer fares and disclosed in your written quote.',
    roadAccess:
      'Direct slip-road access off M11 Junction 8 and the A120 trunk road links Stansted south towards the M25 and East London, north straight to Cambridge, and east across Essex toward Braintree, Chelmsford, and Colchester.',
    terminals: [
      {
        name: 'Stansted Main Terminal',
        pickupNote:
          'All commercial arrivals clear customs into one spacious concourse with signed pedestrian walkways to the official Short Stay pickup car parks.',
        dropoffNote:
          'Dedicated M11 slip road leads straight into the Express Set Down loop outside departures check-in. Check live traffic before peak early-morning flight waves.',
      },
    ],
    guideSections: [
      {
        heading: 'Express Set Down, Short Stay & Free Mid Stay Option',
        paragraphs: [
          'Understanding Stansted’s parking zones avoids unnecessary penalty charges. Express Set Down is designed strictly for rapid drop-off (or brief set-down within its strict 30-minute limit) and uses barrier-free ANPR cameras with online or APCOA AutoPay settlement required by 23:59 the next day.',
          'Short Stay car parks (Green and Blue zones) are used when accompanying passengers inside or waiting for incoming flights, carrying higher hourly rates. Any applicable airport access or parking charge is always distinguished from the transfer fare inside your written quotation. Drivers seeking a free option can use the Mid Stay Car Park free for up to 60 minutes (£5 for the second hour, subject to airport tariff changes), linked by a complimentary shuttle bus.',
        ],
      },
      {
        heading: 'Rail & Coach Alternatives from Stansted',
        paragraphs: [
          'Stansted Airport has a railway station directly beneath the terminal concourse, alongside a busy bus and coach station right outside.',
        ],
        bullets: [
          'Train services — rail links connect Stansted Airport directly to London (Liverpool Street and Tottenham Hale) and north to Cambridge and the Midlands. Convenient for solo light-bag travellers heading near those stations.',
          'Coach services — National Express and other coach operators serve Central London, Cambridge, Essex, and regional UK destinations directly from the airport coach bays.',
          'Pre-booked private hire — suited for late-night arrivals after final train departures, families with checked suitcases and buggies, university moves to Cambridge colleges, or door-to-door addresses off rail lines.',
        ],
      },
      {
        heading: 'Nearby Towns & Eastern Counties Coverage',
        paragraphs: [
          'Regular enquiries come from Bishop’s Stortford, Harlow, Saffron Walden, Braintree, Chelmsford, Colchester, and Cambridge — including university colleges and surrounding science parks — as well as East and Central London.',
          'Availability across our own fleet is verified manually for every postcode before confirmation; GO CAB UK does not claim guaranteed coverage without confirming a vehicle.',
        ],
      },
      {
        heading: 'Vehicle Suitability & Booking Confirmation',
        paragraphs: [
          'Choose a Saloon or Executive car for up to 3 passengers plus 3 standard suitcases (23kg max), or 4 with hand luggage; an Estate for up to 4 passengers plus 4 standard suitcases (23kg max); or an MPV 6, MPV 7, or 8 Seater Minibus for groups and extra bags. Note folding pushchairs or oversized luggage inside the enquiry form.',
          'Submitting an enquiry takes no payment. We review your terminal timing, postcode, and luggage count manually before emailing a fixed-fare written quotation.',
        ],
      },
    ],
    keyTransfers: [
      {
        title: 'Stansted to Cambridge Transfers',
        distanceNote: 'Approx. 30 road miles',
        corridor: 'M11 northbound',
        description:
          'Direct motorway route straight to Cambridge city centre, university colleges, and surrounding science parks with space for extra luggage.',
        destinationPrefill: 'Cambridge',
      },
      {
        title: 'Stansted to East & Central London',
        distanceNote: 'Approx. 38–42 road miles',
        corridor: 'M11 / A12 / A13 southbound',
        description:
          'Practical alternative for late-night arrivals or family groups travelling to Stratford, Canary Wharf, Liverpool Street, or Central London hotels.',
        destinationPrefill: 'Central London',
      },
    ],
    popularDestinations: [
      { name: 'Cambridge', approximateNote: 'Approx. 30 miles north via M11', slug: 'cambridge' },
      { name: 'Bishop’s Stortford & Harlow', approximateNote: 'Nearby Hertfordshire & Essex towns off M11' },
      { name: 'Chelmsford & Colchester', approximateNote: 'East across Essex via A120 / A12' },
      { name: 'Central London', approximateNote: 'Approx. 38–42 miles south-west via M11', slug: 'london' },
      { name: 'Oxford', approximateNote: 'Approx. 92 miles west via M11/M25/M40', slug: 'oxford' },
      { name: 'Nottingham', approximateNote: 'Approx. 105 miles north-west via A14/M1', slug: 'nottingham' },
    ],
    relatedServiceSlugs: ['airport-transfers', 'city-to-city-transfers', 'family-airport-transfers'],
    faqs: [
      {
        question: 'What is Stansted’s Express Set Down charge and how is it shown in my quote?',
        answer:
          'As checked on 20 December 2026, Express Set Down costs £10 for up to 15 minutes and £28 over 15 minutes (max stay 30 minutes). Airport charges are separate from transfer fares and are disclosed clearly in your written quotation before confirmation.',
      },
      {
        question: 'What is the difference between Express Set Down, Short Stay, and Mid Stay at Stansted?',
        answer:
          'Express Set Down is for rapid forecourt drop-offs. Short Stay (Green and Blue zones) is for arrival pickups and longer stays at higher hourly rates. Mid Stay offers up to one free hour with a free shuttle bus to the terminal. Always verify current airport tariffs before travel.',
      },
      {
        question: 'Is Stansted well connected for Cambridge colleges and science parks?',
        answer:
          'Yes. Stansted sits right beside M11 Junction 8 south of Cambridge, making direct private hire enquiries straightforward for city centre colleges, business parks, and surrounding villages, subject to fleet availability.',
      },
      {
        question: 'Should I use the train or a private hire car for late-night Stansted landings?',
        answer:
          'Direct trains from beneath the terminal work well during daytime hours for solo light-bag travellers. After late-night landings or with heavy luggage and children, pre-booked private hire removes station waits and onward connections.',
      },
      {
        question: 'Which vehicle fits a family of five travelling to Stansted with checked bags?',
        answer:
          'Choose MPV 6, MPV 7 Seater, or 8 Seater Minibus (or select vehicle recommendation) and enter exact checked suitcases, hand luggage, and pushchair details so we verify space manually before quoting.',
      },
    ],
  },
  {
    slug: 'london-city-airport',
    routePath: '/london-city-airport-transfers/',
    name: 'London City Airport',
    iata: 'LCY',
    region: 'London & South East',
    h1: 'London City Airport Transfers',
    seoTitle: 'London City Airport Transfers (LCY) – Quotes | GO CAB UK',
    metaDescription:
      'Get direct London City Airport (LCY) transfer quotes to Canary Wharf, the City of London, Central London, and beyond. Our own fleet and drivers.',
    cardExcerpt:
      'Royal Docks guide covering drop-off rules, DLR and Elizabeth line links, and direct transfers across London.',
    intro:
      'Positioned inside London’s Royal Docks east of Canary Wharf, London City Airport serves business travellers and regional UK and European flyers through one compact terminal. While Heathrow Airport transfers remain our primary focus, GO CAB UK operates direct LCY transfers with our own fleet and our own drivers—giving you one point of contact from quote request to drop-off.',
    pickupInfo:
      'Arrival pickups are handled directly from the designated Pick-Up Area and on-site car park (E16 2PB) outside the single terminal, separate from the rapid drop-off forecourt. Exact meeting instructions and driver contact details from the GO CAB UK team are shared once your booking is confirmed.',
    dropoffInfo: `Departing passengers are dropped off outside the main terminal door. According to London City Airport’s official terms (last checked ${LONDON_CITY_DROP_OFF_FEE.verifiedDate}), the drop-off forecourt charge is ${LONDON_CITY_DROP_OFF_FEE.baseCharge} for up to ${LONDON_CITY_DROP_OFF_FEE.baseMinutes} minutes, plus ${LONDON_CITY_DROP_OFF_FEE.additionalPerMinute} per additional minute up to a maximum stay of ${LONDON_CITY_DROP_OFF_FEE.maxStayMinutes} minutes, payable by ${LONDON_CITY_DROP_OFF_FEE.paymentDeadline}. Because airport charges can change, we check current terms when preparing your direct written quote.`,
    roadAccess:
      'Accessed via the A1020 and A13 (Newham Way), connecting west toward Canary Wharf, the City of London, and Central London, south across the river crossings toward Greenwich and Kent, and east toward the M25.',
    terminals: [
      {
        name: 'London City Single Terminal',
        pickupNote:
          'One compact arrivals concourse leads straight out to the designated on-site Pick-Up Area and short-stay car park (E16 2PB), keeping walking distances short even with checked suitcases.',
        dropoffNote:
          'Direct A1020 forecourt access sits right outside check-in desks for departures; the forecourt is monitored by ANPR cameras and strictly for quick drop-offs.',
      },
    ],
    guideSections: [
      {
        heading: 'Forecourt Drop-Off Charges vs. Passenger Pick-Up Area',
        paragraphs: [
          `London City Airport separates quick departure drop-offs from passenger arrivals. The terminal forecourt uses ANPR cameras and applies the airport’s drop-off charge (${LONDON_CITY_DROP_OFF_FEE.baseCharge} for up to ${LONDON_CITY_DROP_OFF_FEE.baseMinutes} minutes, then ${LONDON_CITY_DROP_OFF_FEE.additionalPerMinute} per extra minute, maximum stay ${LONDON_CITY_DROP_OFF_FEE.maxStayMinutes} minutes, payable by ${LONDON_CITY_DROP_OFF_FEE.paymentDeadline}, as last checked ${LONDON_CITY_DROP_OFF_FEE.verifiedDate}). Drivers collecting arriving flights use the separate on-site Pick-Up Area car park (E16 2PB), where duration-based parking tariffs apply.`,
          'Airport access charges are set independently by London City Airport and may change without notice. When you request a quote directly from GO CAB UK, we factor current airport charges, London Congestion Charge applicability, or river crossing tolls into your written quotation clearly before you decide to confirm.',
        ],
      },
      {
        heading: 'DLR, Elizabeth Line & Local Bus Connections',
        paragraphs: [
          'London City Airport is well served by East London public transport, making it straightforward to compare rail options against a direct private transfer depending on your luggage and destination.',
        ],
        bullets: [
          'Docklands Light Railway (DLR) — London City Airport has its own dedicated on-site DLR station with step-free access straight to the terminal, ideal for light-bag journeys toward Canning Town, Bank, Tower Gateway, or Woolwich Arsenal.',
          'Elizabeth line — there is no direct Elizabeth line station at the terminal; travellers alight at Custom House and complete the final stretch on a local TfL bus route (such as 300 or 473).',
          'Direct GO CAB UK transfer — practical for business travellers carrying presentation equipment, families with suitcases or pushchairs, early-morning departures, late-evening arrivals, or door-to-door addresses without station changes.',
        ],
      },
      {
        heading: 'Canary Wharf, Central London & Surrounding Areas',
        paragraphs: [
          'Our own drivers cover direct London City Airport journeys to Canary Wharf, the City of London, Shoreditch, Docklands hotels, the West End, Westminster, Kensington, and Paddington, as well as longer UK trips to Cambridge, Oxford, and connections across London.',
          'If your wider itinerary includes West London flights, Heathrow Airport remains our primary service focus alongside our UK-wide coverage. Submit your exact pickup and destination postcodes so our team can confirm vehicle availability manually across our own fleet.',
        ],
      },
      {
        heading: 'Our Own Fleet, Vehicle Categories & Direct Booking',
        paragraphs: [
          'GO CAB UK operates its own fleet and its own drivers—your booking is handled directly by us from quotation to completion. Choose a Saloon or Executive car for up to 3 passengers plus 3 standard suitcases (23kg max), or 4 with hand luggage; an Estate for up to 4 passengers plus 4 standard suitcases (23kg max); or an MPV 6, MPV 7, or 8 Seater Minibus when travelling with colleagues, family, or extra luggage.',
          'To get your airport transfer quote, enter your flight details, postcode, passenger count, and luggage above. We review every enquiry manually and send a clear written quotation; your booking is only confirmed once you accept the quote and receive confirmation from GO CAB UK. No payment is taken on enquiry.',
        ],
      },
    ],
    keyTransfers: [
      {
        title: 'London City to Canary Wharf & The City',
        distanceNote: 'Approx. 4–8 road miles',
        corridor: 'A1020 / A13 / Limehouse Link',
        description:
          'Direct transfers in our own vehicles to Docklands offices, Liverpool Street, Bank, and hotel postcodes without station interchanges.',
        destinationPrefill: 'Canary Wharf',
      },
      {
        title: 'London City to Central & West London',
        distanceNote: 'Approx. 8–12 road miles',
        corridor: 'A13 / Embankment / A40',
        description:
          'Door-to-door rides to West End hotels, Paddington, and Kensington, with any applicable Congestion Charge noted clearly in your written quote.',
        destinationPrefill: 'Central London',
      },
    ],
    popularDestinations: [
      { name: 'Canary Wharf', approximateNote: 'Approx. 4 miles west via A1020' },
      { name: 'Central London', approximateNote: 'Approx. 8–10 miles west via A13/Limehouse', slug: 'london' },
      { name: 'Cambridge', approximateNote: 'Approx. 58 miles north via M11', slug: 'cambridge' },
      { name: 'Oxford', approximateNote: 'Approx. 65 miles west via A13/A40/M40', slug: 'oxford' },
    ],
    relatedRouteSlugs: ['heathrow-to-central-london'],
    relatedServiceSlugs: ['airport-transfers', 'private-taxi-transfers', 'city-to-city-transfers'],
    faqs: [
      {
        question: 'How does the London City Airport drop-off charge work?',
        answer: `Official airport drop-off terms (checked ${LONDON_CITY_DROP_OFF_FEE.verifiedDate}) charge ${LONDON_CITY_DROP_OFF_FEE.baseCharge} for up to ${LONDON_CITY_DROP_OFF_FEE.baseMinutes} minutes and ${LONDON_CITY_DROP_OFF_FEE.additionalPerMinute} per additional minute, up to a maximum stay of ${LONDON_CITY_DROP_OFF_FEE.maxStayMinutes} minutes. Payment is due by ${LONDON_CITY_DROP_OFF_FEE.paymentDeadline}. Because airport charges can change, we check current terms when issuing your written quote.`,
      },
      {
        question: 'Where do GO CAB UK drivers meet arriving passengers at London City Airport?',
        answer:
          'Arrival collections use the designated on-site Pick-Up Area car park (E16 2PB) rather than the rapid drop-off forecourt. Once your written quotation is accepted and your booking is confirmed, GO CAB UK sends clear meeting details directly.',
      },
      {
        question: 'Does the Elizabeth line go directly to London City Airport?',
        answer:
          'No. The DLR has an on-site station directly at London City Airport with step-free access to the terminal. Travellers using the Elizabeth line must change at Custom House onto a local TfL bus (such as route 300 or 473) to reach the airport.',
      },
      {
        question: 'Are London Congestion Charge or river crossing tolls shown in my quote?',
        answer:
          'Yes. Any route-specific charges such as Congestion Charge, river crossing tolls, or airport access charges are reviewed and stated clearly inside your written quotation before you confirm.',
      },
      {
        question: 'Does GO CAB UK run London City transfers with its own fleet?',
        answer:
          'Yes. GO CAB UK operates its own fleet with our own drivers and manages every enquiry, written quote, and confirmed booking directly. Choose from Saloon, Executive, Estate, MPV 6, MPV 7, or 8 Seater Minibus vehicles according to your passengers and luggage.',
      },
    ],
  },
  {
    slug: 'manchester-airport',
    routePath: '/manchester-airport-transfers/',
    name: 'Manchester Airport',
    iata: 'MAN',
    region: 'Midlands & North',
    h1: 'Manchester Airport Transfers',
    seoTitle: 'Manchester Airport Transfers (MAN) – Quotes | GO CAB UK',
    metaDescription:
      'Request Manchester Airport (MAN) private hire quotes for Terminals 2 and 3 across Greater Manchester, Liverpool, Leeds, and Sheffield.',
    cardExcerpt:
      'Terminals 2 and 3 transfer guide off M56 Junction 5 for Manchester, Liverpool, Leeds, and Sheffield.',
    intro:
      'Manchester Airport is the primary international gateway serving Northern England, operating passenger flights through Terminals 2 and 3. Most airlines use Terminal 2, while Ryanair operates from Terminal 3. Confirm your terminal and check-in arrangements with your airline before travelling.',
    pickupInfo:
      'Pre-booked private hire pickups are coordinated from the designated multi-storey Pick Up car parks serving Terminals 2 and 3 — never from rapid drop-off lanes, where pickups incur strict enforcement charges. Confirmed bookings include exact meeting directions directly from GO CAB UK.',
    dropoffInfo:
      'Outbound passengers use the official drop-off areas for Terminal 2 (M90 5PH) and Terminal 3 (M90 1NN). As verified on 20 December 2026, both charge £5.50 for 5 minutes, £6.50 for 10 minutes, and £25 up to 30 minutes (max stay 30 minutes; online payment by midnight the day after). Airport fees are separate from GO CAB UK transfer fares and disclosed in your written quotation.',
    roadAccess:
      'Immediately off M56 Junction 5, connecting smoothly to the M60 orbital ring road, the M62 trans-Pennine corridor to Liverpool and Leeds, and the M6 north and south.',
    terminals: [
      {
        name: 'Manchester Terminal 2',
        pickupNote:
          'Main passenger terminal used by most airlines for domestic, European, and long-haul flights. Pre-booked private hire collections use the designated T2 Pick Up multi-storey car park area.',
        dropoffNote:
          'Dedicated forecourt ramp serves T2 departures directly (M90 5PH). Allow extra time during busy summer school-holiday peaks and confirm your terminal with your airline before travelling.',
      },
      {
        name: 'Manchester Terminal 3 (and former Terminal 1 check-in for Ryanair)',
        pickupNote:
          'Terminal 3 serves Ryanair flights. The former Terminal 1 departures lounge is closed and no longer operates as a normal passenger terminal, but its check-in hall remains open for Ryanair passengers only. After clearing security there, Ryanair passengers walk through to access the Terminal 3 Departures Lounge.',
        dropoffNote:
          'Follow your airline’s latest booking confirmation for exact check-in and drop-off instructions (M90 1NN for T3), especially when flying with Ryanair via the former Terminal 1 check-in hall.',
      },
    ],
    guideSections: [
      {
        heading: 'Drop-Off Rules, Pick-Up Car Parks & Free JetParks 1 Option',
        paragraphs: [
          'Manchester Airport enforces ANPR camera monitoring across all drop-off zones and applies heavy penalty charges if drivers attempt to collect arriving passengers inside drop-off lanes. Pre-booked arrival collections therefore take place inside designated multi-storey Pick Up areas.',
          'Airport parking and drop-off charges are set independently by Manchester Airport and may change; any applicable fees are clearly separated from the transfer fare inside your written quotation. A free drop-off alternative is available at JetParks 1 (postcode M90 5AZ), linked to the terminals by a 24/7 free shuttle bus.',
        ],
      },
      {
        heading: 'Metrolink Tram, Rail & Coach Alternatives',
        paragraphs: [
          'Manchester Airport’s integrated ground transport interchange sits centrally between the terminals via covered walkways, uniting rail, tram, and coach services.',
        ],
        bullets: [
          'Manchester Metrolink (trams) — frequent direct tram services run between the airport and Manchester city centre (including Piccadilly) using Bee Network contactless or paper tickets.',
          'National Rail station — heavy rail links serve destinations across North West England and Yorkshire. Always check live timetables ahead of travel for planned engineering works.',
          'Coach services — National Express coaches link the airport directly with Northern cities and long-distance routes.',
          'Pre-booked private hire — ideal for trans-Pennine luggage, families, late-night landings, group travel, or direct addresses outside city centre stations.',
        ],
      },
      {
        heading: 'Northern England Destinations & Coverage',
        paragraphs: [
          'Enquiries cover Greater Manchester (city centre, Salford Quays, Stockport, Altrincham, Trafford), Cheshire, Merseyside (Liverpool, Warrington), Lancashire, and across the Pennines into Yorkshire (Leeds, Bradford, Sheffield, York).',
          'Availability is verified manually across our own fleet for every postcode before any booking is confirmed.',
        ],
      },
      {
        heading: 'Vehicle Suitability & Quotation Process',
        paragraphs: [
          'Long-haul and family flights through Manchester often involve extra bags or pushchairs. A Saloon or Executive car fits up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage; an Estate holds up to 4 passengers plus 4 standard suitcases (23kg max). MPV 6 (up to 5 passengers plus 5 suitcases, or 6 with hand luggage), MPV 7, and 8 Seater Minibus vehicles suit groups sharing a single transfer across the M56 or M62.',
          'Every request is reviewed manually to confirm operator availability, vehicle sizing, and any airport charges before emailing your fixed-fare written quote. No payment is taken on enquiry.',
        ],
      },
    ],
    keyTransfers: [
      {
        title: 'Manchester Airport to City Centre',
        distanceNote: 'Approx. 9–11 road miles',
        corridor: 'M56 / A5103 Princess Parkway',
        description:
          'Direct rides to city centre hotels, Piccadilly, Salford Quays, and university campuses across Manchester.',
        destinationPrefill: 'Manchester City Centre',
      },
      {
        title: 'Manchester Airport to Liverpool & Leeds',
        distanceNote: 'Approx. 36–53 road miles',
        corridor: 'M56 / M62 trans-Pennine corridor',
        description:
          'Popular regional airport links for families, students, and small groups sharing a saloon, executive, estate, or MPV vehicle.',
        destinationPrefill: 'Liverpool',
      },
    ],
    popularDestinations: [
      { name: 'Manchester City Centre', approximateNote: 'Approx. 9–11 miles north via M56/A5103', slug: 'manchester' },
      { name: 'Stockport & Altrincham', approximateNote: 'Nearby South Manchester & Cheshire towns' },
      { name: 'Liverpool', approximateNote: 'Approx. 36 miles west via M56/M62', slug: 'liverpool' },
      { name: 'Sheffield', approximateNote: 'Approx. 45 miles east via A57/A628', slug: 'sheffield' },
      { name: 'Leeds', approximateNote: 'Approx. 53 miles north-east via M62', slug: 'leeds' },
      { name: 'Birmingham', approximateNote: 'Approx. 82 miles south via M6', slug: 'birmingham' },
    ],
    relatedRouteSlugs: ['heathrow-to-manchester'],
    relatedServiceSlugs: ['airport-transfers', 'long-distance-transfers', 'city-to-city-transfers'],
    faqs: [
      {
        question: 'Which Manchester terminal should I add in the enquiry form?',
        answer:
          'Manchester Airport operates passenger flights through Terminals 2 and 3. Most airlines use Terminal 2, and Ryanair uses Terminal 3. The former Terminal 1 departures lounge is closed, though its check-in hall remains open for Ryanair passengers only. Always confirm your terminal and check-in arrangements with your airline and enter those details alongside your flight number.',
      },
      {
        question: 'Is Manchester Airport Terminal 1 still open?',
        answer:
          'No, the former Terminal 1 departures lounge is closed. According to Manchester Airport’s official guidance, the former Terminal 1 check-in hall remains in use for Ryanair passengers only, who walk through after security to reach the Terminal 3 Departures Lounge. Check your airline’s instructions before travelling.',
      },
      {
        question: 'How do Manchester Airport drop-off charges and the free alternative work?',
        answer:
          'As checked on 20 December 2026, T2 (M90 5PH) and T3 (M90 1NN) drop-off zones charge £5.50 for 5 minutes and £6.50 for 10 minutes (max 30 minutes). Drivers can use JetParks 1 (M90 5AZ) free with a 24/7 shuttle bus. Pickups must use designated Pick Up car parks, not drop-off lanes.',
      },
      {
        question: 'Should I take the Metrolink tram, train, or a private hire car?',
        answer:
          'The Metrolink tram and rail station sit centrally between the terminals and suit solo light-bag travellers heading to central Manchester. Check live rail updates for engineering works. Private hire suits groups, bulky bags, late arrivals, and direct journeys to Cheshire, Merseyside, or Yorkshire.',
      },
      {
        question: 'Do you cover long-distance trips from Manchester Airport to Yorkshire?',
        answer:
          'Yes. Enquiries to Leeds, Bradford, Sheffield, and York are welcomed, subject to verified availability across our own fleet.',
      },
    ],
  },
  {
    slug: 'birmingham-airport',
    routePath: '/birmingham-airport-transfers/',
    name: 'Birmingham Airport',
    iata: 'BHX',
    region: 'Midlands & North',
    h1: 'Birmingham Airport Transfers',
    seoTitle: 'Birmingham Airport Transfers (BHX) – Quotes | GO CAB UK',
    metaDescription:
      'Request affordable Birmingham Airport (BHX) private hire quotes across the West Midlands, NEC, Coventry, Nottingham, Oxford, and Leicester.',
    cardExcerpt:
      'M42 Junction 6 and NEC transfer guide serving Birmingham, Coventry, Nottingham, and Oxford.',
    intro:
      'Located beside the NEC exhibition campus in Solihull, Birmingham Airport serves central England through one unified passenger terminal handling domestic, European, and long-haul flights. Submit your journey details for a manually confirmed written quotation tailored to your passengers and luggage.',
    pickupInfo:
      'Arrival pickups use the designated short-stay parking areas facing the terminal concourse (Car Parks 1, 2, 3, or 5) rather than rapid drop-off zones. Final meeting instructions and operator contact details are provided once your booking is confirmed.',
    dropoffInfo:
      'Departing passengers may be set down at the official Drop-Off Car Park (a short walk or shuttle transfer from the terminal) or the Premium Set Down area directly outside the building. Check official Birmingham Airport pages for current tariffs; any applicable access or parking charges are separated from the transfer fare inside your written quotation.',
    roadAccess:
      'Situated immediately off M42 Junction 6, giving direct motorway links to the M6, M5, and M40 south towards Oxford and London, plus the A45 Coventry Road corridor into central Birmingham and Coventry.',
    terminals: [
      {
        name: 'Birmingham Single Main Terminal',
        pickupNote:
          'Combined international and domestic arrivals exit into one concourse next to the free Air-Rail Link serving Birmingham International Station and the NEC campus.',
        dropoffNote:
          'Main airport access road branches off M42 Junction 6 and the A45; allow extra time during major NEC trade shows, concerts, and weekday commuter peaks.',
      },
    ],
    guideSections: [
      {
        heading: 'Drop-Off Zones, Pick-Up Car Parks & Airport Charges',
        paragraphs: [
          'Birmingham Airport distinguishes clearly between quick drop-off areas (Drop-Off Car Park and Premium Set Down) and designated arrival pickup car parks (Car Parks 1, 2, 3, and 5). All drop-off areas operate ticketless ANPR monitoring with strict stay limits and payment deadlines.',
          'Because airport parking tariffs can change without notice, we do not hardcode fixed BHX fee amounts here — please verify current charges on Birmingham Airport’s official parking pages. GO CAB UK discloses any applicable drop-off or short-stay car park charge separately from the transfer fare inside your written quotation before confirmation.',
        ],
      },
      {
        heading: 'Air-Rail Link, Train & Coach Alternatives',
        paragraphs: [
          'Birmingham Airport is linked directly to the national rail network through Birmingham International railway station, making public transport easy to compare with pre-booked road travel.',
        ],
        bullets: [
          'Free Air-Rail Link — connects the main terminal upper level directly with Birmingham International railway station and the NEC exhibition campus.',
          'National Rail connections — trains from Birmingham International serve Birmingham New Street, Coventry, London, and regional Midlands hubs. Practical for solo light-bag travellers heading near rail stations.',
          'Coach services — National Express runs direct coaches linking Birmingham Airport with Midlands towns and long-distance UK destinations.',
          'Pre-booked private hire — useful for families, groups sharing one vehicle, late-night landings, bulky exhibition equipment, or door-to-door addresses off rail routes.',
        ],
      },
      {
        heading: 'Surrounding Midlands Coverage & NEC Travel',
        paragraphs: [
          'Passengers regularly request Birmingham Airport quotes covering Solihull, the NEC and Resorts World venues, central Birmingham, Coventry, Wolverhampton, Walsall, Warwick, Leamington Spa, Leicester, Nottingham, Oxford, and Sheffield.',
          'Operator coverage is checked manually for every pickup and destination postcode before any booking is confirmed.',
        ],
      },
      {
        heading: 'Choosing a Vehicle & Booking Enquiry Process',
        paragraphs: [
          'A Saloon or Executive car suits up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage (business flyers or couples). An Estate provides space for up to 4 passengers plus 4 standard suitcases (23kg max), while MPV 6 (up to 5 passengers plus 5 suitcases, or 6 with hand luggage), MPV 7, and 8 Seater Minibus vehicles help families, holiday groups, or exhibition teams keep passengers and luggage together.',
          'No payment is taken when submitting an enquiry. Our team checks fleet availability and vehicle capacity manually before emailing your written fixed-fare quotation.',
        ],
      },
    ],
    keyTransfers: [
      {
        title: 'BHX to Birmingham City Centre & NEC',
        distanceNote: 'Approx. 10 road miles',
        corridor: 'A45 Coventry Road corridor',
        description:
          'Straightforward transfers between BHX, Solihull business parks, NEC hotels, and central Birmingham offices.',
        destinationPrefill: 'Birmingham City Centre',
      },
      {
        title: 'BHX to Nottingham, Oxford & Leicester',
        distanceNote: 'Approx. 35–65 road miles',
        corridor: 'M42 / A42 / M1 / M40',
        description:
          'Direct regional links avoiding station interchanges with heavy family or business luggage.',
        destinationPrefill: 'Nottingham',
      },
    ],
    popularDestinations: [
      { name: 'Birmingham City Centre', approximateNote: 'Approx. 10 miles west via A45', slug: 'birmingham' },
      { name: 'Solihull, NEC & Coventry', approximateNote: 'Local West Midlands venues via A45 / M42' },
      { name: 'Nottingham', approximateNote: 'Approx. 48 miles north-east via M42/A42', slug: 'nottingham' },
      { name: 'Oxford', approximateNote: 'Approx. 65 miles south via M40', slug: 'oxford' },
      { name: 'Sheffield', approximateNote: 'Approx. 76 miles north via M42/M1', slug: 'sheffield' },
      { name: 'Bristol', approximateNote: 'Approx. 95 miles south-west via M5', slug: 'bristol' },
    ],
    relatedServiceSlugs: ['airport-transfers', 'city-to-city-transfers', 'long-distance-transfers'],
    faqs: [
      {
        question: 'Where do pre-booked drivers drop off and pick up at Birmingham Airport?',
        answer:
          'Drop-offs use either the Drop-Off Car Park (walkable or shuttle to the terminal) or Premium Set Down right outside the terminal. Arrival pickups are directed to Car Parks 1, 2, 3, or 5 rather than drop-off zones. Exact meeting instructions are shared after confirmation.',
      },
      {
        question: 'Are Birmingham Airport parking and drop-off charges included or listed separately?',
        answer:
          'Because airport tariffs can change, we verify current official charges when reviewing your request. Any applicable drop-off or short-stay car park charge is clearly disclosed separately from the vehicle fare inside your written quotation before confirmation.',
      },
      {
        question: 'How does the Air-Rail Link connect BHX to the train station?',
        answer:
          'Birmingham Airport runs a free automated Air-Rail Link connecting the main terminal directly to Birmingham International railway station and the NEC. Check live rail services for Birmingham New Street, Coventry, and wider UK connections.',
      },
      {
        question: 'Can I book a transfer to the NEC Birmingham or surrounding hotels?',
        answer:
          'Yes. Enter the NEC hall, Resorts World, or hotel postcode in the booking form. Allow extra time during major exhibitions and concert evenings when M42 Junction 6 traffic can build.',
      },
      {
        question: 'Do you cover Wolverhampton, Coventry, Solihull, and Leicester?',
        answer:
          'Enquiries across the West and East Midlands are welcome. Submit your exact postcode so our team can manually check availability across our own fleet before quoting.',
      },
    ],
  },
  {
    slug: 'bristol-airport',
    routePath: '/bristol-airport-transfers/',
    name: 'Bristol Airport',
    iata: 'BRS',
    region: 'South West & Wales',
    h1: 'Bristol Airport Transfers',
    seoTitle: 'Bristol Airport Transfers (BRS) – Quotes | GO CAB UK',
    metaDescription:
      'Request direct Bristol Airport (BRS) transfer quotes for Bristol, Bath, Cardiff, Newport, and Somerset. GO CAB UK operates its own fleet and drivers.',
    cardExcerpt:
      'A38 hilltop airport guide covering Drop & Go, Waiting Zone, Airport Flyer coaches, and direct transfers.',
    intro:
      'Located south-west of the city off the A38, Bristol Airport serves South West England and South Wales with no direct rail station at the terminal doors. Alongside our primary focus on Heathrow Airport transfers, GO CAB UK provides direct BRS transfers across the UK using our own fleet and our own drivers.',
    pickupInfo:
      'Arrival pickups are arranged directly using Bristol Airport’s Short Stay & Pick Up car park or the Drop Off & Pick Up (Drop & Go) area on the Transport Interchange. Exact meeting instructions and direct contact details from the GO CAB UK team are confirmed in writing after you accept your quote.',
    dropoffInfo:
      'Outbound passengers are dropped off at the Drop & Go zone beside the Transport Interchange, a short walk from departures. Bristol Airport’s ANPR-monitored drop-off charges may change, so please check the airport’s official parking pages; any applicable airport charges are noted clearly inside your written quotation.',
    roadAccess:
      'Direct access to the A38 Bridgwater Road linking north into central Bristol, south-west via the M5 toward Somerset and Devon, east toward Bath, and across the M4 Prince of Wales Bridge into Newport and Cardiff.',
    terminals: [
      {
        name: 'Bristol Single Main Terminal',
        pickupNote:
          'All arrivals exit into one ground-floor concourse a short walk across the plaza to the Transport Interchange, Short Stay & Pick Up car park, and coach bays.',
        dropoffNote:
          'Single hilltop approach off the A38; allow extra margin during foggy winter mornings, roadworks, or busy school-holiday departure waves.',
      },
    ],
    guideSections: [
      {
        heading: 'Drop & Go, Short Stay & Free Waiting Zone Rules',
        paragraphs: [
          'Bristol Airport manages vehicle access with cashless, ticketless ANPR cameras. The Drop Off & Pick Up (Drop & Go) zone sits on the Transport Interchange for quick set-downs and collections, while Short Stay & Pick Up suits slightly longer arrival meetings within walking distance of the terminal.',
          'A free Waiting Zone offers up to one hour of parking before collecting arriving passengers, connected via shuttle bus to the terminal area (check official Bristol Airport pages for any temporary site relocations and current tariffs). GO CAB UK discloses any applicable airport access or parking charge separately inside your direct written quotation.',
        ],
      },
      {
        heading: 'Airport Flyer & Coach Connections',
        paragraphs: [
          'Because Bristol Airport has no direct railway station, road and coach links carry all terminal traffic. Understanding the official bus options makes it easy to decide between public transport and a direct private transfer.',
        ],
        bullets: [
          'Airport Flyer A1 (Bristol) — links Bristol Airport with Bedminster, Bristol Temple Meads railway station, and Bristol Bus Station.',
          'Airport Flyer A2, A3 & A4 — regional routes serving Portishead, Clevedon, Nailsea and Backwell (A2), Weston-super-Mare (A3), and Bath, Saltford and Keynsham (A4).',
          'National Express coaches — connect Bristol Airport with UK cities and long-distance routes.',
          'Direct GO CAB UK transfer — convenient for families, cross-Severn journeys to Cardiff or Newport, late-night arrivals, heavy holiday luggage, or addresses away from coach stops.',
        ],
      },
      {
        heading: 'Bristol City Centre, Bath & Cardiff Journeys',
        paragraphs: [
          'We handle direct quote enquiries covering Clifton, Harbourside, Temple Meads, Bristol hotels, Bath, Weston-super-Mare, Newport, Cardiff, Oxford, and Birmingham, as well as longer UK connections including Heathrow Airport.',
          'Every request is checked manually against availability across our own fleet for your postcode—we do not guarantee availability at every location until our team reviews and confirms your booking.',
        ],
      },
      {
        heading: 'Our Own Fleet, Vehicle Categories & Booking Process',
        paragraphs: [
          'GO CAB UK is a direct transport company operating its own vehicles and drivers, managing every booking and customer conversation ourselves. Select a Saloon or Executive car (up to 3 passengers plus 3 standard suitcases, or 4 with hand luggage), an Estate (up to 4 passengers plus 4 standard suitcases, 23kg max), or an MPV 6, MPV 7, or 8 Seater Minibus for larger families and groups.',
          'Use the enquiry form to book your airport transfer directly: share your flight number, postcode, passenger count, and luggage details. We send a written quotation after manual review, and your journey is confirmed only once you accept our quote and receive confirmation from GO CAB UK.',
        ],
      },
    ],
    keyTransfers: [
      {
        title: 'Bristol Airport to Bristol & Bath',
        distanceNote: 'Approx. 8–19 road miles',
        corridor: 'A38 / A37 / A368',
        description:
          'Direct rides in our own fleet to Clifton, Temple Meads, Bristol hotels, and Bath addresses without changing buses with suitcases.',
        destinationPrefill: 'Bristol City Centre',
      },
      {
        title: 'Bristol Airport to Cardiff & South Wales',
        distanceNote: 'Approx. 52 road miles',
        corridor: 'M5 / M4 via Prince of Wales Bridge',
        description:
          'Cross-Severn private transfers linking Newport and Cardiff directly with Bristol Airport departures and late-night landings.',
        destinationPrefill: 'Cardiff',
      },
    ],
    popularDestinations: [
      { name: 'Bristol City Centre', approximateNote: 'Approx. 8–10 miles north via A38', slug: 'bristol' },
      { name: 'Cardiff', approximateNote: 'Approx. 52 miles north-west via M5/M4', slug: 'cardiff' },
      { name: 'Oxford', approximateNote: 'Approx. 78 miles east via M4/A420', slug: 'oxford' },
      { name: 'Birmingham', approximateNote: 'Approx. 98 miles north via M5', slug: 'birmingham' },
    ],
    relatedServiceSlugs: ['airport-transfers', 'family-airport-transfers', 'long-distance-transfers'],
    faqs: [
      {
        question: 'Where do GO CAB UK drivers drop off and pick up at Bristol Airport?',
        answer:
          'Departures use the Drop & Go area on the Transport Interchange beside the terminal. Arrival pickups are arranged at Short Stay & Pick Up or Drop & Go, with exact instructions sent directly by GO CAB UK once your booking is confirmed.',
      },
      {
        question: 'Is there a free waiting area at Bristol Airport?',
        answer:
          'Bristol Airport provides a free Waiting Zone allowing up to one hour of parking before driving to collect arriving passengers, connected by shuttle bus. Check the official Bristol Airport website before travel for any temporary site updates.',
      },
      {
        question: 'How do Airport Flyer coaches compare to a direct GO CAB UK transfer?',
        answer:
          'The A1 links Bristol Temple Meads and the city centre, while A2, A3, and A4 serve nearby towns and Bath. These suit light-bag solo flyers near bus stops, whereas a direct GO CAB UK transfer avoids interchanges for families, groups, bulky bags, or South Wales addresses.',
      },
      {
        question: 'Do you cover Bristol Airport journeys to Bath, Cardiff, and Newport?',
        answer:
          'Yes. Enter your Bath, Newport, or Cardiff postcode in the enquiry form. GO CAB UK checks availability directly across our own fleet before issuing your written quotation.',
      },
      {
        question: 'Which vehicle size should I choose for Bristol Airport holiday luggage?',
        answer:
          'Choose a Saloon or Executive car for up to 3 passengers plus 3 standard suitcases (23kg max), or 4 with hand luggage; an Estate for up to 4 passengers plus 4 standard suitcases (23kg max); or an MPV 6, MPV 7, or 8 Seater Minibus when travelling with a family group, pushchairs, or extra checked bags.',
      },
    ],
  },
  {
    slug: 'edinburgh-airport',
    routePath: '/edinburgh-airport-transfers/',
    name: 'Edinburgh Airport',
    iata: 'EDI',
    region: 'Scotland',
    h1: 'Edinburgh Airport Transfers',
    seoTitle: 'Edinburgh Airport Transfers (EDI) – Quotes | GO CAB UK',
    metaDescription:
      'Get direct Edinburgh Airport (EDI) transfer quotes to Edinburgh city centre, Haymarket, Waverley, Glasgow, and Fife. Our own fleet and drivers.',
    cardExcerpt:
      'Ingliston terminal guide covering parking, Edinburgh Trams, Airlink 100, and direct Scottish transfers.',
    intro:
      'Sitting west of the city at Ingliston, Edinburgh Airport is Scotland’s busiest hub for domestic, European, and transatlantic travel. While Heathrow Airport transfers are our primary focus, GO CAB UK provides direct Edinburgh Airport transfers with our own fleet and our own drivers for tourists, families, business flyers, and golf groups.',
    pickupInfo:
      'Arrival collections use the designated Pick Up Zone on the ground floor of the multi-storey car park facing the terminal. Clear meeting details and direct contact information from GO CAB UK are issued after your quote is accepted and your booking is confirmed.',
    dropoffInfo:
      'Outbound passengers use the official Pickup & Dropoff multi-storey zone adjacent to the terminal walkway. Edinburgh Airport parking tariffs are cashless and can change—verify current fees on the official airport page, and we will detail any applicable airport charges inside your written quotation.',
    roadAccess:
      'Direct access onto the A8 Glasgow Road linking into Haymarket and central Edinburgh, the M8 westbound toward Glasgow, the M9 toward Stirling, and the M90 north across the Queensferry Crossing into Fife and St Andrews.',
    terminals: [
      {
        name: 'Edinburgh Single Main Terminal',
        pickupNote:
          'One unified arrivals concourse feeds straight across the plaza to the multi-storey Pick Up Zone, tram stop, and airport bus stances.',
        dropoffNote:
          'Follow A8 terminal approach signs; allow extra travel margin during August festival weeks, Christmas markets, and major rugby fixtures at Murrayfield.',
      },
    ],
    guideSections: [
      {
        heading: 'Multi-Storey Pickup & Dropoff & Free Long Stay Option',
        paragraphs: [
          'Edinburgh Airport’s main Pickup & Dropoff area sits on the ground floor of the multi-storey car park directly opposite the terminal, operating cashless exit barriers and pay stations for card and contactless payment.',
          'For drivers seeking a free alternative, official Edinburgh Airport guidance provides up to 30 minutes free inside the Long Stay car park, linked to the terminal by a pedestrian walkway with no shuttle bus. Because airport tariffs may change, check official airport pages for current rates; GO CAB UK separates any applicable airport access fee clearly inside your written quotation.',
        ],
      },
      {
        heading: 'Edinburgh Trams, Airlink 100 & Coach Connections',
        paragraphs: [
          'Edinburgh Airport connects directly to central Edinburgh by tram and express bus, making it easy to compare public transit with a direct door-to-door transfer.',
        ],
        bullets: [
          'Edinburgh Trams — the tram stop sits right beside the terminal via a covered walkway, serving west Edinburgh, Haymarket, and Princes Street / St Andrew Square in the city centre.',
          'Airlink 100 express bus — stops outside the terminal and links Edinburgh Airport directly with the city centre near Waverley Bridge.',
          'National Express coaches — connect the airport with wider destinations across Scotland and the UK.',
          'Direct GO CAB UK transfer — well suited for families with suitcases, golf groups carrying bulky bags, business travellers heading straight to offices, or journeys beyond tram and bus routes.',
        ],
      },
      {
        heading: 'City Centre, Haymarket, Waverley & Scottish Destinations',
        paragraphs: [
          'We handle direct enquiries to Old Town, New Town, Haymarket, Waverley, Leith, Murrayfield, and university accommodation, plus intercity routes to Glasgow and journeys across Fife to St Andrews. Heathrow Airport remains our core focus, while EDI forms part of our wider UK-wide service.',
          'Because we review every request manually, please submit your exact postcode and flight details so GO CAB UK can confirm availability directly across our own fleet.',
        ],
      },
      {
        heading: 'Our Own Fleet, Vehicle Categories & Direct Booking',
        paragraphs: [
          'When you contact GO CAB UK, you deal directly with us—our own vehicles, our own drivers, and our own customer support team. Select a Saloon or Executive car (up to 3 passengers plus 3 standard suitcases, or 4 with hand luggage), an Estate (up to 4 passengers plus 4 standard suitcases, 23kg max—helpful for golf bags or ski gear), or an MPV 6, MPV 7, or 8 Seater Minibus for families and touring groups.',
          'Submit your journey details to get your airport transfer quote. There is no payment taken on enquiry and no automated instant pricing; our team reviews your details manually and sends a written quote, confirming your booking only after you accept.',
        ],
      },
    ],
    keyTransfers: [
      {
        title: 'Edinburgh Airport to City Centre',
        distanceNote: 'Approx. 8 road miles',
        corridor: 'A8 / Corstorphine Road',
        description:
          'Direct rides in our own fleet to Haymarket, Old Town, New Town, Waverley area hotels, and university halls with luggage assistance.',
        destinationPrefill: 'Edinburgh City Centre',
      },
      {
        title: 'Edinburgh Airport to Glasgow & St Andrews',
        distanceNote: 'Approx. 40–48 road miles',
        corridor: 'M8 westbound / M90 northbound',
        description:
          'Estate and MPV transfers suited for golf groups travelling to Fife or direct cross-Central Belt journeys without rail changes.',
        destinationPrefill: 'Glasgow',
      },
    ],
    popularDestinations: [
      { name: 'Edinburgh City Centre', approximateNote: 'Approx. 8 miles east via A8', slug: 'edinburgh' },
      { name: 'Glasgow', approximateNote: 'Approx. 40 miles west via M8', slug: 'glasgow' },
      { name: 'St Andrews / Fife', approximateNote: 'Approx. 48 miles north-east via M90' },
    ],
    relatedServiceSlugs: ['airport-transfers', 'long-distance-transfers', 'city-to-city-transfers'],
    faqs: [
      {
        question: 'Where do GO CAB UK drivers meet passengers at Edinburgh Airport?',
        answer:
          'Arrival collections use the designated Pick Up Zone on the ground floor of the multi-storey car park facing the terminal. Exact meeting instructions are provided directly by GO CAB UK once your booking is confirmed.',
      },
      {
        question: 'Is there a free drop-off or pick-up option at Edinburgh Airport?',
        answer:
          'Official Edinburgh Airport guidance offers up to 30 minutes free parking in the Long Stay car park, connected to the terminal by a pedestrian walkway with no shuttle bus. Always verify current airport terms before travelling.',
      },
      {
        question: 'Should I take the tram, Airlink 100 bus, or a direct GO CAB UK transfer?',
        answer:
          'Edinburgh Trams serve Haymarket and central stops, and Airlink 100 serves the Waverley Bridge area. Both work well for solo travellers with light bags; a direct GO CAB UK transfer suits families, groups, golf bags, late arrivals, and door-to-door hotels.',
      },
      {
        question: 'Can we book an Estate or MPV for golf bags from Edinburgh Airport?',
        answer:
          'Yes. List the exact count of golf bags alongside standard suitcases in the booking form so GO CAB UK quotes the right vehicle from our own fleet—such as an Estate, MPV 6, MPV 7, or 8 Seater Minibus.',
      },
      {
        question: 'How does booking confirmation work for Edinburgh Airport transfers?',
        answer:
          'You submit an enquiry directly to GO CAB UK with your flight, postcode, and luggage details. Our team checks availability manually and emails a written quotation; your booking is confirmed only after you accept the quote and receive our confirmation.',
      },
    ],
  },
  {
    slug: 'glasgow-airport',
    routePath: '/glasgow-airport-transfers/',
    name: 'Glasgow Airport',
    iata: 'GLA',
    region: 'Scotland',
    h1: 'Glasgow Airport Transfers',
    seoTitle: 'Glasgow Airport Transfers (GLA) – Quotes | GO CAB UK',
    metaDescription:
      'Request direct Glasgow Airport (GLA) transfer quotes to Glasgow city centre, Paisley, Edinburgh, and Loch Lomond. GO CAB UK operates its own fleet.',
    cardExcerpt:
      'M8 Junction 28 guide covering Express Pick-Up, Long Stay shuttle, Express 500 bus, and direct transfers.',
    intro:
      'Positioned in Paisley just west of the city, Glasgow Airport serves west-central Scotland with domestic, European, and long-haul flights and no railway station inside the terminal. While Heathrow Airport transfers are our main focus, GO CAB UK operates direct Glasgow Airport transfers using our own fleet and our own drivers.',
    pickupInfo:
      'Arrival pickups use the designated Pickup & Drop Off car park opposite the main terminal exit. Final meeting instructions and direct contact details from the GO CAB UK team are issued once your written quotation is accepted and confirmed.',
    dropoffInfo:
      'Departing passengers are dropped off at the official Express Pick-Up and Drop-Off forecourt right outside the main terminal, operating cashless exit barriers. Because Glasgow Airport tariffs can change, check the official airport page for current charges; any applicable fees are clearly noted in your written quote.',
    roadAccess:
      'Situated directly beside M8 Junction 28, giving fast eastbound links into central Glasgow and onward toward Edinburgh, westbound routes to Paisley, Greenock, and Ayrshire, and northbound access via the Erskine Bridge toward Loch Lomond.',
    terminals: [
      {
        name: 'Glasgow Main Terminal',
        pickupNote:
          'One convenient arrivals hall exits straight toward the official Pickup & Drop Off area, multi-storey car park, and outside bus stances.',
        dropoffNote:
          'Immediate slip road access off M8 Junction 28; allow a small extra buffer during weekday peak traffic approaching the Kingston Bridge into central Glasgow.',
      },
    ],
    guideSections: [
      {
        heading: 'Express Pick-Up and Drop-Off & Free Long Stay Option',
        paragraphs: [
          'Glasgow Airport’s Express Pick-Up and Drop-Off zone sits right outside the main terminal building for quick forecourt access and uses cashless card or contactless payment at exit barriers.',
          'Drivers looking for a free alternative can use the Long Stay car park, which allows up to one hour free parking with a free shuttle bus connecting to the terminal (check official Glasgow Airport pages for current terms and stay limits). GO CAB UK discloses any applicable airport access or parking charge clearly inside your direct written quotation.',
        ],
      },
      {
        heading: 'Glasgow Airport Express 500, Paisley Rail Link & Coach Options',
        paragraphs: [
          'Although no railway line runs directly into Glasgow Airport, dedicated bus services link the terminal with central Glasgow and nearby rail stations.',
        ],
        bullets: [
          'Glasgow Airport Express (Service 500) — operated by First Bus from Stance 1, linking the terminal directly with Glasgow city centre (including stops serving Glasgow Central Station, Queen Street Station, and Buchanan Bus Station).',
          'Paisley Gilmour Street rail connection — the nearest railway station lies just over a mile away, linked by local bus service (McGill’s 757 from Stance 7) for onward rail travel toward Ayrshire or Inverclyde.',
          'National Express coaches — serve wider UK coach connections from Glasgow Airport.',
          'Direct GO CAB UK transfer — ideal for families, cruise passengers, groups with luggage, late arrivals, or direct door-to-door trips to West End hotels, Paisley, Edinburgh, or Loch Lomond.',
        ],
      },
      {
        heading: 'Glasgow City Centre, Paisley & West-Central Scotland',
        paragraphs: [
          'GO CAB UK welcomes direct enquiries covering central Glasgow, the West End, SEC Campus, Paisley and Renfrewshire, Greenock, Ayrshire, Edinburgh, and Loch Lomond accommodation. Our primary marketing and operational focus remains Heathrow Airport, alongside direct UK-wide airport coverage.',
          'Every enquiry is checked manually for vehicle availability across our own fleet before we issue a written quotation—we never promise guaranteed availability without verifying your exact postcode and schedule.',
        ],
      },
      {
        heading: 'Our Own Fleet, Vehicle Categories & Direct Booking',
        paragraphs: [
          'Your Glasgow Airport transfer is arranged directly with GO CAB UK—our own fleet, our own drivers, and direct customer communication from enquiry to arrival. Choose a Saloon or Executive car (up to 3 passengers plus 3 standard suitcases, or 4 with hand luggage), an Estate (up to 4 passengers plus 4 standard suitcases, 23kg max), or an MPV 6, MPV 7, or 8 Seater Minibus for families and larger groups.',
          'To request your written quote, submit your pickup, destination, flight details, passenger count, and luggage in the form above. Your booking is confirmed once you accept our written quote and receive confirmation directly from GO CAB UK.',
        ],
      },
    ],
    keyTransfers: [
      {
        title: 'Glasgow Airport to City Centre',
        distanceNote: 'Approx. 9 road miles',
        corridor: 'M8 eastbound',
        description:
          'Direct rides in our own vehicles to city centre hotels, Central Station, SEC Campus, and West End addresses with full luggage space.',
        destinationPrefill: 'Glasgow City Centre',
      },
      {
        title: 'Glasgow Airport to Edinburgh & Loch Lomond',
        distanceNote: 'Approx. 22–55 road miles',
        corridor: 'M8 eastbound / A82 northbound',
        description:
          'Pre-booked direct transfers linking Glasgow Airport with Edinburgh hotels or scenic Loch Lomond stays without public transport changes.',
        destinationPrefill: 'Edinburgh',
      },
    ],
    popularDestinations: [
      { name: 'Glasgow City Centre', approximateNote: 'Approx. 9 miles east via M8', slug: 'glasgow' },
      { name: 'Paisley & Renfrewshire', approximateNote: 'Approx. 2–5 miles south via A726' },
      { name: 'Edinburgh', approximateNote: 'Approx. 55 miles east via M8', slug: 'edinburgh' },
    ],
    relatedServiceSlugs: ['airport-transfers', 'family-airport-transfers', 'long-distance-transfers'],
    faqs: [
      {
        question: 'Where do GO CAB UK drivers drop off and pick up at Glasgow Airport?',
        answer:
          'Departures use the Express Pick-Up and Drop-Off forecourt outside the main terminal, while arrival collections use the designated Pickup & Drop Off car park area. Exact meeting details are sent directly by GO CAB UK upon booking confirmation.',
      },
      {
        question: 'Is there a free drop-off or pick-up alternative at Glasgow Airport?',
        answer:
          'Official Glasgow Airport guidance offers up to one hour free parking in the Long Stay car park, connected to the terminal by a free shuttle bus. Verify current parking rules on the official airport website before travel.',
      },
      {
        question: 'Is there a train station at Glasgow Airport?',
        answer:
          'No. The nearest rail station is Paisley Gilmour Street, connected by local bus (McGill’s 757 from Stance 7). For direct city centre access by bus, First Bus runs the Glasgow Airport Express (Service 500) from Stance 1.',
      },
      {
        question: 'Do you cover Glasgow Airport trips to Paisley, Edinburgh, and Loch Lomond?',
        answer:
          'Yes. Enter your Paisley, Edinburgh, or Loch Lomond postcode in the booking enquiry form so GO CAB UK can check availability directly across our own fleet and prepare a written quotation.',
      },
      {
        question: 'Which vehicles are available for families and groups travelling through Glasgow?',
        answer:
          'GO CAB UK operates its own fleet across six categories: Saloon, Executive, Estate, MPV 6, MPV 7 Seater, and 8 Seater Minibus. Let us know your passenger numbers, suitcases, and any pushchairs or bulky bags so we recommend the right fit.',
      },
    ],
  },
];
