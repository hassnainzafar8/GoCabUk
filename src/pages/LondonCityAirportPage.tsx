import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FleetGrid } from '../components/FleetGrid';
import { SeoHead } from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { FLEET_CATEGORIES } from '../data/fleet';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';
import type { AirportPageData, VehicleCategoryId } from '../types/booking';

const PAGE_TITLE = 'London City Airport Transfers (LCY) | GO CAB UK';
const PAGE_DESCRIPTION =
  'London City Airport transfers to Canary Wharf, the City and beyond, with a written fixed-fare quote and nothing to pay when you enquire.';
const CANONICAL_PATH = '/london-city-airport-transfers/';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const HERO_IMAGE_PATH = SITE_CONFIG.heroImage;
const HERO_IMAGE_ALT =
  'Private hire saloon car for pre-booked London City Airport (LCY) airport transfers';
const FORM_ID = 'airport-form-london-city-airport';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';
const LINK_CLASS = `font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 transition-colors hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`;

const ON_PAGE_LINKS = [
  { label: 'Quote', href: '#quote' },
  { label: 'Meeting point', href: '#meeting-point' },
  { label: 'Drop-off', href: '#drop-off' },
  { label: 'DLR or car', href: '#dlr-or-car' },
  { label: 'Business', href: '#business' },
  { label: 'Vehicles', href: '#vehicles' },
  { label: 'FAQs', href: '#faqs' },
] as const;

const LONDON_CITY_FAQS = [
  {
    question: 'Are there flights at any time of day?',
    answer:
      'No. The airport has restricted operating hours and no flights on Saturday afternoons, so check your flight time before booking a car.',
  },
  {
    question: 'What if my flight is delayed?',
    answer:
      'We track the flight number you give us. If your plans change for another reason, please contact us as soon as you can.',
  },
  {
    question: 'Can I book a return journey?',
    answer: 'Yes. Choose "Return" on the form and add both dates, times and flight numbers.',
  },
  {
    question: 'Will I see a price instantly?',
    answer:
      'No, because each fare is quoted individually. Therefore, you receive it in writing and decide whether to accept.',
  },
  {
    question: 'Can you take me straight from the airport to another city?',
    answer:
      'Yes, you can request that journey. Add the full destination address so that we can quote accurately.',
  },
] as const;

