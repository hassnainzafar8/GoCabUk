import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link, useRouter } from '../router/RouterContext';

const PAGE_TITLE = 'UK Airport Transfers Directory: 10 Airports | GO CAB UK';
const PAGE_DESCRIPTION =
  'Compare UK airport transfers for 10 major airports, led by Heathrow. View each guide and request a written quote from GO CAB UK, a direct operator.';
const CANONICAL_URL = `${SITE_CONFIG.domain}/airport-transfers`;

const REGIONS = [
  'All Regions',
  'London & South East',
  'Midlands & North',
  'South West & Wales',
  'Scotland',
] as const;

interface AirportDirectoryCopy {
  slug: string;
  description: string;
  guideAriaLabel: string;
  isMainFocus?: boolean;
}

const AIRPORT_DIRECTORY_COPY: Record<string, AirportDirectoryCopy> = {
  'heathrow-airport': {
    slug: 'heathrow-airport',
    description:
      'Our main focus. Pre-booked travel for Terminals 2, 3, 4 and 5, with pickup car park guidance and M4 and M25 access notes.',
    guideAriaLabel: 'View Heathrow Airport guide',
    isMainFocus: true,
  },
  'gatwick-airport': {
    slug: 'gatwick-airport',
    description:
      'North and South Terminal guidance for journeys to London, Brighton, Heathrow, Surrey and Sussex.',
    guideAriaLabel: 'View Gatwick Airport guide',
  },
  'luton-airport': {
    slug: 'luton-airport',
    description:
      'Single-terminal guidance near M1 Junction 10 for North London, Bedfordshire and Cambridge.',
    guideAriaLabel: 'View Luton Airport guide',
  },
  'stansted-airport': {
    slug: 'stansted-airport',
    description:
      'Pickup and drop-off guidance near M11 Junction 8 for Cambridge, Essex, Hertfordshire and East London.',
    guideAriaLabel: 'View Stansted Airport guide',
  },
  'london-city-airport': {
    slug: 'london-city-airport',
    description:
      'Royal Docks guidance covering drop-off rules, nearby rail links and direct travel across London.',
    guideAriaLabel: 'View London City Airport guide',
  },
  'manchester-airport': {
    slug: 'manchester-airport',
    description:
      'Terminals 2 and 3 guidance near M56 Junction 5 for Manchester, Liverpool, Leeds and Sheffield.',
    guideAriaLabel: 'View Manchester Airport guide',
  },
  'birmingham-airport': {
    slug: 'birmingham-airport',
    description:
      'Guidance near M42 Junction 6 and the NEC for Birmingham, Coventry, Nottingham and Oxford.',
    guideAriaLabel: 'View Birmingham Airport guide',
  },
  'bristol-airport': {
    slug: 'bristol-airport',
    description:
      'A38 access guidance covering Drop & Go, the Waiting Zone, coach links and direct travel.',
    guideAriaLabel: 'View Bristol Airport guide',
  },
  'edinburgh-airport': {
    slug: 'edinburgh-airport',
    description:
      'Ingliston terminal guidance covering parking, public transport links and direct travel in Scotland.',
    guideAriaLabel: 'View Edinburgh Airport guide',
  },
  'glasgow-airport': {
    slug: 'glasgow-airport',
    description:
      'Guidance near M8 Junction 28 covering pick-up, parking, bus links and direct travel.',
    guideAriaLabel: 'View Glasgow Airport guide',
  },
};

const AIRPORT_ORDER = [
  'heathrow-airport',
  'gatwick-airport',
  'luton-airport',
  'stansted-airport',
  'london-city-airport',
  'manchester-airport',
  'birmingham-airport',
  'bristol-airport',
  'edinburgh-airport',
  'glasgow-airport',
] as const;

