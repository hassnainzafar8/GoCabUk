import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FleetGrid } from '../components/FleetGrid';
import { SeoHead } from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';
import type { AirportPageData, VehicleCategoryId } from '../types/booking';

const PAGE_TITLE = 'Edinburgh Airport Transfers (EDI): City and Beyond | GO CAB UK';
const PAGE_DESCRIPTION =
  'Edinburgh Airport transfers to the city centre, Glasgow, Fife and St Andrews, with a written fixed-fare quote and nothing to pay to enquire.';
const CANONICAL_PATH = '/edinburgh-airport-transfers/';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const HERO_IMAGE_PATH = SITE_CONFIG.heroImage;
const HERO_IMAGE_URL = `${SITE_CONFIG.domain}${HERO_IMAGE_PATH}`;
const HERO_IMAGE_ALT =
  'Private hire saloon car for pre-booked Edinburgh Airport (EDI) airport transfers';
const FORM_ID = 'airport-form-edinburgh-airport';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';
const LINK_CLASS = `font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 transition-colors hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`;

const ON_PAGE_LINKS = [
  { label: 'Quote', href: '#quote' },
  { label: 'Meeting point', href: '#meeting-point' },
  { label: 'Drop-off', href: '#drop-off' },
  { label: 'Tram or car', href: '#tram-or-car' },
  { label: 'City', href: '#city' },
  { label: 'Scotland', href: '#scotland' },
  { label: 'Vehicles', href: '#vehicles' },
  { label: 'FAQs', href: '#faqs' },
] as const;

const EDINBURGH_FAQS = [
  {
    question: 'Does Edinburgh Airport have more than one terminal?',
    answer:
      'No, because it has a single main terminal. As a result, your flight number and arrival time are the key details.',
  },
  {
    question: 'What happens if my flight is delayed?',
    answer:
      'Give us the flight number so that we can track it. If your plans change in another way, contact us as soon as you can.',
  },
  {
    question: 'Can you arrange a return journey?',
    answer: 'Yes. Choose "Return" in the form and include both dates, times and flight numbers.',
  },
  {
    question: 'Can I travel from the airport straight to St Andrews?',
    answer:
      'Yes, you can request that journey. Add the full address and any golf bags to your enquiry.',
  },
  {
    question: 'How much will my transfer cost?',
    answer:
      'The fare depends on the route, date and vehicle, so we provide it in a written quote rather than as an instant online price.',
  },
] as const;