export default function LondonCityAirportPage({ airport }: { airport: AirportPageData }) {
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
            name: 'London City Airport Transfers',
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
        areaServed: 'London City Airport',
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        canonicalPath={CANONICAL_PATH}
        ogImage={SITE_CONFIG.defaultOgImage}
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
              { label: 'London City Airport Transfers' },
            ]}
          />

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-6">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
                London City Airport Transfers
              </h1>
              <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-92)]">
                GO CAB UK arranges London City Airport transfers with our own vehicles and drivers,
                not through a broker. We can take you to Canary Wharf, the City, the West End or
                much further afield. First, tell us about your journey. Then we send a written
                fixed-fare quote, and there is nothing to pay when you enquire.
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
                heading="Get a quote for London City Airport transfers"
                intro="Send us both addresses, the date and time, and the number of people and bags. For arrivals, please add your flight number too. Your journey is confirmed only after you accept the written quote. In addition, cover is available 24 hours a day, seven days a week."
                ctaLabel="Get My Quote"
                initialPickup="London City Airport (LCY)"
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

      {/* Meeting point, Drop-off & DLR comparison */}
      <div className="bg-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <section
            id="meeting-point"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              Where to meet your driver at London City Airport
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                The airport has a single terminal, so there is no second building to confuse things.
                However, cars are not allowed to wait on the forecourt. Instead, the official Pick
                Up area is in the car park beside the terminal. The airport charges for using it,
                and your written quote includes that pick-up charge. So, check your booking
                instructions before you walk outside.
              </p>
              <p>
                If you would like meet and greet, ask when you enquire and we will confirm where to
                find your driver. We also track your flight, and airport pick-ups include 50 minutes
                of free waiting time. Even so, do tell us if something is holding you up.
              </p>
              <p className="text-sm">
                <a
                  href="https://www.londoncityairport.com/getting-to-and-from"
                  className={LINK_CLASS}
                >
                  London City Airport travel information
                </a>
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
                Departing passengers can be set down on the forecourt in front of the terminal. The
                airport charges for this, and your written quote includes that drop-off charge.
                Stays are strictly limited, however, so have bags and documents ready before you
                arrive.
              </p>
              <p>
                Small airports are quick, but London traffic often is not. For example, roads around
                Canary Wharf and the Royal Docks can slow at peak times. Plan your collection around
                your airline&apos;s check-in deadline rather than the distance on a map.
              </p>
              <p className="text-sm">
                <a
                  href="https://www.londoncityairport.com/parking/drop-off"
                  className={LINK_CLASS}
                >
                  London City Airport drop-off charges
                </a>
              </p>
            </div>
          </section>

          <section
            id="dlr-or-car"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              DLR or a private car?
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                The DLR has a station at the airport, and it is often the sensible choice for one
                person with a light bag. Meanwhile, the Elizabeth line does not stop there, so using
                it means changing on the way.
              </p>
              <p>
                A car suits you better if you are carrying samples or several cases, travelling with
                young children, or heading somewhere far from a station. It also means a group can
                stay together from door to door.
              </p>
              <p className="text-sm">
                <a href="https://tfl.gov.uk/dlr/stop/940GZZDLLCA" className={LINK_CLASS}>
                  TfL information for the DLR station
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Business & Beyond */}
      <div className="border-y border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <section
            id="business"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              London City Airport transfers for business and beyond
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                Many passengers are travelling to meetings in Canary Wharf or the City. If so, give
                us the building name, street and postcode, because large towers can have more than
                one entrance. Our{' '}
                <Link to="/corporate-travel" className={LINK_CLASS}>
                  corporate travel page
                </Link>{' '}
                explains receipts and booking references.
              </p>
              <p>
                We also cover central and west London, as described on our{' '}
                <Link to="/destinations/london" className={LINK_CLASS}>
                  London destination page
                </Link>
                . Further out, you can ask about{' '}
                <Link to="/destinations/cambridge" className={LINK_CLASS}>
                  Cambridge
                </Link>{' '}
                or{' '}
                <Link to="/destinations/oxford" className={LINK_CLASS}>
                  Oxford
                </Link>
                , and our{' '}
                <Link to="/services/long-distance-transfers" className={LINK_CLASS}>
                  long-distance transfers
                </Link>{' '}
                page covers other journeys. Connecting through another airport? See{' '}
                <Link to="/heathrow-airport-transfers/" className={LINK_CLASS}>
                  Heathrow airport transfers
                </Link>
                .
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Vehicles + Capacity Table */}
      <div className="bg-[var(--color-dominant)]">
        <section
          id="vehicles"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12"
        >
          <div className="max-w-[70ch]">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Choosing a car for your journey
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
              Count bags as carefully as passengers, since a full car may not take every large case.
              If you are unsure, choose &ldquo;Recommend for my group&rdquo; on the form.
            </p>
          </div>

          <div className="mt-6">
            <FleetGrid
              onSelectVehicle={(vehicleId) => jumpToForm(vehicleId as VehicleCategoryId)}
            />
          </div>

          <div className="mt-8 overflow-x-auto rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
            <table className="w-full text-left text-sm md:border-collapse">
              <thead className="sr-only md:not-sr-only md:table-header-group md:bg-[var(--color-secondary-04)] md:text-[var(--color-secondary)] md:border-b md:border-[var(--color-secondary-16)]">
                <tr>
                  <th scope="col" className="px-4 py-4 font-semibold">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-4 font-semibold">
                    Passenger &amp; Luggage Capacity
                  </th>
                  <th scope="col" className="px-4 py-4 font-semibold">
                    Ideal For
                  </th>
                </tr>
              </thead>
              <tbody className="block divide-y divide-[var(--color-secondary-16)] md:table-row-group">
                {FLEET_CATEGORIES.map((v) => (
                  <tr key={v.id} className="block space-y-2 p-4 md:table-row md:space-y-0 md:p-0">
                    <td className="block font-semibold text-[var(--color-secondary)] md:table-cell md:px-4 md:py-4 md:whitespace-nowrap">
                      {v.name}
                    </td>
                    <td className="block text-[var(--color-secondary-92)] tabular-nums md:table-cell md:px-4 md:py-4">
                      <span className="font-medium text-[var(--color-secondary)] md:hidden" aria-hidden="true">
                        Capacity:{' '}
                      </span>
                      {v.capacityNote ??
                        `Up to ${v.maxPassengers} passengers, ${v.maxSuitcases} suitcases and ${v.maxHandLuggage} hand bags.`}
                    </td>
                    <td className="block text-[var(--color-secondary-75)] md:table-cell md:px-4 md:py-4">
                      <span className="font-medium text-[var(--color-secondary)] md:hidden" aria-hidden="true">
                        Ideal for:{' '}
                      </span>
                      {v.idealFor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-6 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            Child seats are available, so give us each child&apos;s age. Our{' '}
            <Link to="/services/family-airport-transfers" className={LINK_CLASS}>
              family airport transfer guide
            </Link>{' '}
            has more advice, and you can{' '}
            <Link to="/our-fleet" className={LINK_CLASS}>
              see the fleet
            </Link>{' '}
            before booking.
          </p>
        </section>
      </div>

      {/* FAQs */}
      <div className="border-t border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <section
          id="faqs"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12"
        >
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                London City Airport transfers: common questions
              </h2>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[var(--color-secondary-10)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] px-6 sm:px-8">
                {LONDON_CITY_FAQS.map((item) => (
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

      {/* Other UK Airport Transfer Guides */}
      <div className="border-t border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)]">
            Other UK Airport Transfer Guides
          </h2>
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
