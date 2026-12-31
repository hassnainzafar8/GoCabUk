import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { FLEET_CATEGORIES } from '../data/fleet';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link, useRouter } from '../router/RouterContext';
import type { AirportPageData, VehicleCategoryId } from '../types/booking';

const PAGE_TITLE = 'Bristol Airport Transfers (BRS) | Private Hire | GO CAB UK';
const PAGE_DESCRIPTION =
  'Bristol Airport transfers for Bristol, Bath, South Wales and Somerset, with our own fleet and drivers. Request a written BRS quote before you travel.';
const CANONICAL_PATH = '/bristol-airport-transfers/';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const HERO_IMAGE_ALT = 'Private hire saloon for Bristol Airport transfers from BRS';
const FORM_ID = 'quote-form';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';

const TRANSPORT_COMPARISON = [
  {
    option: 'Pre-booked private hire',
    suits: 'Families, groups, heavy luggage and door-to-door journeys',
    note: 'Arrange it in advance and agree the quote first',
  },
  {
    option: 'Airport taxi',
    suits: 'Travellers who have not booked ahead',
    note: "The airport's official taxi partner has an office on the forecourt",
  },
  {
    option: 'A1 Airport Flyer',
    suits: 'Bedminster, Temple Meads and Bristol Bus Station',
    note: 'Runs day and night, except Christmas Day',
  },
  {
    option: 'A2, A3 and A4 Flyers',
    suits: 'Portishead, Weston-super-Mare and Bath routes',
    note: 'Timetables differ by route, especially at holidays',
  },
  {
    option: 'Flyer then train',
    suits: 'Rail journeys beyond Bristol',
    note: 'There is no railway station at the airport',
  },
] as const;

const BRS_VEHICLE_COPY: Record<string, string> = {
  saloon:
    'Up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage. Usually a sensible choice for one to three people, including short business trips.',
  executive:
    'Up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage. A comfortable option for business and airport journeys.',
  estate:
    'Up to 4 passengers plus 4 standard suitcases (23kg max). The extra boot space helps with longer holidays.',
  'mpv-6':
    'Up to 5 passengers plus 5 standard suitcases (23kg max), or 6 passengers plus hand luggage.',
  'mpv-7': 'Up to 7 passengers, 5 suitcases and 4 hand bags.',
  'mpv-8': '8 passengers plus up to 8 standard suitcases (23kg max).',
};

const BOOKING_STEPS = [
  {
    step: '1',
    title: 'Send your details.',
    body: 'Give us the pickup, destination, date, time, passengers, luggage and contact details. A flight number is helpful too.',
  },
  {
    step: '2',
    title: 'We check availability.',
    body: 'Next, we review the request against our own vehicles and drivers.',
  },
  {
    step: '3',
    title: 'Read your written quote.',
    body: 'It sets out the fare, with airport charges listed separately.',
  },
  {
    step: '4',
    title: 'Accept when you are happy.',
    body: 'Your journey is only booked once it has been confirmed.',
  },
] as const;

const BRS_FAQS = [
  {
    question: 'How early should I book?',
    answer:
      'As early as you can, especially around school holidays. Availability is checked for each request, so a last-minute journey cannot be guaranteed.',
  },
  {
    question: 'Is this the same as a Bristol Airport taxi from the rank?',
    answer:
      'No. Ours is pre-booked private hire. You send your journey details first and receive a quote before deciding.',
  },
  {
    question: 'Where will I meet my driver?',
    answer:
      'We send the meeting point with your confirmation, because the right place depends on the arrangement and current airport rules.',
  },
  {
    question: 'What should I do if my flight number changes?',
    answer:
      'Tell us as soon as you know, along with the new arrival time, so that we can check what is possible.',
  },
  {
    question: 'Can I book for a group with lots of luggage?',
    answer:
      'Yes, you can request an MPV 6, MPV 7 Seater or 8 Seater Minibus. However, give accurate bag numbers, since a full vehicle may not take every large case.',
  },
  {
    question: 'Can I travel at night or on a bank holiday?',
    answer:
      'Yes, we provide cover 24 hours a day, seven days a week. However, please book ahead so that we can confirm your journey.',
  },
  {
    question: 'Do you guarantee a journey time?',
    answer:
      'No. Traffic on the A38 and motorways varies, so please leave a comfortable margin before your flight.',
  },
] as const;

