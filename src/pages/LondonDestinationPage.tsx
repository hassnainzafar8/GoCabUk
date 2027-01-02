import { ChevronDown, ExternalLink } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';

const PAGE_TITLE = 'Minicab in London | Fixed-Fare Pre-Booking | GO CAB UK';
const PAGE_DESCRIPTION =
  'Book a minicab in London with a written fixed fare before you travel. Airport, station and long-distance journeys in our own fleet. Request a quote.';
const CANONICAL_PATH = '/destinations/london';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const FORM_ID = 'quote-form';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';
const LINK_CLASS = `font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 transition-colors hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`;

const BOOKING_STEPS = [
  'Send your journey details.',
  'Receive your written quote.',
  'Accept it if you are happy.',
  'Get your pickup instructions and travel.',
] as const;

const LONDON_AIRPORTS = [
  {
    airport: 'Heathrow (LHR)',
    useful: 'Terminal 2, 3, 4 or 5 and flight number',
    to: '/heathrow-airport-transfers/',
    label: 'Heathrow Airport guide',
  },
  {
    airport: 'Gatwick (LGW)',
    useful: 'North or South Terminal and flight number',
    to: '/gatwick-airport-transfers/',
    label: 'Gatwick Airport guide',
  },
  {
    airport: 'Luton (LTN)',
    useful: 'Flight number and luggage',
    to: '/luton-airport-transfers/',
    label: 'Luton Airport guide',
  },
  {
    airport: 'Stansted (STN)',
    useful: 'Flight number and luggage',
    to: '/stansted-airport-transfers/',
    label: 'Stansted Airport guide',
  },
  {
    airport: 'London City (LCY)',
    useful: 'Flight time and pickup postcode',
    to: '/london-city-airport-transfers/',
    label: 'London City Airport guide',
  },
] as const;

const LONDON_AREAS = [
  'Westminster and Victoria (SW1)',
  'Soho and Mayfair (W1)',
  'The City (EC1 to EC4)',
  'Canary Wharf and Docklands (E14)',
] as const;

const VEHICLE_ROWS = [
  {
    vehicle: 'Saloon or Executive',
    capacity: 'Up to 3 passengers with 3 suitcases, or 4 with hand luggage',
  },
  {
    vehicle: 'Estate',
    capacity: 'Up to 4 passengers with 4 suitcases (23kg max)',
  },
  {
    vehicle: 'MPV 6',
    capacity: 'Up to 5 passengers with 5 suitcases, or 6 with hand luggage',
  },
  {
    vehicle: 'MPV 7 Seater',
    capacity: 'Up to 7 passengers, 5 suitcases and 4 hand bags',
  },
  {
    vehicle: '8 Seater Minibus',
    capacity: '8 passengers with up to 8 suitcases (23kg max)',
  },
] as const;

const WHY_PREBOOK_POINTS = [
  'Written fixed fare before you confirm',
  'Our own fleet and drivers, so you deal with one company',
  '24/7 cover',
  'Flight tracking for airport pickups',
  'No payment taken when you enquire',
] as const;

const LONDON_FAQS = [
  {
    question: 'Can I book a minicab in London for an early morning flight?',
    answer:
      'Yes, we offer 24/7 cover. Nevertheless, please send your enquiry as early as you can, so that we can confirm availability and your written fare.',
  },
  {
    question: 'What happens if my flight is delayed?',
    answer:
      'We track your flight number and plan your pickup around the arrival. Airport pickups include 60 minutes of free waiting time. If your flight is cancelled or diverted, please contact us straight away.',
  },
  {
    question: 'Do I pay when I send the form?',
    answer: 'No. An enquiry takes no payment and does not commit you to a booking.',
  },
  {
    question: 'Can I get a minicab for a family with lots of luggage?',
    answer:
      'Yes. Choose an Estate, MPV or 8 Seater Minibus, and list your suitcases, prams and bulky items.',
  },
  {
    question: 'Do you travel from London to other cities?',
    answer:
      'Yes. We take enquiries for journeys across England, Wales and Scotland. Send both postcodes and your travel date for a quote.',
  },
  {
    question: 'Can I change or cancel my booking?',
    answer:
      'You can change or withdraw an enquiry before confirmation. For confirmed bookings, the terms in your confirmation and our Cancellation Policy apply.',
  },
] as const;