export default function EdinburghAirportPage({ airport }: { airport: AirportPageData }) {
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleCategoryId>('recommend');
  const otherAirports = AIRPORTS.filter((a) => a.slug !== airport.slug);

  const jumpToForm = (vehicle?: VehicleCategoryId) => {
    if (vehicle) setSelectedVehicle(vehicle);
    const quoteEl = document.getElementById('quote');
    if (quoteEl) {
      quoteEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const targetInput = document.getElementById(
        vehicle ? `${FORM_ID}-vehicle` : `${FORM_ID}-destination`
      );
      if (targetInput) {
        window.setTimeout(() => targetInput.focus({ preventScroll: true }), 250);
      }
    }
  };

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
            name: 'Airport Transfers',
            item: `${SITE_CONFIG.domain}/airport-transfers`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'Edinburgh Airport Transfers',
            item: CANONICAL_URL,
          },
        ],
      },
      {
        '@type': 'Service',
        serviceType: 'Airport transfer',
        provider: {
          '@type': 'Organization',
          '@id': `${SITE_CONFIG.domain}/#organization`,
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`,
        },
        areaServed: {
          '@type': 'City',
          name: 'Edinburgh',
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

      {/* Hero + Quote Form */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Airport Transfers', to: '/airport-transfers' },
              { label: 'Edinburgh Airport Transfers' },
            ]}
          />

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-6">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
                Edinburgh Airport Transfers
              </h1>
              <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-92)]">
                GO CAB UK arranges Edinburgh Airport transfers to the city, the rest of Scotland and
                addresses further afield, using our own vehicles and drivers. Send us your journey
                details and a person will reply with a written fixed-fare quote. There is nothing to
                pay when you enquire.
              </p>

              <div className="mt-6">
                <a
                  href="#quote"
                  onClick={(e) => {
                    e.preventDefault();
                    jumpToForm();
                  }}
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                >
                  Get my quote
                </a>
              </div>
            </div>

            <div
              id="quote"
              className="scroll-mt-20 lg:col-span-12"
            >
              <BookingForm
                id={FORM_ID}
                heading="Get a quote for your EDI journey"
                intro="Tell us where you are going, when you are travelling and how much you are bringing. For arrivals, add your flight number. After that, your journey is confirmed only after you have accepted the written quote."
                ctaLabel="Get My Quote"
                initialPickup="Edinburgh Airport (EDI)"
                initialVehicle={selectedVehicle}
                compact
              />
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

      {/* Band 1: Meeting point, Drop-off & Tram/Bus comparison (consistent 4/8 left rail) */}
      <div className="bg-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <section
            id="meeting-point"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              Where to meet your driver at Edinburgh Airport
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                Pre-booked private hire cars do not use the taxi rank outside the terminal, which
                is run by the airport&apos;s own taxi company. Instead, we usually meet passengers
                in the Pick Up Zone on the ground floor of the multi-storey car park, facing the
                terminal. We also send the exact instructions once your booking is confirmed.
              </p>
              <p>
                So, collect your bags first and check our message before you head outside. If you
                would like meet and greet, ask when you enquire and we will confirm the arrangement
                in writing. For airport pick-ups we also offer flight tracking and 50 minutes of
                free waiting time.
              </p>
            </div>
          </section>

          <section
            id="drop-off"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              Dropping off for your flight
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                Drivers can use the charged zone beside the terminal or the free area in the Long
                Stay car park. The free option allows up to 30 minutes, although the walk to the
                terminal takes around ten minutes. With heavy cases or limited mobility, tell us in
                advance so that we can discuss the closer zone. Finally, please check your quote to
                see whether airport charges are included.
              </p>
              <p className="text-sm">
                <a
                  href="https://www.edinburghairport.com/transport-links/taxis"
                  className={LINK_CLASS}
                >
                  official taxi and drop-off information
                </a>
                <span aria-hidden="true" className="mx-2 text-[var(--color-dominant-75)]">
                  |
                </span>
                <a
                  href="https://www.edinburghairport.com/edinburgh-airport-parking/free-drop-off-pick-up"
                  className={LINK_CLASS}
                >
                  free pick-up and drop-off area
                </a>
              </p>
            </div>
          </section>

          <section
            id="tram-or-car"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              Tram, bus or private transfer?
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                For one person with a small bag, public transport is often the sensible choice. The
                tram links the airport with the city centre, and the Airlink 100 bus runs to
                Waverley Bridge day and night. However, both leave you with the last part of the
                journey to manage yourself.
              </p>
              <p>
                A private car suits families with car seats and pushchairs, groups with golf bags,
                and anyone arriving late at an address away from the tram line. It also saves a
                change if you are heading beyond Edinburgh.
              </p>
              <p className="text-sm">
                <a href="https://edinburghtrams.com/" className={LINK_CLASS}>
                  Edinburgh Trams
                </a>
                <span aria-hidden="true" className="mx-2 text-[var(--color-dominant-75)]">
                  |
                </span>
                <a href="https://lothianbuses.com/airport" className={LINK_CLASS}>
                  Lothian airport buses
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Band 2: Into the city & Scotland (consistent 4/8 left rail) */}
      <div className="border-y border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <section
            id="city"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              Edinburgh Airport transfers into the city
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                The airport is at Ingliston, about eight miles west of the centre, and most journeys
                into town use the A8. From there, we can take you to Haymarket, Waverley, the New
                Town, the Old Town, Leith and addresses across the suburbs.
              </p>
              <p>
                Old Town streets can be narrow or restricted, therefore a hotel name and full
                postcode help us choose a practical stopping place. Allow extra time during the
                August festivals, over Hogmanay and on Murrayfield match days, because road closures
                and crowds can change the route. For more about collections from the city, see our{' '}
                <Link to="/destinations/edinburgh" className={LINK_CLASS}>
                  Edinburgh destination page
                </Link>
                .
              </p>
            </div>
          </section>

          <section
            id="scotland"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              Glasgow, Fife, St Andrews and beyond
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                Glasgow is reached along the M8, while Stirling is usually a run along the M9.
                Journeys to Dunfermline, Kirkcaldy and St Andrews generally cross the Queensferry
                Crossing into Fife. Further afield, we can also quote for Livingston, Perth, Dundee
                and the Scottish Borders.
              </p>
              <p>
                Golfers travelling to St Andrews should list every set of clubs, as these take up
                far more room than ordinary cases. If you are flying from the west instead, compare
                our guide to{' '}
                <Link to="/glasgow-airport-transfers/" className={LINK_CLASS}>
                  Glasgow Airport transfers
                </Link>
                . Longer trips are explained under{' '}
                <Link to="/services/long-distance-transfers" className={LINK_CLASS}>
                  long-distance transfers
                </Link>
                .
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Band 3: Vehicles (keep existing FleetGrid cards, images & capacities unchanged) */}
      <div className="bg-[var(--color-dominant)]">
        <section
          id="vehicles"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12"
        >
          <div className="max-w-[70ch]">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Choosing a vehicle for Edinburgh Airport transfers
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
              Count passengers and luggage together, since a full car does not always have room for
              every large case. Choose &ldquo;Recommend for my group&rdquo; in the form if you are
              unsure.
            </p>
          </div>

          <div className="mt-6">
            <FleetGrid
              onSelectVehicle={(vehicleId) => jumpToForm(vehicleId as VehicleCategoryId)}
            />
          </div>

          <p className="mt-6 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            Child seats are available, so give us each child&apos;s age. For parents, our{' '}
            <Link to="/services/family-airport-transfers" className={LINK_CLASS}>
              family transfer guide
            </Link>{' '}
            covers travelling with children, and{' '}
            <Link to="/corporate-travel" className={LINK_CLASS}>
              corporate travel
            </Link>{' '}
            explains receipts and booking references for business journeys. You can{' '}
            <Link to="/our-fleet" className={LINK_CLASS}>
              view the fleet
            </Link>{' '}
            before choosing. In addition, cover is available 24 hours a day, seven days a week.
          </p>
        </section>
      </div>

      {/* Band 4: FAQs (consistent 4/8 left rail) */}
      <div className="border-t border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <section
          id="faqs"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12"
        >
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Edinburgh Airport transfers: common questions
              </h2>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[var(--color-secondary-10)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] px-6 sm:px-8">
                {EDINBURGH_FAQS.map((item) => (
                  <details key={item.question} className="group py-2">
                    <summary
                      className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className="faq-chevron h-5 w-5 shrink-0 text-[var(--color-secondary-75)] transition-transform duration-150"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="max-w-[70ch] pb-6 pr-8 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>

              <div className="mt-6">
                <Link
                  to="/airport-transfers"
                  className={`inline-flex min-h-[44px] items-center text-sm ${LINK_CLASS}`}
                >
                  Browse all airport transfer guides
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Band 5: Other UK Airport Transfer Guides (kept from live page) */}
      <div className="border-t border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)]">
            Other UK Airport Transfer Guides
          </h2>
          <p className="mt-2 max-w-[70ch] text-sm text-[var(--color-secondary-75)]">
            Our own fleet. Our own drivers. Direct airport transfers across the UK, with{' '}
            <Link
              to="/heathrow-airport-transfers/"
              className={`font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              Heathrow Airport transfers
            </Link>{' '}
            as our primary focus.
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {otherAirports.map((a) => (
              <li key={a.slug}>
                <Link
                  to={a.routePath}
                  className={`inline-flex min-h-[44px] items-center text-[var(--color-secondary-75)] underline-offset-4 hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] hover:underline ${FOCUS_RING}`}
                >
                  {a.name} Transfers ({a.iata})
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
