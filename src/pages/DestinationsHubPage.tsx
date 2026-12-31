import { ArrowRight, ChevronDown } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';

const PAGE_TITLE = 'Airport Transfer Destinations Across the UK | GO CAB UK';
const PAGE_DESCRIPTION =
  'Explore our airport transfer destinations: 13 UK city guides covering local airports, districts and main roads. Request a written private hire quote.';
const CANONICAL_PATH = '/destinations';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const HERO_IMAGE_PATH = '/images/uk-airport-transfer-destinations.jpg';
const HERO_IMAGE_URL = `${SITE_CONFIG.domain}${HERO_IMAGE_PATH}`;
const HERO_IMAGE_ALT = 'Dark blue saloon at a UK airport arrivals area for an airport transfer';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';
const FOCUS_RING_DARK =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-secondary)]';

interface AirportCellItem {
  label: string;
  to?: string;
}

const AIRPORT_TABLE_ROWS: ReadonlyArray<{
  city: string;
  cityTo: string;
  airports: ReadonlyArray<AirportCellItem>;
}> = [
  {
    city: 'London',
    cityTo: '/destinations/london',
    airports: [
      { label: 'Heathrow', to: '/heathrow-airport-transfers/' },
      { label: 'Gatwick', to: '/gatwick-airport-transfers/' },
      { label: 'Luton', to: '/luton-airport-transfers/' },
      { label: 'Stansted', to: '/stansted-airport-transfers/' },
      { label: 'London City', to: '/london-city-airport-transfers/' },
    ],
  },
  {
    city: 'Oxford',
    cityTo: '/destinations/oxford',
    airports: [
      { label: 'Heathrow' },
      { label: 'Gatwick' },
      { label: 'Luton' },
      { label: 'Birmingham', to: '/birmingham-airport-transfers/' },
    ],
  },
  {
    city: 'Cambridge',
    cityTo: '/destinations/cambridge',
    airports: [
      { label: 'Stansted' },
      { label: 'Luton' },
      { label: 'Heathrow' },
      { label: 'Gatwick' },
    ],
  },
  {
    city: 'Birmingham',
    cityTo: '/destinations/birmingham',
    airports: [
      { label: 'Birmingham' },
      { label: 'Heathrow' },
      { label: 'Manchester', to: '/manchester-airport-transfers/' },
    ],
  },
  {
    city: 'Nottingham',
    cityTo: '/destinations/nottingham',
    airports: [{ label: 'East Midlands' }, { label: 'Birmingham' }, { label: 'Heathrow' }],
  },
  {
    city: 'Manchester',
    cityTo: '/destinations/manchester',
    airports: [{ label: 'Manchester' }, { label: 'Heathrow' }, { label: 'Birmingham' }],
  },
  {
    city: 'Liverpool',
    cityTo: '/destinations/liverpool',
    airports: [{ label: 'Liverpool John Lennon' }, { label: 'Manchester' }, { label: 'Heathrow' }],
  },
  {
    city: 'Leeds',
    cityTo: '/destinations/leeds',
    airports: [{ label: 'Leeds Bradford' }, { label: 'Manchester' }, { label: 'Heathrow' }],
  },
  {
    city: 'Sheffield',
    cityTo: '/destinations/sheffield',
    airports: [{ label: 'Manchester' }, { label: 'East Midlands' }, { label: 'Heathrow' }],
  },
  {
    city: 'Bristol',
    cityTo: '/destinations/bristol',
    airports: [
      { label: 'Bristol', to: '/bristol-airport-transfers/' },
      { label: 'Heathrow' },
      { label: 'Gatwick' },
    ],
  },
  {
    city: 'Cardiff',
    cityTo: '/destinations/cardiff',
    airports: [{ label: 'Bristol' }, { label: 'Heathrow' }, { label: 'Gatwick' }],
  },
  {
    city: 'Edinburgh',
    cityTo: '/destinations/edinburgh',
    airports: [
      { label: 'Edinburgh', to: '/edinburgh-airport-transfers/' },
      { label: 'Glasgow', to: '/glasgow-airport-transfers/' },
      { label: 'Heathrow' },
    ],
  },
  {
    city: 'Glasgow',
    cityTo: '/destinations/glasgow',
    airports: [{ label: 'Glasgow' }, { label: 'Edinburgh' }, { label: 'Heathrow' }],
  },
];

