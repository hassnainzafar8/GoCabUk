import { ChevronDown } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { FLEET_CATEGORIES } from '../data/fleet';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';

const PAGE_TITLE = 'Birmingham Private Hire Transfers & NEC Travel | GO CAB UK';
const PAGE_DESCRIPTION =
  'Birmingham private hire transfers to Heathrow, BHX and the NEC. Saloons to 8-seaters, with a written fixed-fare quote and nothing to pay upfront.';
const CANONICAL_PATH = '/destinations/birmingham';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const HERO_IMAGE_PATH = '/images/birmingham-private-hire-transfers.jpg';
const HERO_IMAGE_URL = `${SITE_CONFIG.domain}${HERO_IMAGE_PATH}`;
const HERO_IMAGE_ALT =
  'Private hire saloon at a UK airport, illustrating Birmingham private hire transfers';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';
const LINK_CLASS = `font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 transition-colors hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`;

const ON_PAGE_LINKS = [
  { label: 'Heathrow', href: '#heathrow' },
  { label: 'Airports', href: '#airports' },
  { label: 'NEC', href: '#nec' },
  { label: 'Areas', href: '#areas' },
  { label: 'Vehicles', href: '#vehicles' },
  { label: 'Quote', href: '#quote' },
  { label: 'FAQs', href: '#faqs' },
] as const;

const VEHICLE_ROWS = FLEET_CATEGORIES.map((v) => ({
  id: v.id,
  vehicle: v.name,
  capacity:
    v.capacityNote ??
    `Up to ${v.maxPassengers} passengers, ${v.maxSuitcases} suitcases and ${v.maxHandLuggage} hand bags.`,
}));

const BIRMINGHAM_FAQS = [
  {
    question: 'Do you collect from Solihull and Sutton Coldfield?',
    answer:
      'Yes, you can request a quote from either. Enter the full postcode so we can confirm availability for your date.',
  },
  {
    question: 'Can you take our team from the NEC to Heathrow?',
    answer:
      'Send us the hall, finishing time, number of passengers and any exhibition equipment. We will suggest a suitable vehicle in your written quote.',
  },
  {
    question: 'Are the NEC and Birmingham Airport in the Clean Air Zone?',
    answer: 'No. Both are well outside the Middleway ring road.',
  },
  {
    question: 'How much notice should I give?',
    answer:
      'Send your request as early as you can, especially for dates with a major NEC show. Early-morning departures are easier to plan in advance too.',
  },
] as const;

