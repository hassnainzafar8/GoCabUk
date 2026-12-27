import type { RoutePageData } from '../types/booking';

export const ROUTES: RoutePageData[] = [
  {
    slug: 'heathrow-to-central-london',
    from: 'Heathrow Airport',
    to: 'Central London',
    h1: 'Heathrow to Central London Taxi Transfers',
    seoTitle: 'Heathrow to Central London Transfer Quotes | GO CAB UK',
    metaDescription:
      'Pre-booked private hire transfers from Heathrow T2–T5 to Central London postcodes. Compare rail options, Congestion Charge notes, and request a quote.',
    approximateDistance: 'Approx. 15–18 road miles (varies by London postcode)',
    roadCorridor: 'M4 / A4 Great West Road corridor',
    intro:
      'Travelling straight from Heathrow arrivals to a Central London hotel, flat, or office with heavy luggage is far simpler when a licensed private hire vehicle is pre-booked to meet you. This route guide covers Central London areas, terminal pickup arrangements, road considerations, and how private hire compares with rail.',
    planningNotes: [
      'Specify your exact Heathrow terminal (2, 3, 4 or 5), airline, and flight number when enquiring.',
      'Include the full destination postcode or hotel name so our team can confirm fleet availability and route-specific charges.',
      'Weekday morning and evening rush hours on the M4 and A4 can noticeably lengthen travel into Zone 1.',
    ],
    sections: [
      {
        heading: 'Central London Areas & Postcodes Covered',
        paragraphs: [
          'Enquiries cover addresses across Zone 1 and surrounding inner London neighbourhoods, subject to availability across our own fleet. Common drop-off areas include hotels, corporate offices, residential flats, and mainline rail termini.',
        ],
        bullets: [
          'West End & Covent Garden (W1, WC2) — busy kerbside streets where drivers drop off as close as stopping rules allow.',
          'Kensington, Knightsbridge & Chelsea (SW3, SW7, W8) — well placed off the A4 corridor entering west Central London.',
          'Paddington, Bayswater & Marylebone (W2, NW1) — popular for hotel clusters and onward rail connections.',
          'Victoria, Westminster & South Bank (SW1, SE1) — government, theatre, and riverside hotel districts.',
          'Euston, King’s Cross & St Pancras (NW1, WC1) — mainline and Eurostar station transfers.',
          'City of London & Clerkenwell (EC1–EC4) — financial offices and business hotels across the eastern side of the centre.',
        ],
      },
      {
        heading: 'Heathrow Terminals & Arrival Pickups',
        paragraphs: [
          'Pre-booked private hire arrival collections at Heathrow cannot stop directly on the terminal forecourts. For Terminals 2, 3 and 5, collections are typically arranged in Terminal Parking (formerly called Short Stay Parking).',
          'Terminal 4 sits on the southern perimeter road and currently has redevelopment-related parking changes, so alternative pickup zones may apply. Exact meeting instructions are always confirmed directly by GO CAB UK before arrival.',
        ],
      },
      {
        heading: 'Road Route, Congestion Charge & Driving Rules',
        paragraphs: [
          'Most Central London journeys travel east along the M4 or A4 Great West Road corridor before splitting towards the West End, Embankment, or Euston Road. Peak weekday congestion, local roadworks, and hotel street restrictions can all affect drop-off timing.',
          'Heathrow Airport lies outside the Central London Congestion Charge zone, though journeys into Zone 1 enter charging hours set by Transport for London (TfL). Always check the current TfL Congestion Charge and ULEZ rules before travelling; any known zone charge is explained inside your manual written quote.',
        ],
      },
      {
        heading: 'Private Hire vs Rail Alternatives',
        paragraphs: [
          'Solo travellers with light cabin bags often find London’s rail links quicker or cheaper into specific stations. A pre-booked private hire car is usually more practical for families, groups sharing one vehicle, late-night arrivals, oversized suitcases, or hotels away from step-free stations.',
        ],
        bullets: [
          'Elizabeth line — modern rail line connecting Terminals 2 & 3, Terminal 4, and Terminal 5 through Paddington, Bond Street, Tottenham Court Road, Farringdon, and Liverpool Street.',
          'Heathrow Express — non-stop service between Heathrow Terminals 2 & 3 (plus onward service to Terminal 5) and London Paddington only; onward travel is still needed from Paddington to your final address.',
          'Piccadilly line (London Underground) — the lower-cost Tube option reaching all Heathrow terminals, though trains take longer and can be crowded during commuter peaks.',
        ],
      },
      {
        heading: 'Choosing a Vehicle for Your London Journey',
        paragraphs: [
          'As a general guide, a Saloon or Executive car suits up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage, while an Estate accommodates up to 4 passengers plus 4 standard suitcases (23kg max). MPV 6 (up to 5 passengers plus 5 suitcases, or 6 with hand luggage), MPV 7, and 8 Seater Minibus vehicles help families and small groups keep everyone and all checked luggage together in one vehicle.',
          'All journeys are operated directly with the GO CAB UK fleet following a manual review of your enquiry. Nothing is charged when you request a quote.',
        ],
      },
    ],
    relatedAirportSlug: 'heathrow-airport',
    relatedAirportSlugs: ['heathrow-airport'],
    relatedDestinationSlugs: ['london'],
    relatedServiceSlugs: ['airport-transfers', 'private-taxi-transfers'],
    relatedRouteSlugs: ['heathrow-to-gatwick'],
    officialReferences: [
      {
        label: 'Heathrow rail & train options',
        url: 'https://www.heathrow.com/transport-and-directions/by-rail-or-train',
        description: 'Official overview of the Elizabeth line, Heathrow Express, and Underground.',
      },
      {
        label: 'Heathrow Express',
        url: 'https://www.heathrow.com/transport-and-directions/by-rail-or-train/heathrow-express',
        description: 'Official Heathrow Express information for Paddington connections.',
      },
      {
        label: 'TfL Congestion Charge',
        url: 'https://tfl.gov.uk/modes/driving/congestion-charge',
        description: 'Official hours, zone map, and payment rules for driving in Central London.',
      },
      {
        label: 'TfL Ultra Low Emission Zone (ULEZ)',
        url: 'https://tfl.gov.uk/modes/driving/ultra-low-emission-zone',
        description: 'Official emissions zone information across Greater London.',
      },
    ],
    faqs: [
      {
        question: 'Where will my driver meet me after landing at Heathrow?',
        answer:
          'Private hire vehicles cannot collect on the terminal forecourts. Pickups for Terminals 2, 3 and 5 typically use Terminal Parking (formerly Short Stay Parking), while Terminal 4 may use alternative redevelopment pickup areas. GO CAB UK confirms exact meeting details directly before arrival.',
      },
      {
        question: 'How is the Central London Congestion Charge handled in my quote?',
        answer:
          'If your destination postcode falls inside the TfL Congestion Charge zone during charging hours, your manual written quotation explains how any applicable charge is handled before you choose to confirm.',
      },
      {
        question: 'Should I take the Elizabeth line, Heathrow Express, Piccadilly line, or a private hire car?',
        answer:
          'Rail options work well for solo travellers heading near stations such as Paddington, Bond Street, or King’s Cross with light bags. Pre-booked private hire is often easier with heavy suitcases, children, late-night landings, or door-to-door hotel addresses.',
      },
      {
        question: 'Can drivers stop directly outside Central London hotels and red-route addresses?',
        answer:
          'Drivers drop off as close to your hotel or office entrance as local red-route, pedestrianised street, and kerbside stopping rules permit. Add any hotel drop-off notes when submitting your enquiry.',
      },
      {
        question: 'Do I get an instant price or a manually confirmed quotation?',
        answer:
          'GO CAB UK does not display instant automated prices. We review your terminal, London postcode, date, and luggage details manually to confirm fleet availability and email a written fixed-fare quote before confirmation.',
      },
    ],
  },
  {
    slug: 'heathrow-to-gatwick',
    from: 'Heathrow Airport',
    to: 'Gatwick Airport',
    h1: 'Heathrow to Gatwick Transfer',
    seoTitle: 'Heathrow to Gatwick Private Hire Transfer | GO CAB UK',
    metaDescription:
      'Direct private hire transfers, coach, and rail options from Heathrow (T2–T5) to Gatwick North or South. Plan M25 buffers and request a written quote.',
    approximateDistance: 'Approx. 42 road miles',
    roadCorridor: 'M25 orbital motorway and M23 spur',
    intro:
      'Connecting from an arrival at Heathrow to an onward departure at Gatwick is one of the most common inter-airport journeys in the UK. Because there is no direct train linking both airports, many passengers prefer a pre-booked private hire vehicle to travel door-to-door around the M25 without station changes.',
    planningNotes: [
      'List both your arriving Heathrow terminal (2, 3, 4 or 5) and departing Gatwick terminal (North or South).',
      'Include your arriving flight number and onward Gatwick check-in deadline so we can review timing carefully.',
      'Never rely on a tight flight connection — always leave a generous buffer for immigration, baggage claim, motorway traffic, and security.',
    ],
    sections: [
      {
        heading: 'Why Terminal-Specific Pickup & Drop-Off Details Matter',
        paragraphs: [
          'Heathrow and Gatwick both operate multiple terminals on separate road layouts. At Heathrow, pre-booked arrival collections cannot stop on forecourts: Terminals 2, 3 and 5 typically use Terminal Parking (formerly Short Stay Parking), while Terminal 4 has redevelopment-related alternative pickup zones.',
          'At Gatwick, North Terminal and South Terminal sit on separate approach spurs off M23 Junction 9. Naming your exact departing Gatwick terminal ensures your driver heads straight to the right forecourt drop-off lane, where any applicable airport drop-off charge is clearly noted in your written quote.',
        ],
      },
      {
        heading: 'M25 Traffic, Disruption & Flight Connection Buffers',
        paragraphs: [
          'The standard road corridor follows the south-west quadrant of the M25 orbital motorway before turning south onto the M23 spur into Gatwick. This stretch carries heavy commuter and freight traffic and can slow sharply during weekday peaks, roadworks, or unexpected incidents.',
          'GO CAB UK cannot guarantee that a passenger will make a connecting flight. Before travelling, check National Highways for live incidents or planned M25/M23 closures and allow realistic extra time for passport control, checked bags, road delays, and Gatwick bag-drop cut-offs.',
        ],
      },
      {
        heading: 'Private Hire vs Coach & Rail Alternatives',
        paragraphs: [
          'Passengers comparing budget and reliability have two main public transport choices alongside pre-booked private hire cars. Note that no direct train connects Heathrow and Gatwick without changing stations inside London.',
        ],
        bullets: [
          'Direct coach (e.g. National Express) — serves Heathrow Central Bus Station (T2/T3), T4, and T5 directly to both Gatwick North and South Terminals. Good for solo budget travellers, though coaches share the same M25/M23 road traffic as cars.',
          'Rail via Farringdon — take the Elizabeth line from Heathrow to Farringdon, then switch to a southbound Thameslink train to Gatwick Airport station (South Terminal). Bypasses motorway jams, though involves changing platforms with luggage.',
          'Rail via Victoria — travel via Heathrow Express or Elizabeth line to Paddington, Underground to Victoria, then Gatwick Express or Southern to Gatwick. Practical if avoiding roads, but involves multiple transfers and station walks.',
          'Pre-booked private hire — keeps your group, luggage, and children together from Heathrow pickup car park straight to the departing Gatwick terminal door, subject to road conditions.',
        ],
      },
      {
        heading: 'Vehicle Suitability for Connecting Travellers',
        paragraphs: [
          'Inter-airport flyers often carry full long-haul baggage allowances. A Saloon or Executive car fits up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage, while an Estate handles up to 4 passengers plus 4 standard suitcases (23kg max). Families or groups should select MPV 6, MPV 7, or 8 Seater Minibus categories and note pushchairs or oversized bags.',
          'Every enquiry is reviewed manually so our team can confirm fleet availability and email a written quotation stating known parking or drop-off fees before you commit.',
        ],
      },
    ],
    reverseRouteSlug: 'gatwick-to-heathrow',
    relatedAirportSlug: 'heathrow-airport',
    relatedAirportSlugs: ['heathrow-airport', 'gatwick-airport'],
    relatedServiceSlugs: ['long-distance-transfers', 'airport-transfers'],
    officialReferences: [
      {
        label: 'Heathrow: Travelling between airports',
        url: 'https://www.heathrow.com/transport-and-directions/travel-between-airports',
        description: 'Official Heathrow guidance on coach and rail links to Gatwick Airport.',
      },
      {
        label: 'National Express Heathrow Airport coaches',
        url: 'https://www.nationalexpress.com/en/airports/heathrow',
        description: 'Official coach operator information serving Heathrow terminals.',
      },
      {
        label: 'Gatwick drop-off charges & forecourt rules',
        url: 'https://www.gatwickairport.com/transport-options/drop-off.html',
        description: 'Official Gatwick terminal forecourt drop-off rules and alternatives.',
      },
      {
        label: 'National Highways live travel updates',
        url: 'https://nationalhighways.co.uk/roads-and-travel/live-travel-updates/',
        description: 'Official live traffic incidents and roadworks updates for the M25 and M23.',
      },
    ],
    faqs: [
      {
        question: 'Is there a direct train from Heathrow to Gatwick?',
        answer:
          'No. There is no direct rail link between Heathrow and Gatwick. Train passengers must travel through London — typically taking the Elizabeth line to Farringdon for Thameslink, or changing via Paddington and Victoria.',
      },
      {
        question: 'Can GO CAB UK guarantee I will make my onward flight from Gatwick?',
        answer:
          'No. We cannot guarantee flight connections because immigration queues, baggage reclaim, and M25 motorway disruption are outside our control. Always leave a generous buffer between flights and share both flight times in your enquiry.',
      },
      {
        question: 'How does pickup differ if I land at Heathrow Terminal 4?',
        answer:
          'Terminal 4 sits south of the central campus and has redevelopment-related parking changes, so alternative pickup areas may apply rather than the standard Terminal Parking used at Terminals 2, 3 and 5. GO CAB UK confirms exact pickup instructions directly.',
      },
      {
        question: 'When is a private hire car better than a direct Heathrow-to-Gatwick coach?',
        answer:
          'Coaches are economical for solo passengers with standard bags. A private hire car suits families, larger groups splitting one vehicle, travellers with bulky or multiple suitcases, or anyone wanting direct collection without waiting for scheduled coach bays.',
      },
      {
        question: 'What happens if my arriving Heathrow flight is delayed?',
        answer:
          'Add your flight number so the GO CAB UK team can plan around your arrival timing. GO CAB UK does not publish a blanket free waiting-time guarantee; exact waiting-time and car park terms are confirmed in writing before booking.',
      },
    ],
  },
  {
    slug: 'gatwick-to-heathrow',
    from: 'Gatwick Airport',
    to: 'Heathrow Airport',
    h1: 'Gatwick to Heathrow Transfer',
    seoTitle: 'Gatwick to Heathrow Private Hire Transfer | GO CAB UK',
    metaDescription:
      'Direct private hire transfers from Gatwick North or South to Heathrow T2–T5. Terminal pickup notes, approach roads, rail/coach options, and quotes.',
    approximateDistance: 'Approx. 42 road miles',
    roadCorridor: 'M23 northbound and M25 orbital motorway',
    intro:
      'Landing at Gatwick and travelling north-west to catch a departure at Heathrow requires careful planning on both ends. This direction-specific guide explains Gatwick terminal pickups, why your departing Heathrow terminal sets the motorway exit, and how pre-booked road travel compares with coach and rail.',
    planningNotes: [
      'Confirm whether your arriving flight uses Gatwick North Terminal or South Terminal.',
      'Check your departing Heathrow terminal (2, 3, 4 or 5) on your airline confirmation so the driver selects the right perimeter approach.',
      'Allow ample extra time for luggage reclaim, M23/M25 traffic, and Heathrow bag-drop queues — flight connections cannot be guaranteed.',
    ],
    sections: [
      {
        heading: 'Departing from Gatwick North or South Terminal',
        paragraphs: [
          'Arrival collections at Gatwick are coordinated through the authorised Short Stay car park serving your landing terminal. Because North and South Terminals sit on separate road loops, stating the correct terminal avoids drivers staging in the wrong car park.',
          'If you need to move between Gatwick buildings landside — for example, to reach the main rail station at South Terminal — Gatwick operates a free 24/7 inter-terminal shuttle between North and South Terminals. Confirmed bookings include exact meeting point directions directly from GO CAB UK.',
        ],
      },
      {
        heading: 'Approaching Heathrow & Confirming Your Departure Terminal',
        paragraphs: [
          'Unlike single-terminal airports, each Heathrow departure building sits off a different approach road. Terminal 5 connects directly from M25 Junction 14, Terminals 2 and 3 sit inside the central campus tunnel reached from the M4, and Terminal 4 is approached via the southern perimeter road and A3044.',
          'Heathrow operates a forecourt terminal drop-off charge for vehicles entering its departure ramps. Any applicable drop-off fee or Gatwick short-stay car park charge is stated transparently inside your written quotation before you confirm.',
        ],
      },
      {
        heading: 'M23 Northbound & M25 Road Considerations',
        paragraphs: [
          'Travelling northbound leaves Gatwick via M23 Junction 9 onto the M25 heading west and north towards Heathrow. Congestion regularly builds during weekday morning and afternoon peaks or when incidents affect junctions approaching the M3 and M4.',
          'Check National Highways live travel updates before setting off if you are heading to a tight check-in window, and factor in time for immigration and baggage collection after landing at Gatwick.',
        ],
      },
      {
        heading: 'Public Transport Alternatives from Gatwick',
        paragraphs: [
          'Solo flyers with minimal luggage can weigh up coach and rail routes before booking a private car. Remember that Gatwick Airport rail station is inside South Terminal, so North Terminal arrivals must take the inter-terminal shuttle first.',
        ],
        bullets: [
          'Direct coach (e.g. National Express) — boards from Gatwick North Terminal lower level (outside International Arrivals) and South Terminal lower forecourt, running direct to Heathrow terminals along the M23/M25.',
          'Rail via Farringdon — catch a northbound Thameslink train from Gatwick Airport station to Farringdon, then change onto a westbound Elizabeth line service to Heathrow (T2/T3, T4, or T5).',
          'Rail via Victoria & Paddington — take Gatwick Express or Southern to London Victoria, Underground to Paddington, and Heathrow Express or Elizabeth line onwards. Involves multiple bag transfers.',
        ],
      },
      {
        heading: 'Choosing a Vehicle for Onward International Flights',
        paragraphs: [
          'Long-haul departures from Heathrow frequently involve larger suitcases, cabin bags, or family pushchairs. A Saloon or Executive car fits up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage; an Estate handles up to 4 passengers plus 4 standard suitcases (23kg max); and MPV 6, MPV 7, or 8 Seater Minibus categories suit bigger groups.',
          'Submit your journey details to request a manual availability check and written fixed-fare quotation directly from GO CAB UK. No payment is taken on enquiry.',
        ],
      },
    ],
    reverseRouteSlug: 'heathrow-to-gatwick',
    relatedAirportSlug: 'gatwick-airport',
    relatedAirportSlugs: ['gatwick-airport', 'heathrow-airport'],
    relatedServiceSlugs: ['long-distance-transfers', 'airport-transfers'],
    officialReferences: [
      {
        label: 'Gatwick train & rail station links',
        url: 'https://www.gatwickairport.com/transport-options/train.html',
        description: 'Official South Terminal rail station guidance for Thameslink, Southern, and Gatwick Express.',
      },
      {
        label: 'National Express Gatwick Airport coaches',
        url: 'https://www.nationalexpress.com/en/airports/gatwick',
        description: 'Official coach operator information serving Gatwick North and South Terminals.',
      },
      {
        label: 'Heathrow Terminal Drop-Off Charge guidance',
        url: 'https://www.heathrow.com/transport-and-directions/terminal-drop-off-charge',
        description: 'Official rules and payment information for Heathrow departures forecourts.',
      },
      {
        label: 'National Highways live travel updates',
        url: 'https://nationalhighways.co.uk/roads-and-travel/live-travel-updates/',
        description: 'Official live traffic incidents and roadworks updates for the M23 and M25.',
      },
    ],
    faqs: [
      {
        question: 'My flight lands at Gatwick North Terminal — where is the rail station if comparing options?',
        answer:
          'Gatwick Airport railway station is attached to South Terminal. North Terminal passengers comparing rail must first take the free 24/7 inter-terminal shuttle across to South Terminal before boarding northbound trains.',
      },
      {
        question: 'Why does my departing Heathrow terminal affect the road route from Gatwick?',
        answer:
          'Each Heathrow terminal uses a distinct road entrance: Terminal 5 joins directly off M25 Junction 14, Terminals 2 and 3 use the central M4 tunnel, and Terminal 4 sits on the southern perimeter road. Providing the right terminal ensures accurate drop-off planning.',
      },
      {
        question: 'Will Heathrow’s departures drop-off charge be shown in my quote?',
        answer:
          'Yes. Any known airport parking charge at Gatwick and forecourt drop-off charge at Heathrow are stated clearly inside your manual written quotation before you decide to confirm.',
      },
      {
        question: 'Is a pre-booked car practical after a late-night landing into Gatwick?',
        answer:
          'Yes, subject to fleet availability. Enter your scheduled landing time and flight number so our team can confirm overnight pickup availability and provide a clear written quote before travel.',
      },
      {
        question: 'What if we have extra suitcases for an onward long-haul flight from Heathrow?',
        answer:
          'Enter the exact number of checked suitcases, hand bags, and any bulky items in the enquiry form, or choose "Recommend the right vehicle" so we quote an Estate or MPV category with enough space.',
      },
    ],
  },
  {
    slug: 'heathrow-to-manchester',
    from: 'Heathrow Airport',
    to: 'Manchester',
    h1: 'Heathrow to Manchester Private Hire Transfer',
    seoTitle: 'Heathrow to Manchester Taxi Transfer Quotes | GO CAB UK',
    metaDescription:
      'Long-distance private hire transfers from Heathrow to Manchester city centre or Manchester Airport. M40/M42/M6 route notes, rail comparison, and quotes.',
    approximateDistance: 'Approx. 195–205 road miles',
    roadCorridor: 'M40 / M42 / M6 motorway corridor (or M1 / M6)',
    intro:
      'Travelling north from Heathrow straight to Manchester is a substantial cross-country motorway journey. For families, students with extra suitcases, or small groups who want to skip dragging luggage across London Underground and Euston station, a pre-booked private hire car offers direct door-to-door travel.',
    planningNotes: [
      'Provide your exact Manchester destination postcode (city centre, Salford Quays, suburb, university hall, or Manchester Airport).',
      'List accurate suitcase, hand-luggage, and box counts so we quote an appropriately comfortable vehicle for the long drive.',
      'Mention any preferred comfort or rest stops inside the additional requirements box when submitting your enquiry.',
    ],
    sections: [
      {
        heading: 'Long-Distance Journey Overview',
        paragraphs: [
          'Enquiries on this route commonly come from international families arriving at Heathrow with multiple large bags, overseas students heading to Manchester university accommodation, corporate travellers avoiding multiple rail changes, and small groups travelling together.',
          'Availability for both pickup and drop-off postcodes is checked manually across our own fleet before any booking is confirmed. Exact travel durations depend on traffic, weather, and planned stops, so allow sensible flexibility in your schedule.',
        ],
      },
      {
        heading: 'M40 / M42 / M6 Motorway Corridor & Rest Stops',
        paragraphs: [
          'Drivers heading from Heathrow to Greater Manchester typically follow the M25 north onto the M40 through Oxfordshire and Warwickshire, then link across the M42 onto the M6 northbound past Birmingham and Staffordshire towards Cheshire and Manchester. Depending on live roadworks or incidents, the M1/M6 corridor may be used instead.',
          'Long-distance private hire passengers can request a short comfort or refreshment break at a motorway service area along the route. Add your preference in the enquiry notes so the operator can plan timings accordingly.',
        ],
      },
      {
        heading: 'Connecting Onward to Manchester Airport',
        paragraphs: [
          'If your final stop is Manchester Airport (MAN) rather than the city centre, confirm your airline’s terminal before travelling. Manchester Airport currently operates passenger flights through Terminals 2 and 3: most airlines use Terminal 2, while Ryanair uses Terminal 3.',
          'The former Terminal 1 departures lounge is closed and no longer operates as a normal passenger terminal, though its check-in hall remains open for Ryanair passengers only (walking through after security to the Terminal 3 Departures Lounge). Always double-check your airline’s check-in instructions.',
        ],
      },
      {
        heading: 'Private Hire vs Rail (Avanti West Coast)',
        paragraphs: [
          'For solo travellers carrying a single suitcase to central Manchester, rail is often the quicker choice once you reach Central London. However, rail does not start directly at Heathrow terminals.',
        ],
        bullets: [
          'Rail route — travel first from Heathrow into Central London (via the Elizabeth line, Heathrow Express to Paddington, or Piccadilly line) and connect to London Euston. From Euston, Avanti West Coast runs direct mainline services to Manchester Piccadilly.',
          'Onward travel — Manchester Piccadilly passengers still need a tram, local train, or taxi to reach Salford Quays, South Manchester suburbs, or Manchester Airport.',
          'Pre-booked private hire — removes London station transfers and luggage lifting, taking passengers straight from Heathrow Terminal Parking (or T4 alternative pickup area) to the final Manchester door.',
        ],
      },
      {
        heading: 'Vehicle Comfort & Luggage Capacity',
        paragraphs: [
          'Space matters noticeably on a roughly 200-mile drive. A Saloon or Executive car fits up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers with hand luggage only. Choose an Estate for up to 4 passengers plus 4 standard suitcases (23kg max), or MPV 6, MPV 7, and 8 Seater Minibus vehicles for groups, families, and university move-in luggage.',
          'Submit your journey details to request a manual fixed-fare written quotation with no payment taken upfront.',
        ],
      },
    ],
    relatedAirportSlug: 'heathrow-airport',
    relatedAirportSlugs: ['heathrow-airport', 'manchester-airport'],
    relatedDestinationSlugs: ['manchester'],
    relatedServiceSlugs: ['long-distance-transfers', 'city-to-city-transfers'],
    officialReferences: [
      {
        label: 'Avanti West Coast: London Euston to Manchester Piccadilly',
        url: 'https://www.avantiwestcoast.co.uk/travel-information/train-times/london-euston/manchester-piccadilly',
        description: 'Official mainline rail timetable and service information between Euston and Manchester.',
      },
      {
        label: 'Manchester Airport Terminal 1 closure notice',
        url: 'https://www.manchesterairport.co.uk/at-the-airport/terminal-1/',
        description: 'Official notice confirming T1 departures lounge closure and Ryanair check-in hall arrangements.',
      },
      {
        label: 'Manchester Airport: Which terminal?',
        url: 'https://www.manchesterairport.co.uk/which-terminal/',
        description: 'Official airline lookup for Terminals 2 and 3.',
      },
      {
        label: 'National Highways live travel updates',
        url: 'https://nationalhighways.co.uk/roads-and-travel/live-travel-updates/',
        description: 'Official traffic and roadworks updates covering the M40, M42, M1, and M6.',
      },
    ],
    faqs: [
      {
        question: 'Can we request a coffee or comfort stop during the drive to Manchester?',
        answer:
          'Yes. Note any planned comfort stop inside the additional requirements box on the enquiry form so our team can allow for it in your route plan and quotation.',
      },
      {
        question: 'What should I know if heading straight to Manchester Airport?',
        answer:
          'Manchester operates passenger flights through Terminals 2 and 3 (most airlines use T2; Ryanair uses T3). The former Terminal 1 departures lounge is closed, though its check-in hall stays open for Ryanair passengers only. Confirm exact check-in arrangements with your airline and enter them in your enquiry.',
      },
      {
        question: 'How does Avanti West Coast rail compare with a direct private hire car?',
        answer:
          'Avanti West Coast runs direct trains from London Euston to Manchester Piccadilly, which suits solo travellers with light bags. However, you still have to travel from Heathrow to Euston first and transfer onwards in Manchester, making direct private hire simpler for families, groups, or heavy luggage.',
      },
      {
        question: 'Is an Estate or MPV recommended for student moves with boxes?',
        answer:
          'Yes. Standard Saloon boots hold up to 3 standard suitcases (23kg max) with up to 3 passengers. If travelling with 4 passengers and checked cases, extra bags, storage boxes, or bedding from Heathrow to Manchester halls, select Estate, an MPV category, 8 Seater Minibus, or "Recommend the right vehicle" and list approximate items.',
      },
      {
        question: 'Can I request a return quote from Manchester back to Heathrow?',
        answer:
          'Yes. Select Return in the booking form and add both dates and times. Every enquiry is reviewed manually so our team can confirm fleet availability and send a written fixed-fare quotation before confirmation.',
      },
    ],
  },
  {
    slug: 'gatwick-to-brighton',
    from: 'Gatwick Airport',
    to: 'Brighton',
    h1: 'Gatwick to Brighton Taxi Transfer',
    seoTitle: 'Gatwick to Brighton Private Hire Transfer | GO CAB UK',
    metaDescription:
      'Pre-booked private hire transfers from Gatwick to Brighton, Hove, seafront hotels, or University of Sussex. Rail/coach comparisons and written quotes.',
    approximateDistance: 'Approx. 28 road miles',
    roadCorridor: 'M23 / A23 southbound towards the coast',
    intro:
      'Brighton and Hove lie directly south of Gatwick Airport along the M23 and A23 corridor. Whether heading to seafront hotels, conference venues, family homes, or university campuses, a pre-booked private hire car offers a straightforward door-to-door journey without changing trains or carrying bags across coastal streets.',
    planningNotes: [
      'Specify whether your arrival is at Gatwick North Terminal or South Terminal alongside your flight number.',
      'Include the full destination postcode — Brighton, Hove, seafront hotel, Brighton Centre, or University of Sussex (Falmer).',
      'Return journeys back to Gatwick can be requested in the same enquiry form.',
    ],
    sections: [
      {
        heading: 'Brighton, Hove & Sussex Destinations Covered',
        paragraphs: [
          'Enquiries cover central Brighton postcodes and surrounding East Sussex areas, subject to fleet availability. Popular destinations include both leisure stays and academic or conference venues.',
        ],
        bullets: [
          'Central Brighton & Seafront — hotels, guesthouses, and The Lanes near Kings Road and the seafront promenade.',
          'Brighton Centre — conference, exhibition, and concert venue on the central seafront.',
          'Hove — residential streets, seafront apartments, and hotels west of central Brighton.',
          'University of Sussex (Falmer campus) — positioned roughly four miles north-east of central Brighton off the A27.',
          'Brighton Marina & Kemptown — coastal residential, leisure, and hotel districts east of the pier.',
        ],
      },
      {
        heading: 'Gatwick Pickup & M23 / A23 Road Considerations',
        paragraphs: [
          'Pre-booked arrival collections at Gatwick take place in the designated Short Stay car park beside your arriving terminal (North or South). Confirmed bookings provide exact meeting instructions and contact details directly from GO CAB UK.',
          'From M23 Junction 9, the drive follows the M23 southbound onto the A23 dual carriageway straight down towards Brighton. Travellers heading to the University of Sussex turn east onto the A27 for Falmer. Expect heavier traffic during sunny summer weekends, major seafront events, bank holidays, or peak commuter periods.',
        ],
      },
      {
        heading: 'Private Hire vs Direct Train & Coach Alternatives',
        paragraphs: [
          'Brighton is well served by frequent public transport from Gatwick Airport, making it worth comparing your luggage and final postcode before choosing.',
        ],
        bullets: [
          'Direct train (South Terminal station) — Thameslink, Southern, and Gatwick Express run direct services between Gatwick Airport railway station and Brighton Station. North Terminal arrivals first take the free inter-terminal shuttle to South Terminal. Convenient for solo travellers near Brighton Station.',
          'Connecting to Falmer or Hove — train passengers heading to University of Sussex typically change at Brighton Station for a local train to Falmer; Hove travellers may need a change or local bus/taxi depending on service.',
          'Direct coach — National Express and other coach operators connect Gatwick terminals with Brighton along the same A23/M23 corridor.',
          'Pre-booked private hire — useful for families, groups sharing one vehicle, seafront hotel drops with heavy bags, late-night arrivals, or conference equipment going straight to the venue door.',
        ],
      },
      {
        heading: 'Choosing a Vehicle for Visitors, Students & Groups',
        paragraphs: [
          'A Saloon or Executive car suits up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage. An Estate gives extra boot capacity (up to 4 passengers plus 4 standard suitcases, 23kg max) for student term-start luggage or longer coastal stays. MPV 6, MPV 7, and 8 Seater Minibus vehicles let families, wedding guests, or group visitors travel together directly from Gatwick.',
          'Submit your travel details for a manual availability check and written fixed-fare quotation. No payment is taken on enquiry.',
        ],
      },
    ],
    relatedAirportSlug: 'gatwick-airport',
    relatedAirportSlugs: ['gatwick-airport'],
    relatedServiceSlugs: ['airport-transfers', 'family-airport-transfers'],
    includeDestinationsHubLink: true,
    officialReferences: [
      {
        label: 'Gatwick train & rail station links',
        url: 'https://www.gatwickairport.com/transport-options/train.html',
        description: 'Official information on South Terminal rail connections to Brighton.',
      },
      {
        label: 'Gatwick coach services',
        url: 'https://www.gatwickairport.com/business/commuter/coach.html',
        description: 'Official coach transport overview serving Gatwick terminals.',
      },
      {
        label: 'Thameslink Railway',
        url: 'https://www.thameslinkrailway.com/',
        description: 'Official operator site for Thameslink services between Gatwick and Brighton.',
      },
      {
        label: 'Southern Railway',
        url: 'https://www.southernrailway.com/',
        description: 'Official operator site for Southern services serving Gatwick, Brighton, Hove, and Falmer.',
      },
      {
        label: 'Gatwick Express',
        url: 'https://www.gatwickexpress.com/',
        description: 'Official operator site for Gatwick Express services extending to Brighton.',
      },
      {
        label: 'National Highways live travel updates',
        url: 'https://nationalhighways.co.uk/roads-and-travel/live-travel-updates/',
        description: 'Official live traffic incidents and roadworks updates for the M23, A23, and A27.',
      },
    ],
    faqs: [
      {
        question: 'Can I book a transfer from Gatwick straight to the University of Sussex campus?',
        answer:
          'Yes, subject to fleet availability. Enter "University of Sussex, Falmer" and your hall or building postcode so the driver approaches via the A23 and A27 directly to campus.',
      },
      {
        question: 'Do you cover Hove as well as central Brighton seafront hotels?',
        answer:
          'Yes. Enquiries for Hove, Kemptown, Brighton Marina, and central seafront hotels are accepted. Note any hotel access or pedestrian-street restrictions in the booking form so drop-off can be planned neatly.',
      },
      {
        question: 'Which train operators run between Gatwick Airport and Brighton?',
        answer:
          'Thameslink, Southern, and Gatwick Express all serve Brighton from Gatwick Airport station inside South Terminal. If you land at North Terminal, use the free inter-terminal shuttle to reach the station.',
      },
      {
        question: 'Can we carry bulky conference stands, musical gear, or student luggage?',
        answer:
          'Include exact suitcase counts and list oversized items inside the additional requirements box. Selecting an Estate or MPV category — or choosing "Recommend the right vehicle" — helps us quote an appropriately sized vehicle.',
      },
      {
        question: 'How early should I request a return transfer from Brighton to Gatwick?',
        answer:
          'Requesting your quote at least 48 hours ahead gives us time to confirm fleet availability and account for A23/M23 peak or weekend traffic before sending your written quotation.',
      },
    ],
  },
];