interface CityCardItem {
  name: string;
  to: string;
  linkLabel: string;
  body: string;
}

interface RegionGroup {
  id: string;
  heading: string;
  jumpLabel: string;
  cols: string;
  cities: ReadonlyArray<CityCardItem>;
}

const REGION_GROUPS: ReadonlyArray<RegionGroup> = [
  {
    id: 'cities',
    heading: 'London, Oxford and Cambridge',
    jumpLabel: 'London, Oxford and Cambridge',
    cols: 'sm:grid-cols-2 lg:grid-cols-3',
    cities: [
      {
        name: 'London',
        to: '/destinations/london',
        linkLabel: 'Explore London transfers',
        body: "London journeys often begin or end at a precise address: a hotel in Mayfair or Westminster, an office in the City or Canary Wharf, or a mainline station such as Paddington or King's Cross. With five airports to choose from, please check the airport and terminal on your booking. Central charging zones and stopping restrictions can also affect where a driver meets you.",
      },
      {
        name: 'Oxford',
        to: '/destinations/oxford',
        linkLabel: 'See the Oxford guide',
        body: 'College addresses in the centre need care, since some streets fall within the Zero Emission Zone or restrict access. Headington, Cowley and the surrounding Oxfordshire towns are usually simpler to reach. For Heathrow, journeys generally follow the M40, which makes it a natural choice for visiting academics, students and their families.',
      },
      {
        name: 'Cambridge',
        to: '/destinations/cambridge',
        linkLabel: 'Read about Cambridge journeys',
        body: 'Colleges, science parks and the station area create quite different pick-up points, sometimes with research equipment or conference material to carry. Stansted is reached by the M11, while Luton trips usually use the A505. There is no direct train to Heathrow, so a door-to-door car saves changing with heavy bags.',
      },
    ],
  },
  {
    id: 'midlands',
    heading: 'Birmingham and Nottingham',
    jumpLabel: 'Midlands',
    cols: 'md:grid-cols-2',
    cities: [
      {
        name: 'Birmingham',
        to: '/destinations/birmingham',
        linkLabel: 'Birmingham city transfer guide',
        body: 'Exhibitions are a big reason to travel here. The NEC and Resorts World sit beside Birmingham Airport, whereas New Street, Edgbaston and the city centre lie further west, and Solihull and Sutton Coldfield add their own suburban pick-ups. The M6, M42 and M40 connect the region with Manchester and London.',
      },
      {
        name: 'Nottingham',
        to: '/destinations/nottingham',
        linkLabel: 'Plan a Nottingham transfer',
        body: 'Pick-ups can be arranged from student halls, university campuses, Beeston or West Bridgford. East Midlands Airport is the local option, but Birmingham and Heathrow widen the choice of flights. Heathrow trips rely on the M1, so allow extra time for congestion near Leicester and Derby.',
      },
    ],
  },
  {
    id: 'northern-england',
    heading: 'Northern England airport transfer destinations',
    jumpLabel: 'Northern England',
    cols: 'sm:grid-cols-2',
    cities: [
      {
        name: 'Manchester',
        to: '/destinations/manchester',
        linkLabel: 'Manchester city guide',
        body: 'Offices cluster in the city centre and at MediaCity in Salford Quays, while Didsbury and Fallowfield have large student and residential communities. Manchester Airport now operates from Terminals 2 and 3, therefore check which one your airline uses. For Heathrow departures, the long run south normally takes the M6 or M1.',
      },
      {
        name: 'Liverpool',
        to: '/destinations/liverpool',
        linkLabel: 'Liverpool and Merseyside transfers',
        body: "Liverpool's cruise terminal, near the Royal Albert Dock, adds a sea connection to the usual airport runs. We also quote from Lime Street, the university areas, Merseyside and the Wirral. Liverpool John Lennon Airport is at Speke, and Manchester Airport is reached along the M62 and M56.",
      },
      {
        name: 'Leeds',
        to: '/destinations/leeds',
        linkLabel: 'Travel from Leeds',
        body: 'A financial and legal centre, Leeds also has a large student population in Headingley and around its universities. Leeds Bradford Airport is close by. Manchester, by contrast, means crossing the Pennines on the M62, where poor weather can slow the journey considerably.',
      },
      {
        name: 'Sheffield',
        to: '/destinations/sheffield',
        linkLabel: 'Sheffield pick-up and airport guide',
        body: 'Sheffield sits between the M1 and the Peak District. Consequently, a Manchester Airport trip may use the Woodhead or Snake Pass, both of which are exposed in winter. East Midlands Airport and Heathrow are reached southwards, with pick-ups from Meadowhall, the university areas or the centre.',
      },
    ],
  },
  {
    id: 'bristol-and-cardiff',
    heading: 'Bristol and Cardiff',
    jumpLabel: 'Bristol and Cardiff',
    cols: 'md:grid-cols-2',
    cities: [
      {
        name: 'Bristol',
        to: '/destinations/bristol',
        linkLabel: 'Bristol city and Bath journeys',
        body: 'Clifton and Redland have tighter streets and parking than the roads around North Bristol, so an exact address helps. Temple Meads, the Harbourside and nearby Bath are covered too. Bristol Airport is reached via the A38, but Heathrow travellers usually head east on the M4.',
      },
      {
        name: 'Cardiff',
        to: '/destinations/cardiff',
        linkLabel: 'Cardiff cross-border transfers',
        body: 'From Cardiff Bay, Cardiff Central and the towns of South Wales, many journeys cross into England. Both Bristol Airport and Heathrow involve a Severn crossing, which no longer carries a toll. Major stadium events can close central streets, so agree a practical pick-up point beforehand.',
      },
    ],
  },
  {
    id: 'scotland',
    heading: 'Scottish airport transfer destinations',
    jumpLabel: 'Scotland',
    cols: 'md:grid-cols-2',
    cities: [
      {
        name: 'Edinburgh',
        to: '/destinations/edinburgh',
        linkLabel: 'Edinburgh visitor transfers',
        body: 'Old Town lanes can make stopping awkward, particularly during the August festivals, whereas New Town and Haymarket are often easier meeting points. Edinburgh Airport lies west of the city near the A8. Visitors arriving through Glasgow can also request a transfer along the M8.',
      },
      {
        name: 'Glasgow',
        to: '/destinations/glasgow',
        linkLabel: 'Glasgow and west Scotland guide',
        body: 'The West End, the city centre and Paisley each sit differently in relation to Glasgow Airport. Some travellers continue to Ayrshire or Loch Lomond, so touring luggage or golf clubs may affect the vehicle needed. Edinburgh Airport is the other regular option, again using the M8.',
      },
    ],
  },
] as const;

