import { useState } from 'react';
import { ArrowRight, Check, ExternalLink } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqAccordion } from '../components/FaqAccordion';
import { FleetGrid } from '../components/FleetGrid';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  SeoHead,
} from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { AIRPORT_OFFICIAL_REFERENCES, GOV_UK_PHV_REFERENCES } from '../data/externalReferences';
import { FLEET_CATEGORIES } from '../data/fleet';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';
import type { AirportPageData, VehicleCategoryId } from '../types/booking';

// Destinations already covered in dedicated Heathrow page sections above
const DEDICATED_HEATHROW_DESTINATIONS = new Set([
  'Central London',
  'Gatwick Airport',
  'Hounslow',
  'Hayes',
  'Slough',
  'Windsor',
]);

const NEARBY_TOWNS = [
  {
    name: 'Hounslow',
    distance: 'Approx. 3–5 road miles east',
    note: 'Situated directly along the A4 and Bath Road corridor east of Terminals 2 and 3. Popular for local residential pickups, airport hotels, and quick business links into West London.',
    prefill: 'Hounslow',
  },
  {
    name: 'Hayes',
    distance: 'Approx. 3–4 road miles north',
    note: 'Located just north of M4 Junction 4 beside Stockley Park and Hayes & Harlington. A common departure point for early-morning Heathrow Airport taxi enquiries.',
    prefill: 'Hayes',
  },
  {
    name: 'Slough',
    distance: 'Approx. 8–10 road miles west',
    note: 'Connected via the M4 and A4 across the Thames Valley. Suitable for trading estate staff travel, family holidays, and hotel transfers when rail timings are inconvenient.',
    prefill: 'Slough',
  },
  {
    name: 'Windsor',
    distance: 'Approx. 10–12 road miles west',
    note: 'Accessed via the M4 and A308 close to Terminal 5. Regularly requested by leisure visitors, local households, and guests travelling with checked suitcases.',
    prefill: 'Windsor',
  },
];

const BOOKING_STEPS = [
  {
    step: '01',
    title: 'Share your journey details',
    description:
      'Enter your Heathrow terminal (2, 3, 4 or 5), postcode, travel date, flight number, passenger count, and luggage total.',
  },
  {
    step: '02',
    title: 'Manual availability check',
    description:
      'We verify availability directly across our own fleet for your exact pickup area and chosen vehicle category.',
  },
  {
    step: '03',
    title: 'Receive a written quotation',
    description:
      'Review your fixed-fare quote alongside any applicable drop-off, car park, or Central London charges before deciding.',
  },
  {
    step: '04',
    title: 'Confirm and travel',
    description:
      'Nothing is charged on enquiry. After confirmation, GO CAB UK shares your meeting point and driver details directly.',
  },
];