export default function LondonDestinationPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${CANONICAL_URL}#webpage`,
        url: CANONICAL_URL,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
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
          { '@type': 'ListItem', position: 3, name: 'London', item: CANONICAL_URL },
        ],
      },
      {
        '@type': 'Service',
        serviceType: 'Private hire and airport transfers',
        areaServed: 'London',
        provider: {
          '@type': 'Organization',
          '@id': `${SITE_CONFIG.domain}/#organization`,
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`,
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: LONDON_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        canonicalPath={CANONICAL_PATH}
        jsonLd={jsonLd}
      />

      {/* Hero */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Destinations', to: '/destinations' },
              { label: 'London' },
            ]}
          />

          <div className="mt-2">
            <h1 className="font-extrabold text-[var(--color-secondary)]">
              Pre-Booked Minicab in London
            </h1>
            <p className="mt-6 max-w-[65ch] text-[var(--color-secondary-92)]">
              Need a minicab in London? GO CAB UK arranges pre-booked journeys across the capital
              using our own fleet and drivers. You send us your pickup, destination and luggage
              details, and we reply with a written fixed fare. As a result, you know the price
              before you decide to book.
            </p>

            <div className="mt-6">
              <a
                href={`#${FORM_ID}`}
                className={`ui-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[var(--color-accent)] px-6 py-2 font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
              >
                Get My Quote
              </a>
            </div>
          </div>

          <div id={FORM_ID} className="mt-8 scroll-mt-24">
            <BookingForm
              id="dest-form-london"
              heading="Request a Journey Quote"
              ctaLabel="Get My Quote"
              initialPickup="London"
              heroMode
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-12">
        {/* How to book */}
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-[var(--color-secondary)] lg:col-span-4">
            How do I book a minicab in London?
          </h2>
          <div className="space-y-4 text-[var(--color-secondary-75)] lg:col-span-8">
            <p>
              To book a minicab in London, send your pickup address, destination, date, time,
              passenger numbers and luggage through the form. Our team checks availability and
              emails a written fixed fare. Nothing is charged when you enquire, and your journey is
              only confirmed once you accept the quote.
            </p>
            <ol className="list-decimal space-y-2 pl-6 text-[var(--color-secondary-92)]">
              {BOOKING_STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </section>

        {/* London airport transfers */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-[var(--color-secondary)] lg:col-span-4">
            London airport minicab transfers
          </h2>
          <div className="space-y-6 text-[var(--color-secondary-75)] lg:col-span-8">
            <p>
              Most importantly, we help you reach your flight and get home again. We cover Heathrow,
              Gatwick, Luton, Stansted and London City, with Heathrow as our main focus.
            </p>

            <div className="overflow-x-auto rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] text-[var(--color-secondary)]">
                    <th scope="col" className="font-semibold">
                      Airport
                    </th>
                    <th scope="col" className="font-semibold">
                      Useful to tell us
                    </th>
                    <th scope="col" className="font-semibold">
                      Guide link
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-secondary-16)]">
                  {LONDON_AIRPORTS.map((row) => (
                    <tr key={row.to}>
                      <td className="font-semibold text-[var(--color-secondary)]">{row.airport}</td>
                      <td className="text-[var(--color-secondary-75)]">{row.useful}</td>
                      <td>
                        <Link to={row.to} className={LINK_CLASS}>
                          {row.label}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p>
              For airport pickups, we track your flight and include 60 minutes of free waiting time.
              Meet and greet is available on request, so ask for it when you send your enquiry.
            </p>

            <div className="space-y-2 border-t border-[var(--color-secondary-16)] pt-6">
              <h3 className="text-[var(--color-secondary)]">
                Minicab from Central London to Heathrow
              </h3>
              <p>
                The road distance is roughly 15 to 18 miles, although it varies by postcode.
                However, journey time depends heavily on traffic, so allow extra time for morning
                and evening peaks. Read more about{' '}
                <Link to="/routes/heathrow-to-central-london" className={LINK_CLASS}>
                  travel between Heathrow and Central London
                </Link>
                .
              </p>
            </div>

            <div className="space-y-2 border-t border-[var(--color-secondary-16)] pt-6">
              <h3 className="text-[var(--color-secondary)]">
                Transfers between Heathrow and Gatwick
              </h3>
              <p>
                The two airports are about 42 miles apart by road. Therefore, leave a generous gap
                between connecting flights. View our{' '}
                <Link to="/routes/heathrow-to-gatwick" className={LINK_CLASS}>
                  Heathrow to Gatwick
                </Link>{' '}
                and{' '}
                <Link to="/routes/gatwick-to-heathrow" className={LINK_CLASS}>
                  Gatwick to Heathrow
                </Link>{' '}
                guides.
              </p>
            </div>
          </div>
        </section>

        {/* Areas covered */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-[var(--color-secondary)] lg:col-span-4">
            Areas we cover for your minicab in London
          </h2>
          <div className="space-y-4 text-[var(--color-secondary-75)] lg:col-span-8">
            <p>
              Send us your postcode and we will confirm availability. For example, common pickup
              areas include:
            </p>
            <ul className="list-disc space-y-2 pl-6 text-[var(--color-secondary-92)]">
              {LONDON_AREAS.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
            <p>
              In these areas, stopping rules can be strict. Consequently, please tell us the exact
              hotel or office entrance, and your driver will stop as close as local road rules
              allow.
            </p>
          </div>
        </section>

        {/* Station, hotel and business journeys */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-[var(--color-secondary)] lg:col-span-4">
            Station, hotel and business journeys
          </h2>
          <div className="space-y-4 text-[var(--color-secondary-75)] lg:col-span-8">
            <p>
              We also take bookings to and from London rail stations, hotels and offices. For
              instance, you might need a connection from Paddington, King&apos;s Cross St Pancras,
              Victoria, Waterloo or Liverpool Street after a long train journey. Businesses can also
              arrange{' '}
              <Link to="/corporate-travel" className={LINK_CLASS}>
                business travel
              </Link>{' '}
              for staff and visitors.
            </p>
          </div>
        </section>

        {/* Long-distance */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-[var(--color-secondary)] lg:col-span-4">
            Long-distance minicab from London
          </h2>
          <div className="space-y-4 text-[var(--color-secondary-75)] lg:col-span-8">
            <p>
              Travelling beyond the capital? We take enquiries for city-to-city journeys across
              England, Wales and Scotland. In addition, a door-to-door journey means no station
              changes with heavy bags. Explore our{' '}
              <Link to="/services/long-distance-transfers" className={LINK_CLASS}>
                long-distance transfers
              </Link>{' '}
              page.
            </p>
          </div>
        </section>

        {/* Vehicles */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-[var(--color-secondary)] lg:col-span-4">
            Which vehicle should you choose for a minicab in London?
          </h2>
          <div className="space-y-6 text-[var(--color-secondary-75)] lg:col-span-8">
            <p>
              Count every suitcase as well as every passenger, because luggage often decides the
              vehicle.
            </p>

            <div className="overflow-x-auto rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
              <table className="w-full min-w-[460px] text-left">
                <thead>
                  <tr className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] text-[var(--color-secondary)]">
                    <th scope="col" className="font-semibold">
                      Vehicle
                    </th>
                    <th scope="col" className="font-semibold">
                      Capacity
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-secondary-16)]">
                  {VEHICLE_ROWS.map((row) => (
                    <tr key={row.vehicle}>
                      <td className="font-semibold text-[var(--color-secondary)]">{row.vehicle}</td>
                      <td className="text-[var(--color-secondary-75)]">{row.capacity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p>
              Child seats are available on request. Please tell us each child&apos;s age when you
              enquire. View{' '}
              <Link to="/our-fleet" className={LINK_CLASS}>
                our fleet
              </Link>{' '}
              and our{' '}
              <Link to="/services/family-airport-transfers" className={LINK_CLASS}>
                family airport transfers
              </Link>{' '}
              guide.
            </p>
          </div>
        </section>

        {/* What affects your fare */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-[var(--color-secondary)] lg:col-span-4">What affects your fare?</h2>
          <div className="space-y-4 text-[var(--color-secondary-75)] lg:col-span-8">
            <p>
              Your quote depends on the distance, vehicle size, date and time, and any extra stops.
              Moreover, some central journeys involve the Congestion Charge or airport drop-off
              fees. Your written quote explains how any applicable charge is handled.
            </p>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://tfl.gov.uk/modes/driving/congestion-charge"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 ${LINK_CLASS}`}
                >
                  <span>TfL Congestion Charge</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
                <span>
                  {' '}
                  — Official charging hours, Zone 1 map, and payment rules for Central London.
                </span>
              </li>
              <li>
                <a
                  href="https://tfl.gov.uk/modes/driving/ultra-low-emission-zone"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 ${LINK_CLASS}`}
                >
                  <span>TfL Ultra Low Emission Zone (ULEZ)</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
                <span> — Official Greater London emissions zone guidance.</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Why pre-book */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-[var(--color-secondary)] lg:col-span-4">
            Why pre-book with GO CAB UK?
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-[var(--color-secondary-92)] lg:col-span-8">
            {WHY_PREBOOK_POINTS.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* FAQs */}
      <div className="border-t border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <section
          id="faqs"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
        >
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-[var(--color-secondary)]">
                Minicab in London: common questions
              </h2>
            </div>
            <div className="divide-y divide-[var(--color-secondary-16)] border-t border-b border-[var(--color-secondary-16)] lg:col-span-8">
              {LONDON_FAQS.map((item, idx) => (
                <details
                  key={item.question}
                  className="group py-4"
                  open={idx === 0 ? true : undefined}
                >
                  <summary
                    className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-4 font-semibold text-[var(--color-secondary)] ${FOCUS_RING}`}
                  >
                    <h3 className="font-bold text-[var(--color-secondary)]">{item.question}</h3>
                    <ChevronDown
                      className="faq-chevron h-5 w-5 shrink-0 text-[var(--color-secondary)] transition-transform duration-200"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2 max-w-[65ch] text-[var(--color-secondary-75)]">
                    {item.question === 'Can I change or cancel my booking?' ? (
                      <>
                        You can change or withdraw an enquiry before confirmation. For confirmed
                        bookings, the terms in your confirmation and our{' '}
                        <Link to="/cancellation-policy" className={LINK_CLASS}>
                          Cancellation Policy
                        </Link>{' '}
                        apply.
                      </>
                    ) : (
                      item.answer
                    )}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Final CTA */}
      <section className="border-t border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-8">
          <p className="font-semibold text-[var(--color-secondary)]">
            Ready to plan your journey? Request your written fare today.
          </p>
          <a
            href={`#${FORM_ID}`}
            className={`ui-btn inline-flex min-h-[48px] w-full shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent)] px-6 py-2 font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none md:w-auto ${FOCUS_RING}`}
          >
            Get My Quote
          </a>
        </div>
      </section>
    </>
  );
}
