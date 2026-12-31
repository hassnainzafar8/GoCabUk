import { useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqAccordion } from '../components/FaqAccordion';
import { FleetGrid } from '../components/FleetGrid';
import { SeoHead } from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { AIRPORT_OFFICIAL_REFERENCES } from '../data/externalReferences';
import { ROUTES } from '../data/routes';
import { SERVICES } from '../data/services';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link, useRouter } from '../router/RouterContext';
import type { AirportPageData, VehicleCategoryId } from '../types/booking';

export default function AirportDetailPage({ airport }: { airport: AirportPageData }) {
  const { navigate } = useRouter();
  const [selectedDestination, setSelectedDestination] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleCategoryId>('recommend');

  const otherAirports = AIRPORTS.filter((a) => a.slug !== airport.slug);
  const relatedRoutes = ROUTES.filter((r) => airport.relatedRouteSlugs?.includes(r.slug));
  const relatedServices = SERVICES.filter((s) => airport.relatedServiceSlugs?.includes(s.slug));
  const officialReferences = AIRPORT_OFFICIAL_REFERENCES[airport.slug] ?? [];
  const formId = `airport-form-${airport.slug}`;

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

  const canonicalUrl = `${SITE_CONFIG.domain}${airport.routePath}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: airport.h1,
        description: airport.metaDescription,
        url: canonicalUrl,
        provider: {
          '@type': 'Organization',
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`,
        },
        areaServed: {
          '@type': 'Airport',
          name: airport.name,
          iataCode: airport.iata,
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
          { '@type': 'ListItem', position: 3, name: airport.name, item: canonicalUrl },
        ],
      },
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
        ogImageAlt={`Private hire saloon car for pre-booked ${airport.name} (${airport.iata}) airport transfers`}
        jsonLd={jsonLd}
      />

      {/* Compact Hero with Prominent Pre-filled Booking Form */}
      <section className="bg-[var(--color-secondary-04)] border-b border-[var(--color-secondary-16)]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Airport Transfers', to: '/airport-transfers' },
              { label: `${airport.name} (${airport.iata})` },
            ]}
          />
          <p className="text-xs sm:text-sm font-semibold text-[var(--color-secondary)] tabular-nums">
            {airport.iata} · {airport.region}
          </p>
          <h1 className="mt-2 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
            {airport.h1}
          </h1>
          <p className="mt-2 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[var(--color-secondary-75)]">
            {airport.intro}
          </p>

          <div className="mt-6">
            <BookingForm
              id={formId}
              heading={`Request a ${airport.iata} Transfer Quote`}
              ctaLabel="Get My Quote"
              initialPickup={`${airport.name} (${airport.iata})`}
              initialDestination={selectedDestination}
              initialVehicle={selectedVehicle}
              heroMode
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12 space-y-12">
        {/* Pickup, Drop-Off & Road Access Information */}
        <section>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)]">
            {airport.name} Pickup &amp; Drop-Off Information
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="border-t border-[var(--color-secondary-24)] pt-4">
              <h3 className="text-base font-semibold text-[var(--color-secondary)]">Arrival Pickups</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">{airport.pickupInfo}</p>
            </div>
            <div className="border-t border-[var(--color-secondary-24)] pt-4">
              <h3 className="text-base font-semibold text-[var(--color-secondary)]">Departure Drop-Offs</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">{airport.dropoffInfo}</p>
            </div>
            <div className="border-t border-[var(--color-secondary-24)] pt-4">
              <h3 className="text-base font-semibold text-[var(--color-secondary)]">Motorway &amp; Road Access</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">{airport.roadAccess}</p>
            </div>
          </div>
        </section>

        {/* Terminal-by-Terminal Information */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          {airport.terminals.length >= 2 ? (
            <>
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)]">
                {airport.name} Terminal Guide
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[var(--color-secondary-75)] max-w-[68ch]">
                Include your airline or terminal number in your enquiry so the GO CAB UK team plans the
                correct car park and approach road for your journey.
              </p>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {airport.terminals.map((term) => (
                  <article
                    key={term.name}
                    className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6"
                  >
                    <h3 className="text-lg font-semibold text-[var(--color-secondary)]">{term.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                      <strong className="text-[var(--color-secondary)]">Pickup:</strong> {term.pickupNote}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                      <strong className="text-[var(--color-secondary)]">Drop-off:</strong> {term.dropoffNote}
                    </p>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                  {airport.name} Terminal Guide
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[var(--color-secondary-75)]">
                  Include your airline or terminal number in your enquiry so the GO CAB UK team plans the
                  correct car park and approach road for your journey.
                </p>
              </div>
              <div className="space-y-4 lg:col-span-8">
                {airport.terminals.map((term) => (
                  <article
                    key={term.name}
                    className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6"
                  >
                    <h3 className="text-lg font-semibold text-[var(--color-secondary)]">{term.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                      <strong className="text-[var(--color-secondary)]">Pickup:</strong> {term.pickupNote}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                      <strong className="text-[var(--color-secondary)]">Drop-off:</strong> {term.dropoffNote}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Airport-Specific Planning & Transport Guides (Batch 1+ expanded airports) */}
        {airport.guideSections && airport.guideSections.length > 0 && (
          <section className="space-y-8 border-t border-[var(--color-secondary-16)] pt-12">
            {airport.guideSections.map((sec, idx) => (
              <div
                key={sec.heading}
                className={`grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12 ${
                  idx > 0 ? 'border-t border-[var(--color-secondary-16)] pt-8' : ''
                }`}
              >
                <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
                  {sec.heading}
                </h2>
                <div className="space-y-4 lg:col-span-8">
                  {sec.paragraphs.map((p) => (
                    <p key={p.slice(0, 48)} className="text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
                      {p}
                    </p>
                  ))}
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-2 text-[15px] leading-relaxed text-[var(--color-secondary-75)] list-disc pl-6">
                      {sec.bullets.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Key Transfer Sections (e.g. Heathrow -> Central London, Gatwick, Other UK Destinations) */}
        <section>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)]">
            Key {airport.name} Transfer Routes
          </h2>
          <div
            className={`mt-6 grid grid-cols-1 gap-6 ${
              airport.keyTransfers.length >= 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2'
            }`}
          >
            {airport.keyTransfers.map((transfer) => (
              <article
                key={transfer.title}
                className="flex flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6"
              >
                <p className="text-xs font-medium text-[var(--color-secondary-75)] tabular-nums">
                  {transfer.distanceNote} · {transfer.corridor}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-[var(--color-secondary)]">{transfer.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                  {transfer.description}
                </p>
                <div className="mt-auto pt-4 flex flex-wrap items-center gap-4 text-sm">
                  <button
                    type="button"
                    onClick={() => jumpToBooking({ destination: transfer.destinationPrefill })}
                    className="inline-flex items-center gap-2 font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)] whitespace-nowrap"
                  >
                    Enquire for route <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  {transfer.routeSlug && (
                    <Link
                      to={`/routes/${transfer.routeSlug}`}
                      className="text-xs font-medium text-[var(--color-secondary-75)] hover:text-[var(--color-secondary)] underline underline-offset-4"
                    >
                      Route details
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Popular Destinations List */}
        <section>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)]">
            Popular Destinations from {airport.name}
          </h2>
          <p className="mt-2 text-sm text-[var(--color-secondary-75)]">
            Approximate road distances only. Every quote is prepared directly by GO CAB UK after
            checking availability across our own fleet for your postcode.
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-x-8 divide-y divide-[var(--color-secondary-16)] border-t border-b border-[var(--color-secondary-16)] sm:grid-cols-2">
            {airport.popularDestinations.map((dest) => (
              <li
                key={dest.name}
                className="flex items-center justify-between gap-4 py-4 text-sm"
              >
                <div className="min-w-0">
                  {dest.slug ? (
                    <Link
                      to={`/destinations/${dest.slug}`}
                      className="font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] underline-offset-4 hover:underline"
                    >
                      {dest.name}
                    </Link>
                  ) : (
                    <span className="font-semibold text-[var(--color-secondary)]">{dest.name}</span>
                  )}
                  <span className="block text-xs text-[var(--color-secondary-75)]">{dest.approximateNote}</span>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToBooking({ destination: dest.name })}
                  className="text-xs font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)] whitespace-nowrap shrink-0"
                >
                  Quote &rarr;
                </button>
              </li>
            ))}
          </ul>

          {relatedRoutes.length > 0 && (
            <p className="mt-4 text-sm text-[var(--color-secondary-75)]">
              Related route guides:{' '}
              {relatedRoutes.map((r, i) => (
                <span key={r.slug}>
                  {i > 0 && ' · '}
                  <Link
                    to={`/routes/${r.slug}`}
                    className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
                  >
                    {r.from} to {r.to}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </section>

        {/* Vehicle Categories & Passenger/Luggage Info */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)]">
            Vehicle Categories for {airport.name}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[var(--color-secondary-75)] max-w-[68ch]">
            GO CAB UK operates its own fleet with our own drivers for direct airport transfers.
            Choose your vehicle below to pre-fill your quote enquiry above.
          </p>
          <div className="mt-6">
            <FleetGrid
              onSelectVehicle={(vehicleId) =>
                jumpToBooking({ vehicle: vehicleId as VehicleCategoryId })
              }
            />
          </div>
          <p className="mt-4 text-sm text-[var(--color-secondary-75)]">
            <Link
              to="/our-fleet"
              className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
            >
              Choose Your Vehicle
            </Link>{' '}
            on our UK fleet page,{' '}
            <button
              type="button"
              onClick={() =>
                navigate(`/book?pickup=${encodeURIComponent(`${airport.name} (${airport.iata})`)}`)
              }
              className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] cursor-pointer"
            >
              Book Your Airport Transfer
            </button>{' '}
            for a written quotation, or{' '}
            <Link
              to="/contact-us"
              className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
            >
              Contact GO CAB UK
            </Link>{' '}
            directly.
          </p>
          {relatedServices.length > 0 && (
            <p className="mt-2 text-sm text-[var(--color-secondary-75)]">
              Relevant services:{' '}
              {relatedServices.map((s, i) => (
                <span key={s.slug}>
                  {i > 0 && ' · '}
                  <Link
                    to={`/services/${s.slug}`}
                    className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
                  >
                    {s.title}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </section>

        {/* FAQs */}
        <section className="grid grid-cols-1 items-start gap-8 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              {airport.name} Transfer FAQs
            </h2>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion items={airport.faqs} idPrefix={airport.slug} />
          </div>
        </section>

        {/* Official Airport Information (Verified External Sources) */}
        {officialReferences.length > 0 && (
          <section className="border-t border-[var(--color-secondary-16)] pt-8">
            <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)]">
              Official {airport.name} Information
            </h2>
            <p className="mt-2 max-w-[70ch] text-sm text-[var(--color-secondary-75)]">
              Check live flight updates, terminal maps, and official drop-off or parking charges
              directly with the airport before travelling.
            </p>
            <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 text-sm md:grid-cols-2">
              {officialReferences.map((ref) => (
                <li key={ref.url} className="leading-relaxed">
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
                  >
                    <span>{ref.label}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                  <span className="text-[var(--color-secondary-75)]"> — {ref.description}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Internal Links to All Other Airport Transfer Pages */}
        <section className="border-t border-[var(--color-secondary-16)] pt-8">
          <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)]">
            Other UK Airport Transfer Guides
          </h2>
          <p className="mt-2 text-sm text-[var(--color-secondary-75)] max-w-[68ch]">
            Our own fleet. Our own drivers. Direct airport transfers across the UK, with{' '}
            <Link
              to="/heathrow-airport-transfers/"
              className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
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
                  className="text-[var(--color-secondary-75)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] underline-offset-4 hover:underline"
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