export default function BirminghamDestinationPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${CANONICAL_URL}#webpage`,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        url: CANONICAL_URL,
        inLanguage: 'en-GB',
        isPartOf: {
          '@type': 'WebSite',
          '@id': `${SITE_CONFIG.domain}/#website`,
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Destinations',
            item: `${SITE_CONFIG.domain}/destinations`,
          },
          { '@type': 'ListItem', position: 3, name: 'Birmingham', item: CANONICAL_URL },
        ],
      },
      {
        '@type': 'Service',
        serviceType: 'Private hire transfers',
        provider: {
          '@type': 'Organization',
          '@id': `${SITE_CONFIG.domain}/#organization`,
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`,
        },
        areaServed: {
          '@type': 'City',
          name: 'Birmingham',
        },
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        canonicalPath={CANONICAL_PATH}
        ogImage={HERO_IMAGE_URL}
        ogImageAlt={HERO_IMAGE_ALT}
        jsonLd={jsonLd}
      />

      {/* Hero */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Destinations', to: '/destinations' },
              { label: 'Birmingham' },
            ]}
          />

          <div className="mt-2 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-6">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem] lg:leading-[1.12]">
                Birmingham Private Hire Transfers and Airport Travel
              </h1>
              <p className="mt-6 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-92)] sm:text-[1.0625rem]">
                GO CAB UK arranges Birmingham private hire transfers to Heathrow, Birmingham
                Airport, the NEC and addresses further afield, using our own vehicles and drivers.
                Send us your journey details and a person will review them, then reply with a
                written fixed-fare quote. You pay nothing to ask.
              </p>

              <div className="mt-6">
                <a
                  href="#quote"
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                >
                  Request a Birmingham quote
                </a>
              </div>
            </div>

            <div
              id="quote"
              className="scroll-mt-20 lg:col-span-12"
            >
              <div className="mb-4 max-w-[70ch]">
                <h2 className="text-xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-2xl">
                  Request a quote for your Birmingham transfer
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                  One form covers all our Birmingham private hire transfers. Tell us the pick-up and
                  destination addresses, date, time, passenger numbers and luggage. Add your flight
                  number for airport journeys. We will review the request and send a written quote;
                  your journey is confirmed once you accept it.
                </p>
              </div>
              <BookingForm
                id="dest-form-birmingham"
                heading="Request a Quote in Birmingham"
                initialPickup="Birmingham"
                compact
              />
            </div>

            <div className="lg:col-span-12">
              <div className="overflow-hidden rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] shadow-[0_1px_3px_rgba(15,61,46,0.06)]">
                <picture>
                  <source
                    type="image/avif"
                    srcSet={`${SITE_CONFIG.heroImageAvifSmall} 480w, ${SITE_CONFIG.heroImageAvifMobile} 720w, ${SITE_CONFIG.heroImageAvif} 1200w`}
                    sizes="(max-width: 1023px) 100vw, 480px"
                  />
                  <source
                    type="image/webp"
                    srcSet={`${SITE_CONFIG.heroImageWebpSmall} 480w, ${SITE_CONFIG.heroImageWebpMobile} 720w, ${SITE_CONFIG.heroImageWebp} 1200w`}
                    sizes="(max-width: 1023px) 100vw, 480px"
                  />
                  <img
                    src={HERO_IMAGE_PATH}
                    alt={HERO_IMAGE_ALT}
                    title={HERO_IMAGE_ALT}
                    width={1200}
                    height={670}
                    fetchPriority="high"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    className="aspect-[1200/670] w-full object-cover object-[center_58%]"
                  />
                </picture>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* On this page */}
      <nav aria-label="On this page" className="border-b border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 sm:px-6 lg:px-8">
          <span className="shrink-0 pr-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-secondary-75)]">
            On this page:
          </span>
          <div className="flex items-center whitespace-nowrap">
            {ON_PAGE_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-[48px] shrink-0 items-center border-b-2 border-transparent px-4 text-sm font-medium text-[var(--color-secondary-92)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* Band 1: Heathrow & Other Airports */}
      <div className="bg-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-0">
            <section id="heathrow" className="scroll-mt-20 lg:col-span-6 lg:pr-12">
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Birmingham to Heathrow Airport and back
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  There is no direct train from Birmingham to Heathrow. A direct coach can suit a
                  solo traveller with light luggage, but a private car makes more sense when you
                  have several cases, children or an early flight from a home address outside the
                  centre.
                </p>
                <p>
                  The road journey usually follows the M42 and M40 before joining the M25. Allow a
                  generous margin, because congestion on any of these can change the timing. Please
                  give us your terminal (2, 3, 4 or 5) and flight number.
                </p>
                <p>
                  Travelling home from Heathrow? We can collect you there and take you to your door
                  in Birmingham or the wider West Midlands. If you need both directions, put the two
                  dates in one request. Our{' '}
                  <Link to="/heathrow-airport-transfers/" className={LINK_CLASS}>
                    Heathrow Airport transfer guide
                  </Link>{' '}
                  explains the terminal side of the journey.
                </p>
              </div>
            </section>

            <section
              id="airports"
              className="scroll-mt-20 border-t border-[var(--color-secondary-10)] pt-12 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
            >
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Birmingham Airport, Manchester Airport and longer journeys
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  Birmingham Airport (BHX) sits east of the city, next to Birmingham International
                  station. For terminal pick-up points, drop-off charges and flight arrivals, read
                  our{' '}
                  <Link to="/birmingham-airport-transfers/" className={LINK_CLASS}>
                    guide to Birmingham Airport transfers
                  </Link>
                  .
                </p>
                <p>
                  Some flights are only available, or better timed, from Manchester. That journey
                  normally uses the M6, and our{' '}
                  <Link to="/manchester-airport-transfers/" className={LINK_CLASS}>
                    Manchester Airport guide
                  </Link>{' '}
                  covers the arrival and departure details. For destinations away from the airports,
                  see{' '}
                  <Link to="/services/long-distance-transfers" className={LINK_CLASS}>
                    long-distance private hire
                  </Link>
                  .
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Band 2: NEC & Local Areas */}
      <div className="border-y border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-0">
            <section id="nec" className="scroll-mt-20 lg:col-span-6 lg:pr-12">
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                NEC, Resorts World and Birmingham International
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  The NEC is signposted from the M42, M40 and M6, and Resorts World is next to it.
                  Private hire vehicles like ours can use the NEC&apos;s Piazza drop-off and pick-up
                  area or the Atrium entrance, so tell us which hall you need and when your event
                  finishes. Show traffic can be heavy, particularly at opening and closing times.
                </p>
                <p>
                  Arriving by train? Birmingham International is about five minutes&apos; walk from
                  the NEC. From the airport, the free Air-Rail Link reaches the station in roughly
                  90 seconds, although it does not run between 00:30 and 03:30.
                </p>
                <p>
                  Exhibitors should list display stands, sample cases and other bulky items. A team
                  of four with equipment may need an MPV rather than a car.
                </p>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-sm">
                  <a
                    href="https://www.thenec.co.uk/visitors/getting-here/"
                    className={`inline-flex min-h-[44px] items-center ${LINK_CLASS}`}
                  >
                    NEC travel information
                  </a>
                  <span aria-hidden="true" className="text-[var(--color-secondary-75)]">
                    |
                  </span>
                  <a
                    href="https://www.birminghamairport.co.uk/customer-support/directions-and-transport-faqs/"
                    className={`inline-flex min-h-[44px] items-center ${LINK_CLASS}`}
                  >
                    Birmingham Airport transport information
                  </a>
                </p>
              </div>
            </section>

            <section
              id="areas"
              className="scroll-mt-20 border-t border-[var(--color-secondary-16)] pt-12 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
            >
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Private hire across Birmingham and the West Midlands
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  In the city centre, journeys often start at hotels, offices around Colmore Row and
                  Brindleyplace, the ICC, or New Street, Moor Street and Snow Hill stations. Digbeth
                  and the Jewellery Quarter are within easy reach of the centre, but their side
                  streets make an exact address or entrance helpful.
                </p>
                <p>
                  Further out, Edgbaston takes in the University of Birmingham, so term-time trips
                  may involve far more luggage than usual. Solihull and Sutton Coldfield are mainly
                  door-to-door collections, and a full postcode lets us check the route properly. We
                  can also quote for other West Midlands addresses.
                </p>
                <p>
                  Birmingham&apos;s Clean Air Zone covers the area inside the A4540 Middleway ring
                  road, but not the Middleway itself. It operates all day, every day. The NEC and
                  Birmingham Airport are outside it.{' '}
                  <a
                    href="https://www.tfwm.org.uk/plan-your-journey/ways-to-travel/driving-in-the-west-midlands/birmingham-clean-air-zone/"
                    className={LINK_CLASS}
                  >
                    check the official Clean Air Zone information
                  </a>
                </p>
                <p>
                  For business visitors, we provide booking references and receipts for expense
                  records. Read more about{' '}
                  <Link to="/corporate-travel" className={LINK_CLASS}>
                    corporate travel
                  </Link>{' '}
                  if you arrange journeys for colleagues or clients.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Band 3: Vehicles Table */}
      <div className="bg-[var(--color-dominant)]">
        <section
          id="vehicles"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="max-w-[70ch]">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
              Vehicles for Birmingham private hire transfers
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
              Count the bags as carefully as the passengers.
            </p>
          </div>

          {/* Desktop / Tablet Table */}
          <div className="mt-6 hidden w-full overflow-x-auto rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] shadow-[0_1px_2px_rgba(15,61,46,0.04)] sm:block">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                Typical passenger and luggage capacities for Birmingham private hire vehicles
              </caption>
              <thead className="bg-[var(--color-secondary-04)] text-[var(--color-secondary)]">
                <tr>
                  <th scope="col" className="border-b border-[var(--color-secondary-16)] px-6 py-4 font-semibold whitespace-nowrap">
                    Vehicle
                  </th>
                  <th scope="col" className="border-b border-[var(--color-secondary-16)] px-6 py-4 font-semibold">
                    Capacity
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-secondary-10)] text-[var(--color-secondary-92)]">
                {VEHICLE_ROWS.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-[var(--color-secondary-04)]">
                    <th scope="row" className="px-6 py-4 font-semibold text-[var(--color-secondary)] whitespace-nowrap">
                      {row.vehicle}
                    </th>
                    <td className="px-6 py-4 tabular-nums text-[var(--color-secondary-75)]">{row.capacity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Blocks */}
          <ul className="mt-6 divide-y divide-[var(--color-secondary-10)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] sm:hidden">
            {VEHICLE_ROWS.map((row) => (
              <li key={row.id} className="px-4 py-4 text-sm">
                <p className="font-semibold text-[var(--color-secondary)]">{row.vehicle}</p>
                <p className="mt-2 text-[var(--color-secondary-75)] tabular-nums">{row.capacity}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid grid-cols-1 gap-6 text-base leading-relaxed text-[var(--color-secondary-75)] md:grid-cols-2 lg:gap-12">
            <p className="max-w-[65ch]">
              These are typical figures for standard suitcases (23kg max). In the MPV 7 Seater,
              luggage space changes when all seven seats are used.{' '}
              <Link to="/our-fleet" className={LINK_CLASS}>
                Compare the vehicles
              </Link>
              . Child seats are available, so tell us each child&apos;s age when you enquire. Our{' '}
              <Link to="/services/family-airport-transfers" className={LINK_CLASS}>
                family airport transfer guide
              </Link>{' '}
              has more on travelling with children.
            </p>
            <p className="max-w-[65ch]">
              For airport pick-ups we offer meet and greet, flight tracking and 60 minutes of free
              waiting time. Cover is available 24 hours a day, seven days a week.
            </p>
          </div>
        </section>
      </div>

      {/* Band 4: FAQs */}
      <div className="border-t border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <section
          id="faqs"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Birmingham private hire transfers: common questions
              </h2>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[var(--color-secondary-10)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] px-6 sm:px-8">
                {BIRMINGHAM_FAQS.map((item, idx) => (
                  <details key={`bham-faq-${idx}`} className="group py-2">
                    <summary
                      className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className="faq-chevron h-5 w-5 shrink-0 text-[var(--color-secondary-75)] transition-transform duration-150"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="max-w-[68ch] pb-6 pr-8 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>

              <div className="mt-6">
                <Link
                  to="/destinations"
                  className={`inline-flex min-h-[44px] items-center text-sm ${LINK_CLASS}`}
                >
                  See all the cities we cover
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