const ROUTE_LINKS = [
  { label: 'Changing from Heathrow to Gatwick', to: '/routes/heathrow-to-gatwick' },
  { label: 'Gatwick to Heathrow connections', to: '/routes/gatwick-to-heathrow' },
  { label: 'Heathrow into Central London', to: '/routes/heathrow-to-central-london' },
  {
    label: 'The long-distance run from Heathrow to Manchester',
    to: '/routes/heathrow-to-manchester',
  },
  { label: 'Gatwick to the Sussex coast at Brighton', to: '/routes/gatwick-to-brighton' },
] as const;

const DESTINATIONS_FAQS = [
  {
    question: 'Can you collect me from a city that is not listed?',
    answer:
      'Possibly. Send the full pick-up and drop-off addresses, and we will confirm whether we can provide a written quote.',
  },
  {
    question: 'Do I have to use my nearest airport?',
    answer:
      'No. Choose the airport that suits your flight, then give us its name and terminal. A longer road journey should be planned with extra time.',
  },
  {
    question: 'How are fares worked out?',
    answer:
      'Each request is reviewed by a person and answered with a written fixed-fare quote. There is no instant online price, and you pay nothing to ask.',
  },
  {
    question: 'Can you arrange the return journey as well?',
    answer: 'Yes, include both dates, times and your return flight number in the same request.',
  },
] as const;

