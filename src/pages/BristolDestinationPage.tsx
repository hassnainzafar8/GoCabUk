import { ChevronDown } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';

const PAGE_TITLE = 'Bristol Private Hire: Heathrow & Bath | GO CAB UK';
const PAGE_DESCRIPTION =
  'Bristol private hire transfers from Clifton, Temple Meads and beyond to Heathrow, Gatwick, Bath and BRS. Request a written fixed-fare quote.';
const CANONICAL_PATH = '/destinations/bristol';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const HERO_IMAGE_PATH = SITE_CONFIG.heroImage;
const HERO_IMAGE_URL = `${SITE_CONFIG.domain}${HERO_IMAGE_PATH}`;
const HERO_IMAGE_ALT = SITE_CONFIG.heroImageAlt;

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';
const LINK_CLASS = `font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 transition-colors hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`;

const ON_PAGE_LINKS = [
  { label: 'Heathrow', href: '#heathrow' },
  { label: 'Airports', href: '#airports' },
  { label: 'Bristol areas', href: '#areas' },
  { label: 'Bath and beyond', href: '#bath' },
  { label: 'Vehicles', href: '#vehicles' },
  { label: 'Quote', href: '#quote' },
  { label: 'FAQs', href: '#faqs' },
] as const;

export default function BristolDestinationPage() {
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
          { '@type': 'ListItem', position: 3, name: 'Bristol', item: CANONICAL_URL },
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
          name: 'Bristol',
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
              { label: 'Bristol' },
            ]}
          />

          <div className="mt-2 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-6">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem] lg:leading-[1.12]">
                Bristol Private Hire Transfers and Airport Travel
              </h1>
              <p className="mt-6 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-92)] sm:text-[1.0625rem]">
                GO CAB UK arranges Bristol private hire transfers from homes, hotels, offices and
                stations to Heathrow, Gatwick, Bristol Airport and towns across the region. We use
                our own vehicles and drivers. Tell us about your journey and we will reply with a
                written fixed-fare quote, with nothing to pay when you ask.
              </p>

              <div className="mt-6">
                <a
                  href="#quote"
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                >
                  Request a Bristol quote
                </a>
              </div>
            </div>

            <div
              id="quote"
              className="scroll-mt-20 lg:col-span-12"
            >
              <div className="mb-4 max-w-[70ch]">
                <h2 className="text-xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-2xl">
                  Request a quote for Bristol private hire transfers
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                  Enter the pick-up and destination, date, time, passengers and bags, plus your
                  flight number if you have one. A person reviews every request. Your journey is
                  confirmed once you accept the written quote.
                </p>
              </div>
              <BookingForm
                id="dest-form-bristol"
                heading="Request a Quote in Bristol"
                initialPickup="Bristol"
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
                Bristol to Heathrow Airport and back
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  Heathrow is our main airport focus, and from Bristol the road journey usually
                  follows the M4. There is no direct train from Temple Meads to Heathrow, although
                  direct coaches run from the city&apos;s bus and coach station. A coach can be good
                  value if you travel light. A private car is more practical when you have several
                  cases, young children or a pick-up well away from the centre.
                </p>
                <p>
                  Traffic on the M4 and around the terminals varies, so build in a margin before
                  your check-in deadline. Send us your terminal and flight number. For the journey
                  home, we can collect you at Heathrow and drive you to your own door; both
                  directions can go in one request. Read our{' '}
                  <Link to="/heathrow-airport-transfers/" className={LINK_CLASS}>
                    Heathrow Airport transfer guide
                  </Link>{' '}
                  for terminal details.
                </p>
              </div>
            </section>

            <section
              id="airports"
              className="scroll-mt-20 border-t border-[var(--color-secondary-10)] pt-12 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
            >
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Bristol Airport, Gatwick and Birmingham
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  Bristol Airport (BRS) is south-west of the city on the A38. Pick-up arrangements,
                  parking areas and terminal advice are covered in our{' '}
                  <Link to="/bristol-airport-transfers/" className={LINK_CLASS}>
                    Bristol Airport transfer guide
                  </Link>
                  .
                </p>
                <p>
                  Flying from somewhere else? Gatwick journeys usually take the M4, M25 and M23,
                  while Birmingham is reached mainly by the M5 and M42. Compare the terminal
                  information for{' '}
                  <Link to="/gatwick-airport-transfers/" className={LINK_CLASS}>
                    Gatwick
                  </Link>{' '}
                  or{' '}
                  <Link to="/birmingham-airport-transfers/" className={LINK_CLASS}>
                    Birmingham Airport
                  </Link>
                  , or browse{' '}
                  <Link to="/airport-transfers" className={LINK_CLASS}>
                    all our airport transfer guides
                  </Link>
                  .
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Band 2: Bristol Areas, Bath & Clean Air Zone */}
      <div className="border-y border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-0">
            <section id="areas" className="scroll-mt-20 lg:col-span-6 lg:pr-12">
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Areas we quote from across Bristol
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  In the centre and Harbourside, give us the building name or hotel entrance,
                  because a postcode can cover several doors. At Temple Meads, say which entrance
                  you will use: an eastern entrance opened in 2026. Bristol Parkway, to the north,
                  is a useful meeting point if your train arrives from London, South Wales or the
                  Midlands.
                </p>
                <p>
                  Clifton, Clifton Village and Redland have narrow and often heavily parked streets,
                  so mention steps, heavy luggage or anywhere a car can safely stop. South of the
                  river, we can collect from Bedminster and neighbouring streets. In the north,
                  pick-ups include Filton, with its aerospace employers, Southmead, including the
                  hospital, and Cribbs Causeway.
                </p>
              </div>
            </section>

            <section
              id="bath"
              className="scroll-mt-20 border-t border-[var(--color-secondary-16)] pt-12 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
            >
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Bath, North Somerset and further afield
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  Bath is a common onward destination for visitors arriving by air, while Keynsham
                  sits between the two cities. To the west and south-west, we can quote for
                  Portishead, Clevedon, Nailsea and Weston-super-Mare. Yate and Gloucester lie to
                  the north-east and north.
                </p>
                <p>
                  Across the Severn, journeys to Newport and Cardiff follow the motorway, and the
                  old bridge tolls no longer apply. See our{' '}
                  <Link to="/destinations/cardiff" className={LINK_CLASS}>
                    Cardiff destination page
                  </Link>{' '}
                  if you are starting there. For other long runs, read about{' '}
                  <Link to="/services/long-distance-transfers" className={LINK_CLASS}>
                    long-distance transfers
                  </Link>{' '}
                  or{' '}
                  <Link to="/services/city-to-city-transfers" className={LINK_CLASS}>
                    city-to-city travel
                  </Link>
                  .
                </p>
              </div>
            </section>
          </div>

          <section className="mt-12 grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
                Bristol&apos;s Clean Air Zone and your pick-up
              </h2>
            </div>
            <div className="max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                Bristol operates a Clean Air Zone in the central part of the city. If your journey
                starts or ends nearby, give us the full address so that we can check the approach
                before quoting.{' '}
                <a
                  href="https://www.bristol.gov.uk/residents/streets-travel/bristols-caz/view-a-map"
                  className={LINK_CLASS}
                >
                  check the council&apos;s Clean Air Zone map
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Band 3: Vehicles (no table, exact live vehicle copy preserved verbatim) */}
      <div className="bg-[var(--color-dominant)]">
        <section
          id="vehicles"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
        >
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] sm:leading-tight">
            Vehicles for Bristol private hire transfers
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-x-12 gap-y-6 text-base leading-relaxed text-[var(--color-secondary-75)] md:grid-cols-2">
            <div className="max-w-[70ch] space-y-4">
              <p>
                Holidaymakers, university students, and business teams often underestimate suitcase
                space when booking standard cars. Choose a Saloon or Executive car (up to 3
                passengers plus 3 standard suitcases, or 4 with hand luggage), an Estate (up to 4
                passengers plus 4 standard suitcases, 23kg max), or an MPV 6, MPV 7, or 8 Seater
                Minibus to keep the whole party in one GO CAB UK vehicle.
              </p>
              <p>
                Direct enquiries are reviewed manually by our team, who check fleet availability,
                note any relevant urban zone access rules, and return a clear written quotation
                before you commit.
              </p>
              <p>
                If you are unsure which category fits best, select the option for our team to
                recommend a vehicle and include accurate passenger, suitcase, and hand-luggage
                counts.
              </p>
            </div>
            <div className="max-w-[70ch] space-y-4">
              <p>
                Please mention every suitcase, pushchair, golf bag or sample case. See{' '}
                <Link to="/our-fleet" className={LINK_CLASS}>
                  our fleet
                </Link>
                .
              </p>
              <p>
                Families can ask for child seats; give us each child&apos;s age. There is more
                advice in our{' '}
                <Link to="/services/family-airport-transfers" className={LINK_CLASS}>
                  family transfer guide
                </Link>
                . For staff and visitors, we provide booking references and receipts, explained
                further under{' '}
                <Link to="/corporate-travel" className={LINK_CLASS}>
                  corporate travel
                </Link>
                .
              </p>
              <p>
                For airport pick-ups we offer meet and greet, flight tracking and 60 minutes of free
                waiting time. Cover is available 24 hours a day, seven days a week.
              </p>
            </div>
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
                Bristol private hire transfers: common questions
              </h2>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[var(--color-secondary-10)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] px-6 sm:px-8">
                <details className="group py-2">
                  <summary
                    className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
                  >
                    <span>Can you take us from Bath to Heathrow?</span>
                    <ChevronDown
                      className="faq-chevron h-5 w-5 shrink-0 text-[var(--color-secondary-75)] transition-transform duration-150"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="max-w-[68ch] pb-6 pr-8 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
                    Yes, you can request this journey. Send the full Bath address, your flight
                    details and the number of bags.
                  </p>
                </details>

                <details className="group py-2">
                  <summary
                    className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
                  >
                    <span>Do you collect from Weston-super-Mare or Portishead?</span>
                    <ChevronDown
                      className="faq-chevron h-5 w-5 shrink-0 text-[var(--color-secondary-75)] transition-transform duration-150"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="max-w-[68ch] pb-6 pr-8 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
                    Send the exact postcode and travel date, and we will confirm whether we can
                    cover it.
                  </p>
                </details>

                <details className="group py-2">
                  <summary
                    className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
                  >
                    <span>Can a family of six travel in one vehicle?</span>
                    <ChevronDown
                      className="faq-chevron h-5 w-5 shrink-0 text-[var(--color-secondary-75)] transition-transform duration-150"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="max-w-[68ch] pb-6 pr-8 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
                    It may be possible, but luggage and child seats decide which vehicle fits. List
                    every item and we will advise in your quote.
                  </p>
                </details>

                <details className="group py-2">
                  <summary
                    className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
                  >
                    <span>Should I book a transfer from Bristol Airport on this page?</span>
                    <ChevronDown
                      className="faq-chevron h-5 w-5 shrink-0 text-[var(--color-secondary-75)] transition-transform duration-150"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="max-w-[68ch] pb-6 pr-8 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
                    You can use the form here. Check our{' '}
                    <Link to="/bristol-airport-transfers/" className={LINK_CLASS}>
                      Bristol Airport guide
                    </Link>{' '}
                    first for pick-up arrangements and terminal information.
                  </p>
                </details>
              </div>

              <div className="mt-6">
                <Link
                  to="/destinations"
                  className={`inline-flex min-h-[44px] items-center text-sm ${LINK_CLASS}`}
                >
                  See the other cities we cover
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
