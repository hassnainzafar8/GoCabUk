import { useState } from 'react';
import { ArrowRight, Car, ChevronDown, ExternalLink } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { FLEET_CATEGORIES } from '../data/fleet';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link, useRouter } from '../router/RouterContext';
import type { AirportPageData, VehicleCategoryId } from '../types/booking';

const PAGE_TITLE = 'Birmingham Airport Transfers (BHX) | GO CAB UK';
const PAGE_DESCRIPTION =
  'Birmingham Airport transfers with our own fleet and drivers. Request a written BHX quote for the city, NEC, Solihull, Coventry and beyond.';
const CANONICAL_PATH = '/birmingham-airport-transfers/';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const HERO_IMAGE_ALT = 'Private hire saloon for Birmingham Airport transfers at BHX';
const FORM_ID = 'quote-form';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';

const BOOKING_STEPS = [
  {
    step: '1',
    title: 'Share your journey.',
    body: 'First, add your pickup, destination, date, time, passengers and luggage.',
  },
  {
    step: '2',
    title: 'We check availability.',
    body: 'Next, our team reviews the request against our own fleet.',
  },
  {
    step: '3',
    title: 'Receive your written quote.',
    body: 'We then email your fare, with any airport charge shown separately.',
  },
  {
    step: '4',
    title: 'Confirm when ready.',
    body: 'Finally, book only if the quote suits you.',
  },
] as const;

const DESTINATIONS_TABLE = [
  { destination: 'Birmingham City Centre', to: undefined, distance: '10 miles', road: 'A45' },
  { destination: 'Nottingham', to: '/destinations/nottingham', distance: '48 miles', road: 'M42 / A42' },
  { destination: 'Oxford', to: '/destinations/oxford', distance: '65 miles', road: 'M40' },
  { destination: 'Sheffield', to: '/destinations/sheffield', distance: '76 miles', road: 'M42 / M1' },
  { destination: 'Bristol', to: '/destinations/bristol', distance: '95 miles', road: 'M5' },
] as const;

const BHX_VEHICLE_COPY: Record<string, string> = {
  saloon:
    'Up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage.',
  executive:
    'Up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage.',
  estate: 'Up to 4 passengers plus 4 standard suitcases (23kg max).',
  'mpv-6':
    'Up to 5 passengers plus 5 standard suitcases (23kg max), or 6 passengers plus hand luggage.',
  'mpv-7': 'Up to 7 passengers, 5 suitcases and 4 hand bags.',
  'mpv-8': '8 passengers plus up to 8 standard suitcases (23kg max).',
};

const BHX_FAQS = [
  {
    question: 'Where will my driver meet me?',
    answer:
      'Arrival pickups use an airport car park. Once your booking is confirmed, we will send the exact instructions.',
  },
  {
    question: 'Are airport charges included?',
    answer:
      'They are shown separately in your written quote, so you can see them before you confirm.',
  },
  {
    question: 'Is this the same as a Birmingham Airport taxi from the rank?',
    answer:
      'No. Instead, our service is pre-booked private hire, which you arrange before you travel.',
  },
  {
    question: 'Can I travel to the NEC or a nearby hotel?',
    answer: 'Yes, so simply enter the venue or hotel postcode in the form.',
  },
  {
    question: 'Do you cover Coventry, Wolverhampton and Leicester?',
    answer:
      'Yes, we welcome enquiries. However, availability is confirmed for each postcode and journey.',
  },
  {
    question: 'Do I pay when I send the form?',
    answer: 'No. In fact, sending an enquiry takes no payment.',
  },
] as const;