export default function DestinationsHubPage() {
  const orderedCities = REGION_GROUPS.flatMap((group) => group.cities);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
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
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: orderedCities.map((city, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: city.name,
            url: `${SITE_CONFIG.domain}${city.to}`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
          { '@type': 'ListItem', position: 2, name: 'Destinations', item: CANONICAL_URL },
        ],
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
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Destinations' }]} />

          <div className="mt-2 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.625rem] lg:leading-[1.12]">
                Airport Transfer Destinations Across the UK
              </h1>
              <p className="mt-6 max-w-[60ch] text-base leading-relaxed text-[var(--color-secondary-92)] sm:text-[1.0625rem]">
                GO CAB UK arranges private hire for 13 cities in England, Wales and Scotland, using
                its own fleet and drivers. Below, our airport transfer destinations are grouped by
                region, so you can find your city, see which airports usually serve it and open the
                local guide for more detail. Heathrow is our main focus, although the right airport
                depends on your flight.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
                <Link
                  to="/book"
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                >
                  Request a written quote
                </Link>
                <a
                  href="#cities"
                  className={`inline-flex min-h-[44px] items-center justify-center px-2 text-sm font-semibold text-[var(--color-secondary)] underline decoration-[var(--color-accent)] decoration-2 underline-offset-4 transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none sm:justify-start ${FOCUS_RING}`}
                >
                  Find your city
                </a>
              </div>
            </div>

            <div className="lg:col-span-12">
              <div className="overflow-hidden rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] shadow-[0_1px_3px_rgba(11,31,58,0.06)]">
                <picture>
                  <source
                    type="image/avif"
                    srcSet={`${SITE_CONFIG.heroImageAvifSmall} 480w, ${SITE_CONFIG.heroImageAvifMobile} 720w, ${SITE_CONFIG.heroImageAvif} 1200w`}
                    sizes="(max-width: 1023px) 100vw, 592px"
                  />
                  <source
                    type="image/webp"
                    srcSet={`${SITE_CONFIG.heroImageWebpSmall} 480w, ${SITE_CONFIG.heroImageWebpMobile} 720w, ${SITE_CONFIG.heroImageWebp} 1200w`}
                    sizes="(max-width: 1023px) 100vw, 592px"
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

      {/* Jump to region bar */}
      <nav aria-label="Jump to region" className="border-b border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 sm:px-6 lg:px-8">
          <span className="shrink-0 pr-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-secondary-75)]">
            Jump to:
          </span>
          <div className="flex items-center whitespace-nowrap">
            {REGION_GROUPS.map((group) => (
              <a
                key={group.id}
                href={`#${group.id}`}
                className={`inline-flex min-h-[48px] shrink-0 items-center border-b-2 border-transparent px-4 text-sm font-medium text-[var(--color-secondary-92)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
              >
                {group.jumpLabel}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* Band 1: Overview & Airport Lookup */}
      <div className="bg-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Choosing your airport transfer destination */}
            <section className="lg:col-span-5 lg:sticky lg:top-24">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.875rem] sm:leading-tight">
                Choosing your airport transfer destination
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  Start with whichever end of the journey is less familiar. If you know your city
                  but want to compare airports, use the city guide. On the other hand, if your
                  flight is already booked, our{' '}
                  <Link
                    to="/airport-transfers"
                    className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                  >
                    directory of airport transfer guides
                  </Link>{' '}
                  is the quicker route because it is organised by airport. Route guides cover a
                  handful of specific journeys between two places.
                </p>
                <p>
                  Cities outside this list are not ruled out. Send us both postcodes and we will
                  tell you whether we can quote.
                </p>
              </div>
            </section>

            {/* Airport lookup table */}
            <section className="lg:col-span-7">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.875rem] sm:leading-tight">
                Which airport serves each destination?
              </h2>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
                Flight times and fares matter as much as distance, so travellers often look beyond
                their nearest airport. This table shows the airports our city guides cover.
              </p>

              {/* Desktop / Tablet Table */}
              <div className="mt-6 hidden overflow-x-auto rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] shadow-[0_1px_2px_rgba(11,31,58,0.04)] sm:block">
                <table className="w-full border-collapse text-left text-sm">
                  <caption className="sr-only">Airports commonly requested by city</caption>
                  <thead className="bg-[var(--color-secondary-04)] text-[var(--color-secondary)]">
                    <tr>
                      <th
                        scope="col"
                        className="w-[28%] border-b border-[var(--color-secondary-16)] px-6 py-4 font-semibold"
                      >
                        City
                      </th>
                      <th
                        scope="col"
                        className="border-b border-[var(--color-secondary-16)] px-6 py-4 font-semibold"
                      >
                        Airports commonly requested
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-secondary-10)] text-[var(--color-secondary-75)]">
                    {AIRPORT_TABLE_ROWS.map((row) => (
                      <tr key={row.city} className="transition-colors hover:bg-[var(--color-secondary-04)]">
                        <th
                          scope="row"
                          className="whitespace-nowrap px-6 py-4 font-semibold text-[var(--color-secondary)]"
                        >
                          <Link
                            to={row.cityTo}
                            className={`text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                          >
                            {row.city}
                          </Link>
                        </th>
                        <td className="px-6 py-4 leading-relaxed">
                          {row.airports.map((airport, idx) => (
                            <span key={`${row.city}-${airport.label}`}>
                              {airport.to ? (
                                <Link
                                  to={airport.to}
                                  className={`font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                                >
                                  {airport.label}
                                </Link>
                              ) : (
                                airport.label
                              )}
                              {idx < row.airports.length - 1 ? ', ' : ''}
                            </span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Rows */}
              <ul className="mt-6 divide-y divide-[var(--color-secondary-10)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] sm:hidden">
                {AIRPORT_TABLE_ROWS.map((row) => (
                  <li key={row.city} className="px-4 py-4 text-sm">
                    <Link
                      to={row.cityTo}
                      className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                    >
                      {row.city}
                    </Link>
                    <p className="mt-2 leading-relaxed text-[var(--color-secondary-75)]">
                      {row.airports.map((airport) => airport.label).join(', ')}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      {/* Band 2: Regional City Directory */}
      <div className="border-y border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:space-y-12 lg:px-8 lg:py-20">
          {REGION_GROUPS.map((group) => (
            <section key={group.id} id={group.id} className="scroll-mt-20">
              <div className="border-b border-[var(--color-secondary-16)] pb-4">
                <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                  {group.heading}
                </h2>
              </div>

              <div className={`mt-6 grid grid-cols-1 gap-6 lg:gap-6 ${group.cols}`}>
                {group.cities.map((city) => (
                  <article
                    key={city.name}
                    className="flex h-full flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6 transition-colors hover:border-[var(--color-secondary-24)] motion-reduce:transition-none"
                  >
                    <h3 className="text-lg font-semibold tracking-tight text-[var(--color-secondary)]">
                      {city.name}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">{city.body}</p>
                    <div className="mt-auto pt-6">
                      <div className="border-t border-[var(--color-secondary-06)] pt-4">
                        <Link
                          to={city.to}
                          className={`group/link inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 transition-colors hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`}
                        >
                          <span>{city.linkLabel}</span>
                          <ArrowRight
                            className="h-4 w-4 shrink-0 transition-transform group-hover/link:translate-x-0.5 motion-reduce:transition-none"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Band 3: Intercity Routes & Vehicles */}
      <div className="bg-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-0">
            {/* Between cities and airports */}
            <section className="lg:col-span-6 lg:pr-12">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Airport transfers between cities and airports
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                Some journeys connect two flights, while others link a regional home with a
                long-haul departure. Changing airports needs particular care: separate tickets may
                mean collecting bags and checking in again, so leave a generous margin and confirm
                your airline&apos;s cut-off times.
              </p>
              <p className="mt-6 text-sm font-semibold text-[var(--color-secondary)]">
                We have published guides for these routes:
              </p>
              <ul className="mt-2 divide-y divide-[var(--color-secondary-10)] border-y border-[var(--color-secondary-10)]">
                {ROUTE_LINKS.map((route) => (
                  <li key={route.to}>
                    <Link
                      to={route.to}
                      className={`group/route flex min-h-[46px] items-center justify-between gap-4 py-2 text-[15px] font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`}
                    >
                      <span className="underline underline-offset-4">{route.label}</span>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-[var(--color-secondary-75)] transition-all group-hover/route:translate-x-0.5 group-hover/route:text-[var(--color-secondary)] motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-base leading-relaxed text-[var(--color-secondary-75)]">
                For other intercity trips, read about{' '}
                <Link
                  to="/services/city-to-city-transfers"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  city-to-city private hire
                </Link>{' '}
                or{' '}
                <Link
                  to="/services/long-distance-transfers"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  long-distance transfers
                </Link>
                .
              </p>
            </section>

            {/* Vehicles and booking */}
            <section className="border-t border-[var(--color-secondary-10)] pt-12 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Vehicles and booking for airport transfers
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  A saloon or executive car carries up to three passengers plus three standard
                  suitcases (23kg max), or four passengers plus hand luggage. An estate takes up to
                  four passengers plus four standard suitcases (23kg max). Larger parties can choose
                  an MPV 6 (up to five passengers plus five suitcases, or six with hand luggage),
                  MPV 7 or an 8 seater minibus (eight passengers plus up to eight standard
                  suitcases, 23kg max). Tell us about every bag, pushchair and child seat, because a
                  full passenger load does not always leave space for large cases. You can compare
                  them on the{' '}
                  <Link
                    to="/our-fleet"
                    className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                  >
                    fleet page
                  </Link>
                  .
                </p>
                <p>
                  Meet and greet, flight tracking and child seats are available, and we include 50
                  minutes of free waiting time. Cover runs 24 hours a day, seven days a week.
                </p>
                <p>
                  Families can find more in our{' '}
                  <Link
                    to="/services/family-airport-transfers"
                    className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                  >
                    family airport transfer guide
                  </Link>
                  , while employers arranging staff travel should see{' '}
                  <Link
                    to="/corporate-travel"
                    className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                  >
                    business and corporate travel
                  </Link>
                  .
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Band 4: FAQs */}
      <div className="border-t border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Airport transfer destinations: common questions
              </h2>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[var(--color-secondary-10)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] px-6 sm:px-8">
                {DESTINATIONS_FAQS.map((item, idx) => (
                  <details key={`dest-faq-${idx}`} className="group py-2">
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
            </div>
          </div>
        </section>
      </div>

      {/* Band 5: Closing Call to Action */}
      <section className="bg-[var(--color-secondary)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-8 lg:py-12">
          <div className="max-w-[60ch]">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--color-dominant)] sm:text-[1.875rem] sm:leading-tight">
              Request a quote for your airport transfer
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-dominant-75)]">
              Send us your pick-up point, destination, date, time, flight number, passengers and
              luggage. We will reply with a written quote for you to consider.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-center">
            <Link
              to="/book"
              className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-accent-88)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING_DARK}`}
            >
              Request a written quote
            </Link>
            <Link
              to="/contact-us"
              className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[var(--border-on-dark)] bg-transparent px-6 py-2 text-sm font-semibold text-[var(--color-dominant)] transition-colors hover:bg-[var(--color-dominant-95)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING_DARK}`}
            >
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
