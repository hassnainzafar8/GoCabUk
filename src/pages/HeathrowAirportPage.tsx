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

const PAGE_TITLE = 'Heathrow Airport Transfers for T2, T3, T4 & T5 | GO CAB UK';
const PAGE_DESCRIPTION =
  'Heathrow airport transfers from Terminals 2, 3, 4 and 5 to London and across the UK, with a written fixed-fare quote and nothing to pay to enquire.';
const CANONICAL_PATH = '/heathrow-airport-transfers/';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const HERO_IMAGE_PATH = SITE_CONFIG.heroImage;
const HERO_IMAGE_ALT =
  'Modern silver private hire saloon car ready for pre-booked Heathrow Airport transfers in the UK';
const OG_IMAGE_ALT =
  'Dark blue private hire saloon ready for pre-booked Heathrow Airport transfers across Terminals 2, 3, 4 and 5';
const FORM_ID = 'heathrow-booking-form';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';
const LINK_CLASS = `font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 transition-colors hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`;

const ON_PAGE_LINKS = [
  { label: 'Quote', href: '#quote' },
  { label: 'Arrivals', href: '#arrivals' },
  { label: 'Terminals', href: '#terminals' },
  { label: 'Departures', href: '#departures' },
  { label: 'Destinations', href: '#destinations' },
  { label: 'Vehicles', href: '#vehicles' },
  { label: 'FAQs', href: '#faqs' },
] as const;

const HEATHROW_TERMINALS = [
  {
    name: 'Terminals 2 and 3',
    body: 'These two share the central area, although they are separate buildings. A wrong terminal number can mean a long walk with heavy cases, so give us the exact one.',
  },
  {
    name: 'Terminal 4',
    body: 'The multi-storey car park closed in June 2026 during redevelopment work. As a result, older directions may send you the wrong way.',
  },
  {
    name: 'Terminal 5',
    body: 'Terminal 5 sits apart from the others, at the western end of the airport. Consequently, allow extra time if someone in your group lands elsewhere.',
  },
] as const;

const HEATHROW_FAQS = [
  {
    question: 'What happens if my flight is late?',
    answer:
      'We track the flight number you give us. If your plans change for another reason, please contact us as soon as possible.',
  },
  {
    question: 'Can I book a return journey?',
    answer: 'Yes. Choose "Return" on the form and add both dates, times and flight numbers.',
  },
  {
    question: 'Will I see a price straight away?',
    answer:
      'No, because every fare is quoted individually. You receive it in writing and decide whether to accept.',
  },
  {
    question: 'Which terminal should I give for a return trip?',
    answer: 'Give both, since your inbound and outbound flights may use different terminals.',
  },
  {
    question: 'Can several people be collected from different terminals?',
    answer: 'Tell us both terminals and arrival times. We will then say what can be arranged.',
  },
] as const;