export default function BristolAirportPage({ airport }: { airport: AirportPageData }) {
  const { navigate } = useRouter();
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleCategoryId>('recommend');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const otherAirports = AIRPORTS.filter((a) => a.slug !== airport.slug);

  const jumpToForm = (vehicle?: VehicleCategoryId) => {
    if (vehicle) setSelectedVehicle(vehicle);
    const formEl = document.getElementById(FORM_ID);
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        url: CANONICAL_URL,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        inLanguage: 'en-GB',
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
          { '@type': 'ListItem', position: 3, name: 'Bristol Airport', item: CANONICAL_URL },
        ],
      },
      {
        '@type': 'Service',
        name: 'Bristol Airport transfers',
        serviceType: 'Pre-booked private hire airport transfer',
        provider: {
          '@type': 'Organization',
          '@id': `${SITE_CONFIG.domain}/#organization`,
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`,
        },
        areaServed: ['Bristol', 'Bath', 'North Somerset', 'Cardiff', 'Newport'],
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        canonicalPath={CANONICAL_PATH}
        ogImageAlt={HERO_IMAGE_ALT}
        jsonLd={jsonLd}
      />

      {/* Hero: H1, intro, two buttons + hero image left, quote form right */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Airport Transfers', to: '/airport-transfers' },
              { label: 'Bristol Airport' },
            ]}
          />

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-6">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
                Bristol Airport Transfers
              </h1>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-92)]">
                GO CAB UK arranges Bristol Airport transfers using our own fleet and drivers, so
                your enquiry comes straight to the company that runs the journey. Whether you are
                heading home to Clifton, catching an early flight from Bath or travelling over from
                South Wales, tell us your plans and we will check availability before sending a
                written quote.
              </p>

              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={`#${FORM_ID}`}
                  onClick={(e) => {
                    e.preventDefault();
                    jumpToForm();
                  }}
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                >
                  Get My Quote
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/book?destination=Bristol%20Airport%20(BRS)')}
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[var(--color-secondary)] bg-[var(--color-dominant)] px-4 py-2 text-center text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary-04)] motion-reduce:transition-none sm:w-auto cursor-pointer ${FOCUS_RING}`}
                >
                  Flying out? Quote my trip to the airport
                </button>
              </div>
            </div>

            <div className="scroll-mt-20 lg:col-span-12">
              <BookingForm
                id={FORM_ID}
                heading="Request a BRS Transfer Quote"
                intro="A few details are enough to start. There is no instant price, and sending the form takes no payment."
                ctaLabel="Get My Quote"
                initialPickup="Bristol Airport (BRS)"
                initialVehicle={selectedVehicle}
                groupedLayout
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
                    src={SITE_CONFIG.heroImage}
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

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12 space-y-12">
        {/* Picking Up and Dropping Off */}
        <section>
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Picking Up and Dropping Off at Bristol Airport
          </h2>
          <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            BRS has a single passenger terminal, reached by road from the A38 south of Bristol. The
            airport&apos;s pick-up and drop-off layout changed in 2025, so directions you remember
            from an earlier trip may no longer apply.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">Drop Off &amp; Pick Up</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                This car park is on the Transport Interchange, about a three to five minute walk
                from the terminal. It is meant for quick stops and it is chargeable. Stopping on the
                airport roads or Red Routes to let someone out is not allowed.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">Waiting Zone</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Drivers can wait free of charge for up to one hour near the Car Rental Centre.
                However, passengers are not normally collected from the front of the terminal, so
                the driver moves on to the agreed pick-up point when you are ready.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">
                Short Stay and larger vehicles
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Short Stay is now for parking rather than passenger pick-up. In addition, the Drop
                Off &amp; Pick Up area has a 2.5m height limit, so taller minibuses use a separate
                Minibus and Over Height car park.
              </p>
            </div>
          </div>

          <p className="mt-6 max-w-[70ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
            Charges and rules change, so check the{' '}
            <a
              href="https://www.bristolairport.co.uk/to-and-from-the-airport/drop-off-and-pick-up/"
              target="_blank"
              rel="noopener noreferrer"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              official drop-off and pick-up page
            </a>{' '}
            before you travel. Any airport charge on your journey is shown separately in our written
            quote.
          </p>
        </section>

        {/* Arriving at Bristol Airport */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
            Arriving at Bristol Airport
          </h2>
          <div className="space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
            <p>
              Please add your flight number to the form, along with your scheduled arrival time. It
              helps us identify the correct flight. Once your booking is confirmed, we will send
              instructions explaining where to meet your driver and how to get in touch.
            </p>
            <p>
              We offer meet and greet, and we also track your flight, so please give us the correct
              flight number. In addition, airport pick-ups include 50 minutes of free waiting time.
            </p>
            <p>
              If your flight is delayed or your plans change, let us know as early as you can. We
              will then tell you what we can arrange. For cancellations, please read our{' '}
              <Link
                to="/cancellation-policy"
                className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
              >
                cancellation policy
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Comparing Bristol Airport Transfers and Public Transport */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Comparing Bristol Airport Transfers and Public Transport
          </h2>
          <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            A pre-booked car is not the right answer for every journey, so here is a straightforward
            comparison.
          </p>

          {/* Desktop Comparison Table */}
          <div className="mt-6 hidden overflow-x-auto rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] sm:block">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                Comparison of Bristol Airport transport options including pre-booked private hire,
                airport taxi, Airport Flyer bus services, and rail links
              </caption>
              <thead className="bg-[var(--color-secondary-04)] text-[var(--color-secondary)]">
                <tr>
                  <th scope="col" className="border-b border-[var(--color-secondary-16)] px-6 py-4 font-semibold">
                    Option
                  </th>
                  <th scope="col" className="border-b border-[var(--color-secondary-16)] px-6 py-4 font-semibold">
                    Often suits
                  </th>
                  <th scope="col" className="border-b border-[var(--color-secondary-16)] px-6 py-4 font-semibold">
                    Worth knowing
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-secondary-16)] text-[var(--color-secondary-75)]">
                {TRANSPORT_COMPARISON.map((row) => (
                  <tr key={row.option}>
                    <td className="px-6 py-4 font-semibold text-[var(--color-secondary)]">{row.option}</td>
                    <td className="px-6 py-4">{row.suits}</td>
                    <td className="px-6 py-4">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Rows */}
          <ul className="mt-6 divide-y divide-[var(--color-secondary-16)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] sm:hidden">
            {TRANSPORT_COMPARISON.map((row) => (
              <li key={row.option} className="px-4 py-4 text-sm">
                <p className="font-semibold text-[var(--color-secondary)]">{row.option}</p>
                <p className="mt-2 text-[var(--color-secondary-75)]">
                  <span className="font-medium text-[var(--color-secondary)]">Often suits:</span> {row.suits}
                </p>
                <p className="mt-2 text-[var(--color-secondary-75)]">
                  <span className="font-medium text-[var(--color-secondary)]">Worth knowing:</span> {row.note}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-6 max-w-[70ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
            You can check current times on the{' '}
            <a
              href="https://www.bristolairport.co.uk/to-and-from-the-airport/by-airport-flyer/"
              target="_blank"
              rel="noopener noreferrer"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              Airport Flyer page
            </a>
            . If you are travelling alone to somewhere near a Flyer stop, the bus is likely to be
            the cheaper choice.
          </p>
        </section>

        {/* Where We Travel From Bristol Airport */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Where We Travel From Bristol Airport
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2">
            <div>
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">Bristol city</h3>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
                The centre is roughly 8 to 10 road miles north via the A38. For Clifton,
                Harbourside, Temple Meads, Bedminster, Filton or South Bristol, give us the full
                postcode. Narrow streets and limited stopping space can affect where your driver
                pulls in, so mention anything useful in the notes.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">Bath and Keynsham</h3>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Bath is around 20 road miles away, on routes that cross country rather than follow a
                motorway. Therefore, allow extra time at busy periods. Hotel guests should include
                the hotel name as well as the postcode.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">
                North Somerset and Weston-super-Mare
              </h3>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
                We welcome enquiries for Weston-super-Mare, Clevedon, Portishead, Nailsea and
                elsewhere in Somerset. Early departures are a common reason to book door to door,
                particularly when several people are sharing the luggage.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">
                Cardiff, Newport and South Wales
              </h3>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Cardiff is about 50 road miles away, usually by way of the Prince of Wales Bridge,
                which has no toll. The airport&apos;s Flyer services do not run to Wales, so public
                transport normally means changing in Bristol. Newport passengers can request a
                direct quote in the same way.
              </p>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">Longer journeys</h3>
              <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Oxford is about 78 miles away and Birmingham about 98 miles. For other long trips,
                see{' '}
                <Link
                  to="/services/long-distance-transfers"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  long-distance transfers
                </Link>{' '}
                or{' '}
                <Link
                  to="/services/city-to-city-transfers"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  city-to-city travel
                </Link>
                . If your flight is from London instead, our{' '}
                <Link
                  to="/heathrow-airport-transfers/"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Heathrow Airport transfers
                </Link>{' '}
                are the service we focus on most.
              </p>
            </div>
          </div>

          <p className="mt-6 max-w-[70ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
            For local journeys that do not involve BRS, visit our{' '}
            <Link
              to="/destinations/bristol"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              Bristol private hire page
            </Link>
            . We also cover travel to{' '}
            <Link
              to="/destinations/cardiff"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              Cardiff
            </Link>
            ,{' '}
            <Link
              to="/destinations/oxford"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              Oxford
            </Link>{' '}
            and{' '}
            <Link
              to="/destinations/birmingham"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              Birmingham
            </Link>
            .
          </p>
        </section>

        {/* Vehicles */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Which Vehicle Fits Your Group?
          </h2>
          <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            Most Bristol Airport transfers involve luggage, so count suitcases as carefully as
            passengers. Four adults may fit in a saloon, for instance, but four holiday cases will
            not.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FLEET_CATEGORIES.map((vehicle) => {
              const failed = failedImages[vehicle.id];
              return (
                <article
                  key={vehicle.id}
                  className="flex h-full flex-col overflow-hidden rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-secondary-04)]">
                    {!failed ? (
                      <picture>
                        {vehicle.imageAvifSrc && (
                          <source type="image/avif" srcSet={vehicle.imageAvifSrc} />
                        )}
                        <source type="image/webp" srcSet={vehicle.imageWebpSrc} />
                        <img
                          src={vehicle.imageSrc}
                          alt={vehicle.imageAlt}
                          title={`${vehicle.name} — ${vehicle.shortLabel}`}
                          width={640}
                          height={478}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [vehicle.id]: true }))
                          }
                          className="h-full w-full object-cover"
                        />
                      </picture>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[var(--color-secondary-04)] px-4 text-center">
                        <span className="text-sm font-semibold text-[var(--color-secondary)]">{vehicle.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-semibold text-[var(--color-secondary)]">{vehicle.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)] tabular-nums">
                      {BRS_VEHICLE_COPY[vehicle.id]}
                    </p>
                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => jumpToForm(vehicle.id as VehicleCategoryId)}
                        className={`inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline-offset-4 hover:text-[var(--color-secondary)] hover:underline ${FOCUS_RING}`}
                      >
                        Select {vehicle.name} for quote
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-6 max-w-[70ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
            Pushchairs, golf clubs, skis and wheelchairs all take up room, so list them in the
            notes. We can also provide child seats, so tell us each child&apos;s age when you
            request your quote. The pictures show vehicle types rather than a particular make or
            model. You can compare{' '}
            <Link
              to="/our-fleet"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              our vehicle categories
            </Link>{' '}
            or read about{' '}
            <Link
              to="/services/family-airport-transfers"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              travelling with children
            </Link>
            . Companies arranging staff travel may prefer our{' '}
            <Link
              to="/corporate-travel"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              corporate travel service
            </Link>
            .
          </p>
        </section>

        {/* How to Book */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            How to Book Bristol Airport Transfers
          </h2>
          <ol className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BOOKING_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--color-secondary)] text-sm font-bold text-[var(--color-dominant)] tabular-nums">
                  {item.step}
                </span>
                <p className="mt-4 text-base font-semibold text-[var(--color-secondary)]">{item.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">{item.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-[70ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
            Return trips can be requested on the same form. Also, you can read{' '}
            <Link
              to="/services/airport-transfers"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              how our airport transfers work
            </Link>{' '}
            before getting started.
          </p>
        </section>

        {/* FAQs */}
        <section className="grid grid-cols-1 items-start gap-8 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Questions About Bristol Airport Transfers
            </h2>
          </div>
          <div className="divide-y divide-[var(--color-secondary-16)] border-t border-b border-[var(--color-secondary-16)] lg:col-span-8">
            {BRS_FAQS.map((item, idx) => (
              <details key={`brs-faq-${idx}`} className="group py-2">
                <summary
                  className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] ${FOCUS_RING}`}
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className="faq-chevron h-5 w-5 shrink-0 text-[var(--color-secondary-75)] transition-transform duration-150"
                    aria-hidden="true"
                  />
                </summary>
                <p className="max-w-[70ch] pb-4 pr-8 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Useful Bristol Airport Links */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Useful Bristol Airport Links
          </h2>
          <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            Check flight information and terminal services with{' '}
            <a
              href="https://www.bristolairport.co.uk"
              target="_blank"
              rel="noopener noreferrer"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              Bristol Airport
            </a>
            , and waiting rules on its{' '}
            <a
              href="https://www.bristolairport.co.uk/parking/waiting-zone/"
              target="_blank"
              rel="noopener noreferrer"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              Waiting Zone page
            </a>
            . To compare other airports, browse our{' '}
            <Link
              to="/airport-transfers"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              UK airport transfer directory
            </Link>
            .
          </p>

          <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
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

        {/* Plan Your Journey */}
        <section className="flex flex-col gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-[68ch]">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Plan Your Journey
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
              Planning ahead makes Bristol Airport transfers easier to arrange. Send us the date,
              addresses and luggage details, and we will come back to you with a written answer about
              your transfer.
            </p>
          </div>
          <a
            href={`#${FORM_ID}`}
            onClick={(e) => {
              e.preventDefault();
              jumpToForm();
            }}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none whitespace-nowrap ${FOCUS_RING}`}
          >
            Get My Quote
          </a>
        </section>
      </div>
    </>
  );
}