export default function BirminghamAirportPage({ airport }: { airport: AirportPageData }) {
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleCategoryId>('recommend');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const { navigate } = useRouter();
  const otherAirports = AIRPORTS.filter(
    (a) => a.slug !== airport.slug && a.slug !== 'heathrow-airport' && a.slug !== 'manchester-airport'
  );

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
          { '@type': 'ListItem', position: 3, name: 'Birmingham Airport', item: CANONICAL_URL },
        ],
      },
      {
        '@type': 'Service',
        name: 'Birmingham Airport transfers',
        serviceType: 'Pre-booked private hire airport transfer',
        provider: {
          '@type': 'Organization',
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`,
        },
        areaServed: ['Birmingham', 'Solihull', 'Coventry'],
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
              { label: 'Birmingham Airport' },
            ]}
          />

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-6">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
                Birmingham Airport Transfers
              </h1>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-92)]">
                GO CAB UK provides Birmingham Airport transfers with its own fleet and drivers, so
                you book directly with the operator rather than a broker. Tell us your journey, and
                we will then check availability and send a written quote for travel to or from BHX.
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
                  onClick={() => navigate('/book?destination=Birmingham%20Airport%20(BHX)')}
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[var(--color-secondary)] bg-[var(--color-dominant)] px-4 py-2 text-center text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary-04)] motion-reduce:transition-none sm:w-auto cursor-pointer ${FOCUS_RING}`}
                >
                  Travelling to BHX? Get a drop-off quote
                </button>
              </div>
            </div>

            <div className="scroll-mt-20 lg:col-span-12">
              <BookingForm
                id={FORM_ID}
                heading="Request a BHX Transfer Quote"
                intro="First, enter your journey details below. There is no instant price, and sending the form takes no payment."
                ctaLabel="Get My Quote"
                initialPickup="Birmingham Airport (BHX)"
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
        {/* Pickup and Drop-Off */}
        <section>
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Birmingham Airport Pickup and Drop-Off
          </h2>
          <p className="mt-2 max-w-[68ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            Arrivals and departures use different areas, so please check which applies to you.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <article className="flex flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6">
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">Arrival Pickups</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Drivers meet arriving passengers using an airport car park rather than the drop-off
                areas. After your booking is confirmed, we will send the meeting instructions and
                contact details. In addition, please add your flight number to the form if you have
                it.
              </p>
            </article>

            <article className="flex flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6">
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">Departure Drop-Offs</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Passengers can be dropped at Premium Set Down, right outside the terminal.
                Alternatively, the Drop Off car park is a short walk away, and a free bus also
                serves it. Because airport tariffs change, please check the{' '}
                <a
                  href="https://www.birminghamairport.co.uk/parking/drop-off-and-pick-up/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  official drop-off and pick-up guidance
                </a>{' '}
                before you travel. Any airport charge is listed separately in your written quote.
              </p>
            </article>
          </div>
        </section>

        {/* Terminal and Road Access */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
            Birmingham Airport Terminal and Road Access
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
            BHX has one terminal in Solihull, close to the NEC. By road, leave the M42 at Junction 6
            and then follow the A45. However, traffic can build during NEC events and at commuter
            peaks, so allow extra time.
          </p>
        </section>

        {/* How to Book */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            How to Book Birmingham Airport Transfers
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
          <p className="mt-6 text-sm text-[var(--color-secondary-75)]">
            For more detail, read{' '}
            <Link
              to="/services/airport-transfers"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              how pre-booked airport transfers work
            </Link>
            .
          </p>
        </section>

        {/* City, NEC and Solihull */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
            Birmingham Airport Transfers to the City, NEC and Solihull
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
            Birmingham city centre is about 10 road miles away via the A45. Meanwhile, Solihull, the
            NEC and Resorts World are close to the airport. For exhibitions, please enter the hall,
            hotel or venue postcode so that we can check the correct drop-off point. You can also
            read about{' '}
            <Link
              to="/destinations/birmingham"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              Birmingham private hire and Heathrow connections
            </Link>
            .
          </p>
        </section>

        {/* Popular Destinations from BHX */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Popular Destinations from BHX
          </h2>
          <p className="mt-2 max-w-[68ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            Distances are approximate because they depend on your exact address.
          </p>

          {/* Desktop Table */}
          <div className="mt-6 hidden overflow-x-auto rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] sm:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[var(--color-secondary-04)] text-[var(--color-secondary)]">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold border-b border-[var(--color-secondary-16)]">
                    Destination
                  </th>
                  <th scope="col" className="px-6 py-4 font-semibold border-b border-[var(--color-secondary-16)]">
                    Approximate distance
                  </th>
                  <th scope="col" className="px-6 py-4 font-semibold border-b border-[var(--color-secondary-16)]">
                    Main road
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-secondary-16)] text-[var(--color-secondary-75)]">
                {DESTINATIONS_TABLE.map((row) => (
                  <tr key={row.destination}>
                    <td className="px-6 py-4 font-semibold text-[var(--color-secondary)]">
                      {row.to ? (
                        <Link
                          to={row.to}
                          className={`text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                        >
                          {row.destination}
                        </Link>
                      ) : (
                        row.destination
                      )}
                    </td>
                    <td className="px-6 py-4 tabular-nums">{row.distance}</td>
                    <td className="px-6 py-4">{row.road}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Rows */}
          <ul className="mt-6 divide-y divide-[var(--color-secondary-16)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] sm:hidden">
            {DESTINATIONS_TABLE.map((row) => (
              <li key={row.destination} className="px-4 py-4 text-sm">
                <p className="font-semibold text-[var(--color-secondary)]">
                  {row.to ? (
                    <Link
                      to={row.to}
                      className={`text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                    >
                      {row.destination}
                    </Link>
                  ) : (
                    row.destination
                  )}
                </p>
                <p className="mt-2 text-xs text-[var(--color-secondary-75)] tabular-nums">
                  Approximate distance: {row.distance} · Main road: {row.road}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-4 max-w-[72ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
            We also receive enquiries for Coventry, Wolverhampton, Walsall, Warwick, Leamington Spa
            and Leicester. Furthermore, you can read about{' '}
            <Link
              to="/services/long-distance-transfers"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              long-distance transfers
            </Link>{' '}
            and{' '}
            <Link
              to="/services/city-to-city-transfers"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              city-to-city transfers
            </Link>
            .
          </p>
        </section>

        {/* Vehicles */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Vehicles for Birmingham Airport Transfers
          </h2>
          <p className="mt-2 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            Choose by both passengers and luggage. For instance, business travellers may prefer a
            saloon, while families with pushchairs often need more boot space. If you are unsure,
            select &ldquo;Recommend for my group&rdquo;.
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
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--color-secondary-04)] px-4 text-center text-[var(--color-secondary-75)]">
                        <Car className="h-10 w-10 text-[var(--color-secondary)]" aria-hidden="true" />
                        <span className="text-sm font-semibold text-[var(--color-secondary)]">{vehicle.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-semibold text-[var(--color-secondary)]">{vehicle.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)] tabular-nums">
                      {BHX_VEHICLE_COPY[vehicle.id]}
                    </p>
                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => jumpToForm(vehicle.id as VehicleCategoryId)}
                        className={`inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline-offset-4 hover:underline ${FOCUS_RING}`}
                      >
                        <span>Select {vehicle.name} for quote</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-[var(--color-secondary-75)]">
            You can also compare{' '}
            <Link
              to="/our-fleet"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              our fleet
            </Link>
            , or see{' '}
            <Link
              to="/services/family-airport-transfers"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              family airport transfers
            </Link>{' '}
            and{' '}
            <Link
              to="/corporate-travel"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              corporate travel
            </Link>
            .
          </p>
        </section>

        {/* Rail and Coach Alternatives */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
            Rail and Coach Alternatives
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
            The free Air-Rail Link connects the terminal with Birmingham International station and
            the NEC. Also, National Express runs{' '}
            <a
              href="https://www.nationalexpress.com/en/airports/birmingham"
              target="_blank"
              rel="noopener noreferrer"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              coaches from the airport
            </a>
            . Private hire, however, may suit you better if you have heavy luggage, a group or an
            address away from the railway.
          </p>
        </section>

        {/* FAQs */}
        <section className="grid grid-cols-1 items-start gap-8 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Birmingham Airport Transfers FAQs
            </h2>
          </div>
          <div className="divide-y divide-[var(--color-secondary-16)] border-t border-b border-[var(--color-secondary-16)] lg:col-span-8">
            {BHX_FAQS.map((item, idx) => (
              <details key={`bhx-faq-${idx}`} className="group py-2">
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

        {/* Official Birmingham Airport Information */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
            Official Birmingham Airport Information
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
            For current flight, parking and access details, visit{' '}
            <a
              href="https://www.birminghamairport.co.uk"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              <span>Birmingham Airport</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
            . Also see the{' '}
            <a
              href="https://www.birminghamairport.co.uk/parking/drop-off-car-park/"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              <span>Drop Off car park page</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
            .
          </p>
        </section>

        {/* Other UK Airport Guides */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <div>
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Other UK Airport Guides
              </h2>
              <p className="mt-2 max-w-[72ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
                Browse the full{' '}
                <Link
                  to="/airport-transfers"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  UK airport transfers directory
                </Link>
                , or visit our main focus,{' '}
                <Link
                  to="/heathrow-airport-transfers/"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Heathrow Airport transfers
                </Link>
                . We also have a{' '}
                <Link
                  to="/manchester-airport-transfers/"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Manchester Airport guide
                </Link>
                .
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
          </div>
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
      </div>
    </>
  );
}