export default function HeathrowAirportPage({ airport }: { airport: AirportPageData }) {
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
            name: 'Heathrow Airport Transfers',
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
        areaServed: 'Heathrow Airport',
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
        ogImageAlt={OG_IMAGE_ALT}
        jsonLd={jsonLd}
      />

      {/* Hero + Quote Form */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Airport Transfers', to: '/airport-transfers' },
              { label: 'Heathrow Airport Transfers' },
            ]}
          />

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-6">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
                Heathrow Airport Transfers
              </h1>
              <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-92)]">
                GO CAB UK provides Heathrow airport transfers with our own vehicles and drivers, so
                your booking is not passed to a broker. We cover Terminals 2, 3, 4 and 5, with
                journeys to London and much further afield. First, send us your details. Then we
                reply with a written fixed-fare quote, and there is nothing to pay when you enquire.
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
                heading="Get a quote for Heathrow airport transfers"
                intro="Tell us your terminal, the other address, the date and time, and how many people and bags are travelling. For arrivals, please add your flight number too. Your journey is only confirmed after you accept the written quote. In addition, cover is available 24 hours a day, seven days a week."
                ctaLabel="Get My Quote"
                initialPickup="Heathrow Airport (LHR)"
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

      {/* Arrivals, Terminals & Departures */}
      <div className="bg-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <section
            id="arrivals"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              Arriving at Heathrow: how your pick-up works
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                Cars cannot collect passengers from the terminal forecourts. At Terminals 2, 3 and
                5, pick-ups use the Terminal Parking or Park &amp; Ride car parks. Terminal 4 is
                different, however, because collections use its Priority Pick-Up area or the Park
                &amp; Ride. Therefore, read your booking instructions before you leave the arrivals
                hall.
              </p>
              <p>
                If you would rather be met inside, ask for meet and greet and we will confirm the
                meeting place in writing. We also track your flight, and airport pick-ups include 60
                minutes of free waiting time. Even so, do contact us if baggage or border queues are
                holding you up.
              </p>
              <p className="text-sm">
                <a
                  href="https://www.heathrow.com/transport-and-directions/heathrow-parking/passenger-pick-up"
                  className={LINK_CLASS}
                >
                  Heathrow passenger pick-up information
                </a>
              </p>
            </div>
          </section>

          <section
            id="terminals"
            className="scroll-mt-20 border-t border-[var(--color-secondary-16)] pt-12"
          >
            <div className="max-w-[70ch]">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Terminal by terminal
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                Your airline decides which terminal you use, and this can change. So, check your
                ticket or flight status shortly before you travel.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {HEATHROW_TERMINALS.map((terminal) => (
                <article
                  key={terminal.name}
                  className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6"
                >
                  <h3 className="text-lg font-semibold text-[var(--color-secondary)]">{terminal.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                    {terminal.body}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section
            id="departures"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              Dropping off for your departure
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                For departures, we take you to the drop-off area for your terminal. Heathrow charges
                vehicles each time they enter these areas, and stays there are short. Meanwhile,
                free drop-off is available at the Park &amp; Ride car parks, followed by a shuttle
                bus. Your written quote explains how drop-off charges, car park fees and any
                Congestion Charge are handled.
              </p>
              <p>
                Choose your collection time with some margin. For example, the M25 and M4 can slow
                down quickly at busy times. Your airline&apos;s check-in deadline should guide the
                plan.
              </p>
              <p className="text-sm">
                <a
                  href="https://www.heathrow.com/transport-and-directions/terminal-drop-off-charge"
                  className={LINK_CLASS}
                >
                  Heathrow terminal drop-off charge
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Destinations */}
      <div className="border-y border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
          <section
            id="destinations"
            className="scroll-mt-20 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              Heathrow airport transfers to London and beyond
            </h2>
            <div className="max-w-[70ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                Many passengers travel to central London, where a door-to-door car avoids changing
                trains with luggage. However, the Elizabeth line or Piccadilly line may suit you
                better if you are travelling light and staying near a station. See our{' '}
                <Link to="/routes/heathrow-to-central-london" className={LINK_CLASS}>
                  Heathrow to central London guide
                </Link>{' '}
                for that journey.
              </p>
              <p>
                We also collect from and travel to nearby places such as Hounslow, Hayes, Slough and
                Windsor. For a connecting flight, read about{' '}
                <Link to="/routes/heathrow-to-gatwick" className={LINK_CLASS}>
                  Heathrow to Gatwick
                </Link>
                , or the{' '}
                <Link to="/routes/gatwick-to-heathrow" className={LINK_CLASS}>
                  return from Gatwick to Heathrow
                </Link>
                . Longer journeys include{' '}
                <Link to="/routes/heathrow-to-manchester" className={LINK_CLASS}>
                  Heathrow to Manchester
                </Link>
                , Oxford, Cambridge, Bristol, Birmingham and Cardiff. For other destinations, see
                our{' '}
                <Link to="/services/long-distance-transfers" className={LINK_CLASS}>
                  long-distance transfers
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
              Choosing a car for your group
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
              Count bags as carefully as people, because a full car may not take every large case.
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
            Child seats are available, so tell us each child&apos;s age. Our{' '}
            <Link to="/services/family-airport-transfers" className={LINK_CLASS}>
              family airport transfer guide
            </Link>{' '}
            covers prams and seats. Business travellers can read about{' '}
            <Link to="/corporate-travel" className={LINK_CLASS}>
              corporate travel
            </Link>
            , and you can{' '}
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
                Heathrow airport transfers: common questions
              </h2>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[var(--color-secondary-10)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] px-6 sm:px-8">
                {HEATHROW_FAQS.map((item) => (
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
