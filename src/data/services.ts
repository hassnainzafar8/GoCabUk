import type { ServicePageData } from '../types/booking';

export const SERVICES: ServicePageData[] = [
  {
    slug: 'airport-transfers',
    title: 'How Airport Transfers Work',
    shortDescription:
      'Step-by-step guide to our pre-booked airport transfer process, manual quotes, flight tracking, and pickup instructions.',
    h1: 'How Pre-Booked Airport Transfers Work',
    seoTitle: 'How Pre-Booked Airport Transfers Work | GO CAB UK',
    metaDescription:
      'Learn how pre-booked airport transfers work with GO CAB UK: direct written quotes, terminal meeting points, flight details, and our own fleet of vehicles.',
    intro:
      'Pre-booking an airport transfer with GO CAB UK follows a clear manual quotation process rather than instant automated estimates. Below is how your enquiry moves from initial request to pickup day with our own fleet and drivers.',
    whoItSuits: [
      'First-time travellers who want to know how private hire airport pickups are arranged',
      'Early-morning or late-night passengers planning timings ahead of departure',
      'Groups and families checking how suitcase counts affect vehicle allocation',
      'Business travellers needing a written fixed-fare quotation before committing',
    ],
    includedHighlights: [
      'Manual availability check directly across the GO CAB UK fleet',
      'Written quotation listing known drop-off or short-stay car park fees upfront',
      'Optional flight number tracking noted when preparing your pickup plan',
      'Terminal pickup instructions and operator contact details issued after confirmation',
    ],
    suggestedVehicles: ['saloon', 'executive', 'estate', 'mpv-6', 'mpv-7', 'mpv-8'],
    processSteps: [
      {
        step: '01',
        title: 'Submit your journey enquiry',
        description:
          'Enter your UK pickup address or airport terminal, date, time, flight number, passenger count, and luggage total.',
      },
      {
        step: '02',
        title: 'Direct fleet availability check',
        description:
          'We review your request manually to confirm vehicle availability from our own fleet for your route and group size.',
      },
      {
        step: '03',
        title: 'Review your written quotation',
        description:
          'Receive a clear fixed-fare quote noting any known parking, drop-off, or Congestion Charge fees before deciding.',
      },
      {
        step: '04',
        title: 'Receive pickup & travel instructions',
        description:
          'No payment is taken on enquiry. Once confirmed, GO CAB UK sends meeting point and contact details directly.',
      },
    ],
    hubLink: {
      heading: 'Looking for a Specific UK Airport Guide?',
      description:
        'For terminal pickup rules, drop-off forecourt details, and local route guides covering all 10 major UK airports, visit our main hub.',
      label: 'Browse the UK Airport Transfers Hub',
      to: '/airport-transfers',
    },
    faqs: [
      {
        question: 'When should I submit an airport transfer enquiry?',
        answer:
          'We recommend requesting a quotation at least 48 hours before travel so our team can confirm fleet availability and match your preferred vehicle size.',
      },
      {
        question: 'Are airport drop-off or parking fees shown upfront?',
        answer:
          'Yes. Any known terminal drop-off charges or short-stay car park fees will be clearly itemised or noted as included inside your written quotation.',
      },
      {
        question: 'How does flight monitoring work on arrival?',
        answer:
          'Include your airline and flight number in your enquiry so the GO CAB UK team can plan arrival timing and coordinate your pickup. Waiting-time terms are confirmed in writing before booking.',
      },
      {
        question: 'Is payment taken when I submit the enquiry form?',
        answer:
          'No. Submitting the form requests a manual quotation only. Payment arrangements are only shared after you review and choose to confirm your written quote.',
      },
    ],
  },
  {
    slug: 'private-taxi-transfers',
    title: 'Private Taxi Transfers',
    shortDescription:
      'Everyday pre-booked private hire car journeys for appointments, rail stations, cruise ports, and events.',
    h1: 'Private Taxi Transfers',
    seoTitle: 'Private Taxi Transfers – Pre-Booked UK Rides | GO CAB UK',
    metaDescription:
      'Pre-book affordable private hire taxi journeys across the UK for appointments, rail stations, hotels, and events. Submit an enquiry for a manual quote.',
    intro:
      'Need a dependable pre-booked car without relying on unpredictable app availability? GO CAB UK operates its own fleet and drivers for direct, point-to-point journeys.',
    whoItSuits: [
      'Door-to-door station, coach terminal, and seaport connections',
      'Medical, hospital, or family visiting appointments',
      'Evening events where you want a pre-arranged return journey',
      'Passengers who prefer knowing the agreed fare before setting off',
    ],
    includedHighlights: [
      'Simple one-way or return journey enquiry form',
      'Fixed-fare quotation confirmed before dispatch',
      'Honest coverage checks for local and regional pickups',
      'Choice of saloon, executive, estate, or MPV seating',
    ],
    suggestedVehicles: ['saloon', 'executive', 'estate', 'mpv-6'],
    faqs: [
      {
        question: 'Is GO CAB UK a metered street-hail taxi service?',
        answer:
          'No. All journeys arranged through GO CAB UK are pre-booked private hire transfers confirmed in advance with a written quotation.',
      },
    ],
  },
  {
    slug: 'long-distance-transfers',
    title: 'Long-Distance Transfers',
    shortDescription:
      'Direct road travel between UK towns, airports, ports, and holiday destinations without rail changes.',
    h1: 'Long-Distance Private Hire Transfers',
    seoTitle: 'Long-Distance Taxi Transfers Across the UK | GO CAB UK',
    metaDescription:
      'Request a quote for long-distance private hire taxi transfers across the UK. Direct door-to-door road journeys with no train changes.',
    intro:
      'For longer cross-country journeys, travelling by rail with heavy bags or multiple passengers can become expensive and inconvenient. A pre-booked private hire transfer offers direct door-to-door road travel at a single agreed vehicle price.',
    whoItSuits: [
      'Inter-airport connections such as Heathrow to Gatwick or Manchester',
      'University student moves with boxes and multiple suitcases',
      'Coastal holiday, cruise terminal, and rural cottage transfers',
      'Groups sharing one vehicle cost instead of buying individual rail tickets',
    ],
    includedHighlights: [
      'Comfort-stop requests accommodated on longer motorway journeys',
      'Clear per-vehicle quotation with no surprise mileage add-ons',
      'Estate and MPV options for heavy luggage loads',
      'Flexible departure times arranged around your schedule',
    ],
    suggestedVehicles: ['saloon', 'executive', 'estate', 'mpv-6', 'mpv-7', 'mpv-8'],
    faqs: [
      {
        question: 'Can we request a rest stop during a long-distance drive?',
        answer:
          'Yes. Mention any planned comfort stops or extra pickup addresses in the additional requirements box so they are factored into your quotation.',
      },
    ],
  },
  {
    slug: 'city-to-city-transfers',
    title: 'City-to-City Transfers',
    shortDescription:
      'Direct private hire travel connecting major UK cities for work, study, and leisure visits.',
    h1: 'City-to-City Transfers',
    seoTitle: 'UK City-to-City Private Hire Transfers | GO CAB UK',
    metaDescription:
      'Travel directly between major UK cities with pre-booked private hire cars. Request a manual quotation from GO CAB UK for your next intercity trip.',
    intro:
      'Connect between major UK cities such as London, Manchester, Birmingham, Bristol, Oxford, Cambridge, Leeds, Edinburgh, and Glasgow in a private pre-booked vehicle, avoiding transfers, luggage racks, and timetables.',
    whoItSuits: [
      'Travellers visiting multiple UK cities on tight schedules',
      'Small teams travelling together between regional offices',
      'Families visiting relatives across the country',
      'International visitors travelling onwards after landing',
    ],
    includedHighlights: [
      'Direct address-to-address routing',
      'One-way and return journey options available',
      'Optional additional stops noted during quotation',
      'Direct journey fulfilment using our own fleet, subject to availability',
    ],
    suggestedVehicles: ['saloon', 'executive', 'estate', 'mpv-6', 'mpv-7'],
    faqs: [
      {
        question: 'Can I book a return city-to-city trip on a different day?',
        answer:
          'Yes. Choose the Return option in the booking form and select both your outbound and return dates and times.',
      },
    ],
  },
  {
    slug: 'family-airport-transfers',
    title: 'Family Airport Transfers',
    shortDescription:
      'Spacious estate cars, MPVs, and 8 seater minibuses suited for children, pushchairs, and holiday luggage.',
    h1: 'Family Airport Transfers',
    seoTitle: 'Family Airport Transfers – MPV & Estate Taxis | GO CAB UK',
    metaDescription:
      'Book spacious estate cars, MPV 6, MPV 7, and 8 seater minibuses for UK family airport transfers. Request a clear quote with space for suitcases and pushchairs.',
    intro:
      'Keeping the whole family, cabin bags, checked suitcases, and a folding buggy together makes the start and end of a holiday far less stressful. Tell us your exact group and luggage details so we can recommend the right vehicle size.',
    whoItSuits: [
      'Parents travelling with young children and pushchairs',
      'Multi-generational groups heading to the airport together',
      'Families comparing one MPV against two separate saloon taxis',
      'Long-haul trips with larger suitcase allowances',
    ],
    includedHighlights: [
      'Estate, MPV 6, MPV 7 Seater, and 8 Seater Minibus categories available where covered',
      'Space check performed manually before quotation',
      'Child seat requirements can be requested in advance (subject to availability)',
      'Direct kerb-to-door convenience at both ends of your flight',
    ],
    suggestedVehicles: ['estate', 'mpv-6', 'mpv-7', 'mpv-8'],
    faqs: [
      {
        question: 'Can I request child or booster seats?',
        answer:
          'Please note the ages and number of children in the additional requirements field. Child seat availability will be confirmed directly by GO CAB UK in your quotation. Under UK law, rules for private hire vehicles differ from private cars, though many parents prefer to bring their own seat for younger infants.',
      },
    ],
  },
];