export default function HeathrowAirportPage({ airport }: { airport: AirportPageData }) {
  const [selectedDestination, setSelectedDestination] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleCategoryId>('recommend');

  const otherAirports = AIRPORTS.filter((a) => a.slug !== airport.slug);
  const regionalDestinations = airport.popularDestinations.filter(
    (dest) => !DEDICATED_HEATHROW_DESTINATIONS.has(dest.name)
  );
  const officialReferences = AIRPORT_OFFICIAL_REFERENCES[airport.slug] ?? [];
  const formId = 'heathrow-booking-form';
  const canonicalUrl = `${SITE_CONFIG.domain}${airport.routePath}`;

  const jumpToBooking = (opts?: { destination?: string; vehicle?: VehicleCategoryId }) => {
    if (opts?.destination !== undefined) setSelectedDestination(opts.destination);
    if (opts?.vehicle !== undefined) setSelectedVehicle(opts.vehicle);
    const el = document.getElementById(formId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const targetInput = document.getElementById(
        opts?.destination ? `${formId}-date` : `${formId}-destination`
      );
      if (targetInput) {
        window.setTimeout(() => targetInput.focus({ preventScroll: true }), 250);
      }
    }
  };

  // Single deduplicated JSON-LD graph reusing shared Organization & BreadcrumbList helpers
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: airport.h1,
        serviceType: 'Heathrow Airport Transfers',
        description: airport.metaDescription,
        url: canonicalUrl,
        provider: buildOrganizationSchema(),
        areaServed: [
          { '@type': 'Airport', name: 'London Heathrow Airport', iataCode: 'LHR' },
          { '@type': 'City', name: 'London' },
          { '@type': 'Place', name: 'Hounslow' },
          { '@type': 'Place', name: 'Hayes' },
          { '@type': 'Place', name: 'Slough' },
          { '@type': 'Place', name: 'Windsor' },
        ],
      },
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Airport Transfers', path: '/airport-transfers' },
        { name: 'Heathrow Airport (LHR)', path: airport.routePath },
      ]),
      {
        '@type': 'FAQPage',
        mainEntity: airport.faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={airport.seoTitle}
        description={airport.metaDescription}
        canonicalPath={airport.routePath}
        ogImage={SITE_CONFIG.defaultOgImage}
        ogImageAlt="Dark blue private hire saloon ready for pre-booked Heathrow Airport transfers across Terminals 2, 3, 4 and 5"
        jsonLd={jsonLd}
      />

      {/* Compact Hero with Prominent Pre-filled Quote Enquiry Form */}
      <section className="bg-[#F3F6F8] border-b border-[#DCE3EA]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Airport Transfers', to: '/airport-transfers' },
              { label: 'Heathrow Airport (LHR)' },
            ]}
          />
          <p className="text-xs sm:text-sm font-semibold text-[#0F7E69] tabular-nums">
            LHR · London Borough of Hillingdon · Terminals 2, 3, 4 &amp; 5
          </p>
          <h1 className="mt-1.5 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[#10243A] sm:text-4xl lg:text-[2.5rem]">
            {airport.h1}
          </h1>
          <p className="mt-2.5 max-w-[72ch] text-sm sm:text-base leading-relaxed text-[#506072]">
            {airport.intro}
          </p>

          <div className="mt-5">
            <BookingForm
              id={formId}
              heading="Get Your Heathrow Transfer Quote"
              ctaLabel="Get My Quote"
              initialPickup="Heathrow Airport (LHR)"
              initialDestination={selectedDestination}
              initialVehicle={selectedVehicle}
              heroMode
            />
          </div>

          <ul className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#202B38]">
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 shrink-0 text-[#0F7E69]" aria-hidden="true" />
              <span>Written fixed-fare quote before confirming</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 shrink-0 text-[#0F7E69]" aria-hidden="true" />
              <span>Our own fleet and drivers</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 shrink-0 text-[#0F7E69]" aria-hidden="true" />
              <span>No payment taken on enquiry</span>
            </li>
          </ul>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12 space-y-12">
        {/* 1. Heathrow Airport Overview */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-2xl font-bold tracking-tight text-[#10243A]">
              Heathrow Airport Overview
            </h2>
            <p className="text-[15px] leading-relaxed text-[#506072]">
              London Heathrow Airport (LHR) sits roughly 15 miles west of Central London in the
              London Borough of Hillingdon. It operates four active passenger terminals—Terminals 2,
              3, 4 and 5—handling domestic, European, and long-haul flights around the clock.
            </p>
            <p className="text-[15px] leading-relaxed text-[#506072]">
              Because Heathrow spans a wide site between the M4 and M25 motorways, choosing a
              pre-booked Heathrow private hire vehicle saves passengers from moving heavy suitcases
              across multiple underground corridors, buses, or station platforms.
            </p>
            <p className="text-[15px] leading-relaxed text-[#506072]">
              Whether you need a practical Heathrow Airport taxi early in the morning or a return
              car after a long-haul landing, GO CAB UK checks availability directly across our own
              fleet and sends a transparent written quote before you commit.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-[#DCE3EA] bg-[#F3F6F8]">
              <picture>
                <source
                  type="image/avif"
                  srcSet={`${SITE_CONFIG.heroImageAvifMobile} 720w, ${SITE_CONFIG.heroImageAvif} 1200w`}
                  sizes="(max-width: 1024px) 100vw, 440px"
                />
                <source
                  type="image/webp"
                  srcSet={`${SITE_CONFIG.heroImageWebpMobile} 720w, ${SITE_CONFIG.heroImageWebp} 1200w`}
                  sizes="(max-width: 1024px) 100vw, 440px"
                />
                <img
                  src={SITE_CONFIG.heroImage}
                  alt="Modern silver private hire saloon car ready for pre-booked Heathrow Airport transfers in the UK"
                  width={1200}
                  height={670}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-52 w-full object-cover object-[center_58%] sm:h-60"
                />
              </picture>
            </div>
            <p className="mt-2 text-xs text-[#506072]">
              Coverage for every postcode is checked individually when your enquiry is reviewed.
            </p>
          </div>
        </section>

        {/* 2. Terminal 2, 3, 4 and 5 Guide */}
        <section>
          <h2 className="text-2xl font-bold tracking-tight text-[#10243A]">
            Heathrow Terminals 2, 3, 4 and 5 Guide
          </h2>
          <div className="mt-1.5 space-y-2 text-sm sm:text-base text-[#506072] max-w-[70ch]">
            <p>
              Each Heathrow terminal has its own approach road, arrivals hall, and pickup parking
              arrangements.
            </p>
            <p>
              Terminals 2, 3 and 5 use Terminal Parking (formerly Short Stay Parking), while
              Terminal 4 uses alternative areas. GO CAB UK confirms your exact meeting point
              directly before arrival.
            </p>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {airport.terminals.map((term) => (
              <article
                key={term.name}
                className="rounded-lg border border-[#DCE3EA] bg-white p-5"
              >
                <h3 className="text-lg font-semibold text-[#10243A]">{term.name}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#506072]">
                  <strong className="text-[#10243A]">Pickup:</strong> {term.pickupNote}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#506072]">
                  <strong className="text-[#10243A]">Drop-off:</strong> {term.dropoffNote}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 3. Airport Pickup & Drop-Off Guidance */}
        <section className="border-t border-[#DCE3EA] pt-10">
          <h2 className="text-2xl font-bold tracking-tight text-[#10243A]">
            Heathrow Airport Pickup &amp; Drop-Off Guidance
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="border-t border-[#CBD5E1] pt-4">
              <h3 className="text-base font-semibold text-[#10243A]">Arrival Pickups</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#506072]">{airport.pickupInfo}</p>
            </div>
            <div className="border-t border-[#CBD5E1] pt-4">
              <h3 className="text-base font-semibold text-[#10243A]">Departure Drop-Offs</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#506072]">{airport.dropoffInfo}</p>
            </div>
            <div className="border-t border-[#CBD5E1] pt-4">
              <h3 className="text-base font-semibold text-[#10243A]">Motorway &amp; Road Access</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#506072]">{airport.roadAccess}</p>
            </div>
          </div>
        </section>

        {/* 4. Dedicated Heathrow to Central London & Gatwick Sections */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <article className="flex flex-col rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-6">
            <p className="text-xs font-medium text-[#506072] tabular-nums">
              Approx. 15–18 road miles · M4 / A4 Great West Road corridor
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#10243A]">
              Heathrow to Central London Transfers
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#506072]">
              A direct Heathrow to Central London private hire journey connects Terminals 2, 3, 4
              and 5 straight to hotels, offices, flats, and major stations including Paddington,
              Euston, King’s Cross St Pancras, Victoria, and Kensington.
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-[#506072]">
              Journey times depend on weekday peak traffic along the M4 and A4 corridor. If your
              destination postcode sits inside the London Congestion Charge zone, your written
              quotation explains how that charge is handled before you confirm.
            </p>
            <div className="mt-auto pt-5 flex flex-wrap items-center gap-4 text-sm">
              <button
                type="button"
                onClick={() => jumpToBooking({ destination: 'Central London' })}
                className="inline-flex items-center gap-1.5 font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap"
              >
                Quote to Central London <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to="/routes/heathrow-to-central-london"
                className="text-xs font-medium text-[#506072] hover:text-[#10243A] underline underline-offset-4"
              >
                Heathrow to Central London guide
              </Link>
              <Link
                to="/destinations/london"
                className="text-xs font-medium text-[#506072] hover:text-[#10243A] underline underline-offset-4"
              >
                London transfers
              </Link>
            </div>
          </article>

          <article className="flex flex-col rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-6">
            <p className="text-xs font-medium text-[#506072] tabular-nums">
              Approx. 42 road miles · M25 orbital &amp; M23 spur
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#10243A]">
              Heathrow to Gatwick Airport Transfers
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#506072]">
              Connecting between Heathrow and Gatwick North or South Terminal by train often means
              hauling suitcases through busy Central London interchanges. A direct road transfer
              uses the M25 and M23 to take your group door-to-door in one vehicle.
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-[#506072]">
              Always leave generous buffer time for immigration, baggage reclaim, south-west M25
              congestion, and onward check-in. List both flight numbers and terminal names inside
              your booking enquiry so pickup timing makes sense for both airports.
            </p>
            <div className="mt-auto pt-5 flex flex-wrap items-center gap-4 text-sm">
              <button
                type="button"
                onClick={() => jumpToBooking({ destination: 'Gatwick Airport' })}
                className="inline-flex items-center gap-1.5 font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap"
              >
                Quote to Gatwick Airport <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to="/routes/heathrow-to-gatwick"
                className="text-xs font-medium text-[#506072] hover:text-[#10243A] underline underline-offset-4"
              >
                Heathrow to Gatwick route
              </Link>
              <Link
                to="/gatwick-airport-transfers/"
                className="text-xs font-medium text-[#506072] hover:text-[#10243A] underline underline-offset-4"
              >
                Gatwick Airport guide
              </Link>
            </div>
          </article>
        </section>

        {/* 5. Nearby Towns & Wider UK Destinations (Local SEO without unverified coverage claims) */}
        <section>
          <h2 className="text-2xl font-bold tracking-tight text-[#10243A]">
            Nearby Towns &amp; UK Destinations from Heathrow
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#506072] max-w-[72ch]">
            Passengers regularly request Heathrow private hire quotes to surrounding West London and
            Berkshire towns, as well as direct long-distance UK destinations. Availability is
            checked directly across our own fleet for every postcode before confirmation.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {NEARBY_TOWNS.map((town) => (
              <article
                key={town.name}
                className="flex flex-col rounded-lg border border-[#DCE3EA] bg-white p-4"
              >
                <p className="text-xs font-medium text-[#506072] tabular-nums">{town.distance}</p>
                <h3 className="mt-1 text-lg font-semibold text-[#10243A]">{town.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#506072]">{town.note}</p>
                <button
                  type="button"
                  onClick={() => jumpToBooking({ destination: town.prefill })}
                  className="mt-auto pt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap"
                >
                  Quote to {town.name} &rarr;
                </button>
              </article>
            ))}
          </div>

          <h3 className="mt-8 text-lg font-semibold text-[#10243A]">
            Popular Regional &amp; Long-Distance Routes
          </h3>
          <p className="mt-1 text-sm text-[#506072]">
            Approximate road distances only. Exact quotes are issued manually after reviewing your
            date, terminal, postcode, and luggage count.
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-x-8 divide-y divide-[#DCE3EA] border-t border-b border-[#DCE3EA] sm:grid-cols-2">
            {regionalDestinations.map((dest) => (
              <li
                key={dest.name}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="min-w-0">
                  {dest.slug ? (
                    <Link
                      to={`/destinations/${dest.slug}`}
                      className="font-semibold text-[#10243A] hover:text-[#0F7E69] underline-offset-4 hover:underline"
                    >
                      Heathrow to {dest.name}
                    </Link>
                  ) : (
                    <span className="font-semibold text-[#10243A]">Heathrow to {dest.name}</span>
                  )}
                  <span className="block text-xs text-[#506072]">{dest.approximateNote}</span>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToBooking({ destination: dest.name })}
                  className="text-xs font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap shrink-0"
                >
                  Quote &rarr;
                </button>
              </li>
            ))}
          </ul>

          <p className="mt-4 text-sm text-[#506072]">
            Explore longer journeys:{' '}
            <Link
              to="/routes/heathrow-to-manchester"
              className="font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
            >
              Heathrow to Manchester route
            </Link>{' '}
            ·{' '}
            <Link
              to="/services/long-distance-transfers"
              className="font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
            >
              Long-distance transfers
            </Link>{' '}
            ·{' '}
            <Link
              to="/corporate-travel"
              className="font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
            >
              Corporate travel enquiries
            </Link>
          </p>
        </section>

        {/* 6. Vehicle Categories + Passenger & Luggage Suitability */}
        <section className="border-t border-[#DCE3EA] pt-10">
          <h2 className="text-2xl font-bold tracking-tight text-[#10243A]">
            Saloon, Executive, Estate &amp; MPV Vehicle Categories for Heathrow
          </h2>
          <div className="mt-1.5 space-y-1.5 text-sm sm:text-base text-[#506072] max-w-[70ch]">
            <p>
              Choose a vehicle category to match your passengers and suitcases. Long-haul flights
              often involve extra bags or pushchairs, so list bulky items in your notes.
            </p>
            <p>Select any category below to pre-fill the quote form above.</p>
          </div>

          <div className="mt-6">
            <FleetGrid
              onSelectVehicle={(vehicleId) =>
                jumpToBooking({ vehicle: vehicleId as VehicleCategoryId })
              }
            />
          </div>

          <h3 className="mt-10 text-lg font-semibold text-[#10243A]">
            Passenger &amp; Luggage Suitability Guide
          </h3>
          <div className="mt-3 overflow-x-auto rounded-lg border border-[#DCE3EA]">
            <table className="min-w-full divide-y divide-[#DCE3EA] text-left text-sm">
              <thead className="bg-[#F3F6F8] text-[#10243A]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Passenger &amp; Luggage Capacity</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Ideal For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EA] bg-white">
                {FLEET_CATEGORIES.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-3 font-semibold text-[#10243A] whitespace-nowrap">
                      {v.name}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#202B38]">
                      {v.capacityNote ??
                        `Up to ${v.maxPassengers} passengers, ${v.maxSuitcases} suitcases and ${v.maxHandLuggage} hand bags.`}
                    </td>
                    <td className="px-4 py-3 text-[#506072]">{v.idealFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-[#506072]">
            Compare full specifications on our{' '}
            <Link
              to="/our-fleet"
              className="font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
            >
              UK fleet categories page
            </Link>{' '}
            or read advice on travelling with children in our{' '}
            <Link
              to="/services/family-airport-transfers"
              className="font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
            >
              family airport transfers guide
            </Link>
            .
          </p>
        </section>

        {/* 7. Booking Process */}
        <section className="rounded-lg bg-[#10243A] p-6 sm:p-8 text-white">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            How to Book Your Heathrow Private Hire Transfer
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#C7D3DF] max-w-[66ch]">
            Every Heathrow enquiry follows a clear four-step process so you know the exact fare and
            pickup plan before travelling.
          </p>
          <ol className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BOOKING_STEPS.map((item) => (
              <li key={item.step} className="border-t border-white/25 pt-3.5">
                <span className="text-sm font-semibold text-[#4FE0C3] tabular-nums">
                  {item.step}.
                </span>
                <h3 className="mt-1 text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C7D3DF]">{item.description}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => jumpToBooking()}
              className="inline-flex items-center rounded-md bg-[#0F7E69] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#16A58A] transition-colors whitespace-nowrap"
            >
              Get My Heathrow Quote
            </button>
            <Link
              to="/book?pickup=Heathrow%20Airport%20(LHR)"
              className="text-sm font-medium text-[#C7D3DF] hover:text-white underline underline-offset-4"
            >
              Open full booking form
            </Link>
            <Link
              to="/services/airport-transfers"
              className="text-sm font-medium text-[#C7D3DF] hover:text-white underline underline-offset-4"
            >
              How pre-booked airport transfers work
            </Link>
          </div>
        </section>

        {/* 8. Flight Delays & Waiting-Time Information (Honest, No Invented Policies) */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[#DCE3EA] pt-10 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem] lg:col-span-4">
            Flight Delays &amp; Waiting-Time Information
          </h2>
          <div className="space-y-3 lg:col-span-8">
            <p className="text-[15px] leading-relaxed text-[#506072]">
              Add your airline and flight number when requesting Heathrow Airport transfers so the
              GO CAB UK team can plan your terminal collection and share exact meeting instructions
              once your booking is confirmed.
            </p>
            <p className="text-[15px] leading-relaxed text-[#506072]">
              Because each Heathrow journey depends on terminal, arrival time, and parking rules, GO
              CAB UK does not publish a blanket free waiting-time guarantee.
            </p>
            <p className="text-[15px] leading-relaxed text-[#506072]">
              Any waiting-time allowance, extra car park charges, or late-arrival terms are set out
              clearly in writing inside your quotation before you confirm.
            </p>
            <p className="text-[15px] leading-relaxed text-[#506072]">
              If your flight is cancelled, diverted, or rebooked onto a new number, contact GO CAB UK
              directly using the details sent with your booking confirmation.
            </p>
          </div>
        </section>

        {/* 9. Detailed FAQs */}
        <section className="grid grid-cols-1 items-start gap-8 border-t border-[#DCE3EA] pt-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
              Heathrow Airport Transfers FAQs
            </h2>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion items={airport.faqs} idPrefix={airport.slug} />
          </div>
        </section>

        {/* 10. Official Verified External Links */}
        <section className="border-t border-[#DCE3EA] pt-8">
          <h2 className="text-xl font-bold leading-snug tracking-tight text-[#10243A]">
            Official Heathrow &amp; UK Licensing Information
          </h2>
          <p className="mt-1.5 max-w-[70ch] text-sm text-[#506072]">
            Check live flight statuses, official terminal maps, and forecourt drop-off rules before
            travelling.
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 text-sm md:grid-cols-2">
            {[...officialReferences, GOV_UK_PHV_REFERENCES[0]].map((ref) => (
              <li key={ref.url} className="leading-relaxed">
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
                >
                  <span>{ref.label}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
                <span className="text-[#506072]"> — {ref.description}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 11. Internal Links to Other Airport Transfer Guides */}
        <section className="border-t border-[#DCE3EA] pt-8">
          <h2 className="text-xl font-bold leading-snug tracking-tight text-[#10243A]">
            Other UK Airport Transfer Guides
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {otherAirports.map((a) => (
              <li key={a.slug}>
                <Link
                  to={a.routePath}
                  className="text-[#506072] hover:text-[#0F7E69] underline-offset-4 hover:underline"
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