const FEATURED_ROUTES = [
  {
    label: 'Heathrow Airport to Central London',
    distance: 'approx. 15–18 road miles',
    corridor: 'M4 / A4 Great West Road',
    to: '/routes/heathrow-to-central-london',
  },
  {
    label: 'Heathrow Airport to Gatwick Airport',
    distance: 'approx. 42 road miles',
    corridor: 'M25 and M23 spur',
    to: '/routes/heathrow-to-gatwick',
  },
  {
    label: 'Gatwick Airport to Heathrow Airport',
    distance: 'approx. 42 road miles',
    corridor: 'M23 northbound and M25',
    to: '/routes/gatwick-to-heathrow',
  },
  {
    label: 'Heathrow Airport to Manchester',
    distance: 'approx. 195–205 road miles',
    corridor: 'M40 / M42 / M6 (or M1 / M6)',
    to: '/routes/heathrow-to-manchester',
  },
  {
    label: 'Gatwick Airport to Brighton',
    distance: 'approx. 28 road miles',
    corridor: 'M23 / A23 southbound',
    to: '/routes/gatwick-to-brighton',
  },
] as const;

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';

const INLINE_LINK = `font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`;

export default function AirportHubPage() {
  const { navigate } = useRouter();
  const [selectedRegion, setSelectedRegion] = useState<string>('All Regions');

  const orderedAirports = useMemo(() => {
    const bySlug = new Map(AIRPORTS.map((airport) => [airport.slug, airport]));
    return AIRPORT_ORDER.flatMap((slug) => {
      const airport = bySlug.get(slug);
      const copy = AIRPORT_DIRECTORY_COPY[slug];
      if (!airport || !copy) return [];
      return [
        {
          slug: airport.slug,
          name: airport.name,
          iata: airport.iata,
          region: airport.region,
          routePath: airport.routePath,
          heading: `${airport.name} (${airport.iata})`,
          prefillValue: `${airport.name} (${airport.iata})`,
          description: copy.description,
          guideAriaLabel: copy.guideAriaLabel,
          isMainFocus: Boolean(copy.isMainFocus),
        },
      ];
    });
  }, []);

  const filtered =
    selectedRegion === 'All Regions'
      ? orderedAirports
      : orderedAirports.filter((airport) => airport.region === selectedRegion);

  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${CANONICAL_URL}#webpage`,
          url: CANONICAL_URL,
          name: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          inLanguage: 'en-GB',
          breadcrumb: { '@id': `${CANONICAL_URL}#breadcrumb` },
          mainEntity: { '@id': `${CANONICAL_URL}#airport-list` },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${CANONICAL_URL}#breadcrumb`,
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: `${SITE_CONFIG.domain}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Airport Transfers',
              item: CANONICAL_URL,
            },
          ],
        },
        {
          '@type': 'ItemList',
          '@id': `${CANONICAL_URL}#airport-list`,
          numberOfItems: orderedAirports.length,
          itemListElement: orderedAirports.map((airport, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: airport.heading,
            url: `${SITE_CONFIG.domain}${airport.routePath}`,
          })),
        },
      ],
    }),
    [orderedAirports]
  );

  return (
    <>
      <SeoHead
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        canonicalPath="/airport-transfers"
        ogImageAlt="Private hire saloon for UK airport transfers outside a terminal arrivals area"
        jsonLd={jsonLd}
      />

      {/* 1 & 2. Breadcrumb + Hero */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Airport Transfers' }]} />

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
                UK Airport Transfers
              </h1>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-92)]">
                GO CAB UK arranges UK airport transfers with its own fleet and drivers, so you deal
                directly with the operator rather than a broker. Heathrow is our main focus, but you
                can also find guides for nine other major airports below.
              </p>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
                First, choose your airport. Then read its guide or request a quote, and we will
                confirm availability for your journey individually.
              </p>

              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to="/book"
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                >
                  Request a Transfer Quote
                </Link>
                <a
                  href="#airport-directory"
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[var(--color-secondary)] bg-[var(--color-dominant)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary-04)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                >
                  Browse Airports
                </a>
              </div>
            </div>

            <div className="lg:col-span-12">
              <div className="overflow-hidden rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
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
                    src={SITE_CONFIG.heroImage}
                    alt="Private hire saloon for UK airport transfers outside a terminal arrivals area"
                    title="Private hire saloon for UK airport transfers outside a terminal arrivals area"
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

      {/* 3. Directory */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <h2
            id="airport-directory"
            className="scroll-mt-20 text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]"
          >
            Browse UK Airport Transfers by Region
          </h2>
          <p className="mt-2 max-w-[68ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            Use the filters to narrow the list by region. In addition, each guide covers pickup,
            drop-off and road access, so you can check the practical details before you book.
          </p>

          <div
            className="mt-6 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter airports by UK region"
          >
            {REGIONS.map((region) => {
              const active = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[44px] items-center rounded-md border px-4 py-2 text-sm font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                    active
                      ? 'border-[var(--color-secondary)] bg-[var(--color-secondary)] text-[var(--color-dominant)]'
                      : 'border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] text-[var(--color-secondary)] hover:border-[var(--color-accent)] hover:bg-[var(--color-dominant)]'
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>

          <p
            role="status"
            aria-live="polite"
            className="mt-4 text-sm font-medium text-[var(--color-secondary-75)]"
          >
            Showing {filtered.length} {filtered.length === 1 ? 'airport' : 'airports'}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((airport) => {
              const pickupHref = `/book?pickup=${encodeURIComponent(airport.prefillValue)}`;
              const dropoffHref = `/book?destination=${encodeURIComponent(airport.prefillValue)}`;

              return (
                <article
                  key={airport.slug}
                  className={`flex h-full flex-col rounded-lg border bg-[var(--color-dominant)] p-6 ${
                    airport.isMainFocus
                      ? 'border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/20 sm:col-span-2 lg:col-span-3'
                      : 'border-[var(--color-secondary-16)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded bg-[var(--color-secondary-04)] px-2 py-2 text-xs font-semibold text-[var(--color-secondary)] tabular-nums">
                      {airport.iata}
                    </span>
                    <span className="text-xs font-medium text-[var(--color-secondary-75)]">{airport.region}</span>
                    {airport.isMainFocus && (
                      <span className="inline-flex items-center rounded bg-[var(--color-accent)] px-2 py-2 text-xs font-semibold text-[var(--color-secondary)]">
                        Main focus
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-xl font-semibold text-[var(--color-secondary)]">{airport.heading}</h3>

                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                    {airport.description}
                  </p>

                  <div className="mt-auto pt-6 space-y-2">
                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                      <button
                        type="button"
                        onClick={() => navigate(pickupHref)}
                        aria-label={`Request quote from ${airport.name}`}
                        className={`inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                      >
                        Request quote
                      </button>
                      <Link
                        to={airport.routePath}
                        aria-label={airport.guideAriaLabel}
                        className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[var(--color-secondary)] bg-[var(--color-dominant)] px-4 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary-04)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                      >
                        View guide
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </Link>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(dropoffHref)}
                      aria-label={`Request drop-off quote to ${airport.name}`}
                      className={`inline-flex min-h-[44px] cursor-pointer items-center text-left text-xs font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`}
                    >
                      Travelling to the airport? Get a drop-off quote
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Featured routes */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Popular Routes for Airport Transfers
          </h2>
          <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            These route guides are a useful starting point. Distances are approximate because the
            actual mileage depends on your exact address.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_ROUTES.map((route, idx) => (
              <div
                key={route.to}
                className={`flex flex-col justify-between rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6 ${
                  idx === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <Link
                  to={route.to}
                  className={`inline-flex min-h-[44px] items-center justify-between gap-4 text-base font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
                >
                  <span>{route.label}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--color-secondary)]" aria-hidden="true" />
                </Link>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-secondary-75)]">
                  {route.distance} · {route.corridor}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How quoting works */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            How UK Airport Transfers Work With Us
          </h2>

          <ol className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <li className="border-t border-[var(--color-secondary-24)] pt-4">
              <span className="text-sm font-semibold text-[var(--color-secondary)] tabular-nums">1.</span>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                <strong className="font-semibold text-[var(--color-secondary)]">Share your journey.</strong>{' '}
                First, tell us your pickup point, destination, date, time, passengers and luggage.
              </p>
            </li>
            <li className="border-t border-[var(--color-secondary-24)] pt-4">
              <span className="text-sm font-semibold text-[var(--color-secondary)] tabular-nums">2.</span>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                <strong className="font-semibold text-[var(--color-secondary)]">We check availability.</strong>{' '}
                Next, our team reviews your enquiry against our own fleet.
              </p>
            </li>
            <li className="border-t border-[var(--color-secondary-24)] pt-4">
              <span className="text-sm font-semibold text-[var(--color-secondary)] tabular-nums">3.</span>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                <strong className="font-semibold text-[var(--color-secondary)]">Receive a written quote.</strong>{' '}
                Although there is no instant automated price, sending a request takes no payment.
              </p>
            </li>
            <li className="border-t border-[var(--color-secondary-24)] pt-4">
              <span className="text-sm font-semibold text-[var(--color-secondary)] tabular-nums">4.</span>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                <strong className="font-semibold text-[var(--color-secondary)]">Confirm when ready.</strong>{' '}
                Finally, book only if the quote suits you.
              </p>
            </li>
          </ol>

          <p className="mt-6 max-w-[68ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            For more detail, read{' '}
            <Link to="/services/airport-transfers" className={INLINE_LINK}>
              how pre-booked airport transfers work
            </Link>
            . If your journey goes well beyond the airport area, see our{' '}
            <Link to="/services/long-distance-transfers" className={INLINE_LINK}>
              long-distance transfers
            </Link>{' '}
            page.
          </p>
        </div>
      </section>

      {/* 6. Vehicles */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Choosing a Vehicle for Airport Transfers
          </h2>
          <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            For example, we offer saloon, executive, estate, MPV 6, MPV 7 and 8 seater minibus
            categories. However, the right choice depends on both passengers and luggage, so please
            list every large case when you enquire. You can compare the options on{' '}
            <Link to="/our-fleet" className={INLINE_LINK}>
              our fleet
            </Link>{' '}
            page. Families may also find our{' '}
            <Link to="/services/family-airport-transfers" className={INLINE_LINK}>
              family airport transfers
            </Link>{' '}
            guide helpful, while business travellers can visit{' '}
            <Link to="/corporate-travel" className={INLINE_LINK}>
              corporate travel
            </Link>
            .
          </p>
        </div>
      </section>

      {/* 7. FAQs */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                UK Airport Transfers FAQs
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-[var(--color-secondary-16)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
              <details className="group p-6">
                <summary
                  className={`flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  <span>Which airports can I request a quote for?</span>
                  <span aria-hidden="true" className="text-[var(--color-secondary)] text-lg leading-none">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                  Currently, this directory covers Heathrow, Gatwick, Luton, Stansted, London City,
                  Manchester, Birmingham, Bristol, Edinburgh and Glasgow.
                </p>
              </details>

              <details className="group p-6">
                <summary
                  className={`flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  <span>Are you a broker?</span>
                  <span aria-hidden="true" className="text-[var(--color-secondary)] text-lg leading-none">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                  No. Instead, GO CAB UK is a direct operator with its own fleet and drivers.
                </p>
              </details>

              <details className="group p-6">
                <summary
                  className={`flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  <span>Will I see a price straight away?</span>
                  <span aria-hidden="true" className="text-[var(--color-secondary)] text-lg leading-none">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                  Not instantly, because we first review each request and then send you a written
                  quote.
                </p>
              </details>

              <details className="group p-6">
                <summary
                  className={`flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  <span>Do I pay when I send an enquiry?</span>
                  <span aria-hidden="true" className="text-[var(--color-secondary)] text-lg leading-none">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                  No. In fact, you do not pay anything by sending a request.
                </p>
              </details>

              <details className="group p-6">
                <summary
                  className={`flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  <span>Can I travel to a town or city rather than between airports?</span>
                  <span aria-hidden="true" className="text-[var(--color-secondary)] text-lg leading-none">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                  Yes, so simply enter your destination on the request form. Moreover, our{' '}
                  <Link to="/destinations" className={INLINE_LINK}>
                    destination guides
                  </Link>{' '}
                  also cover a number of UK towns and cities.
                </p>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Closing Call to Action */}
      <section className="bg-[var(--color-secondary-04)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-8 lg:py-12">
          <div className="max-w-2xl">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Ready to Plan Your Journey?
            </h2>
            <p className="mt-2 text-base leading-relaxed text-[var(--color-secondary-75)]">
              First, tell us where and when you need to travel. We will then check availability and
              reply with a written quote for your UK airport transfers.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              to="/book"
              className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
            >
              Request a Transfer Quote
            </Link>
            <Link
              to="/heathrow-airport-transfers/"
              className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[var(--color-secondary)] bg-[var(--color-dominant)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary-04)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
            >
              Heathrow Airport transfer guide
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
