import { ArrowRight, Check } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  SeoHead,
} from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { DESTINATIONS } from '../data/destinations';
import { FLEET_CATEGORIES } from '../data/fleet';
import { ROUTES } from '../data/routes';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link, useRouter } from '../router/RouterContext';
import type { ServicePageData } from '../types/booking';

const CITY_TO_CITY_SLUGS = [
  'london',
  'manchester',
  'birmingham',
  'bristol',
  'oxford',
  'cambridge',
  'leeds',
  'edinburgh',
  'glasgow',
];

const FEATURED_AIRPORT_SLUGS = [
  'heathrow-airport',
  'gatwick-airport',
  'manchester-airport',
  'birmingham-airport',
  'edinburgh-airport',
];

export default function ServiceDetailPage({ service }: { service: ServicePageData }) {
  const { navigate } = useRouter();
  const recommendedFleet = FLEET_CATEGORIES.filter((v) =>
    service.suggestedVehicles.includes(v.id)
  );
  const featuredAirports = AIRPORTS.filter((a) => FEATURED_AIRPORT_SLUGS.includes(a.slug));
  const cityToCityDestinations = CITY_TO_CITY_SLUGS.map((slug) =>
    DESTINATIONS.find((d) => d.slug === slug)
  ).filter((d): d is NonNullable<typeof d> => Boolean(d));
  const canonicalPath = `/services/${service.slug}`;
  const serviceLabel =
    service.slug === 'airport-transfers' ? 'Airport Transfers' : service.title;
  const isFamilyService = service.slug === 'family-airport-transfers';
  const ogImage = isFamilyService
    ? `${SITE_CONFIG.domain}/src/assets/images/fleet_mpv7_1797707585476.jpg`
    : SITE_CONFIG.defaultOgImage;
  const ogImageAlt = isFamilyService
    ? 'Seven-seater MPV private hire vehicle suitable for UK family airport transfers and luggage'
    : service.slug === 'airport-transfers'
      ? 'Dark blue private hire saloon representing how GO CAB UK pre-booked airport transfers work'
      : `Private hire vehicle for GO CAB UK ${service.title.toLowerCase()}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: service.h1,
        description: service.metaDescription,
        url: `${SITE_CONFIG.domain}${canonicalPath}`,
        provider: buildOrganizationSchema(),
        areaServed: { '@type': 'Country', name: 'United Kingdom' },
      },
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Our Services', path: '/our-services' },
        { name: service.title, path: canonicalPath },
      ]),
      ...(service.faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: service.faqs.map((item) => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: { '@type': 'Answer', text: item.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <SeoHead
        title={service.seoTitle}
        description={service.metaDescription}
        canonicalPath={canonicalPath}
        ogImage={ogImage}
        ogImageAlt={ogImageAlt}
        jsonLd={jsonLd}
      />

      <section className="bg-[var(--color-secondary-04)] border-b border-[var(--color-secondary-16)]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Our Services', to: '/our-services' },
              { label: service.title },
            ]}
          />
          <h1 className="mt-2 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
            {service.h1}
          </h1>
          <p className="mt-2 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[var(--color-secondary-75)]">
            {service.intro}
          </p>

          <div className="mt-6">
            <BookingForm
              id={`service-form-${service.slug}`}
              heading={`Request a ${service.title} Quote`}
              ctaLabel="Get My Quote"
              heroMode
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12 space-y-12">
        {service.processSteps && service.processSteps.length > 0 && (
          <section>
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Step-by-Step {serviceLabel} Booking Process
            </h2>
            <ol
              className={`mt-6 grid grid-cols-1 gap-4 ${
                service.processSteps.length === 4
                  ? 'sm:grid-cols-2 lg:grid-cols-4'
                  : service.processSteps.length === 3
                    ? 'md:grid-cols-3'
                    : 'md:grid-cols-2'
              }`}
            >
              {service.processSteps.map((item) => (
                <li
                  key={item.step}
                  className="flex h-full flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6"
                >
                  <p className="text-xs font-semibold text-[var(--color-secondary)] tabular-nums">
                    Step {item.step}
                  </p>
                  <h3 className="mt-2 text-base font-semibold text-[var(--color-secondary)]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
          <section className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6">
            <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
              Who {serviceLabel} Suit
            </h2>
            <ul className="mt-4 space-y-2 text-[15px] text-[var(--color-secondary-92)]">
              {service.whoItSuits.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="h-4 w-4 shrink-0 text-[var(--color-secondary)] mt-1" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6">
            <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
              What to Expect from {serviceLabel}
            </h2>
            <ul className="mt-4 space-y-2 text-[15px] text-[var(--color-secondary-75)] list-disc pl-6">
              {service.includedHighlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Vehicle Options for {serviceLabel}
          </h2>
          <ul
            className={`mt-6 grid grid-cols-1 gap-4 text-sm ${
              recommendedFleet.length >= 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2'
            }`}
          >
            {recommendedFleet.map((v) => (
              <li
                key={v.id}
                className="flex h-full flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6 text-[var(--color-secondary-75)]"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/book?vehicle=${v.id}`)}
                  className="text-left text-base font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] cursor-pointer"
                >
                  {v.name}
                </button>
                <p className="mt-2 leading-relaxed">
                  {v.capacityNote ? v.capacityNote : `Up to ${v.maxPassengers} passengers`}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-[var(--color-secondary-75)]">
            Compare passenger and luggage capacities across all vehicle classes on{' '}
            <Link
              to="/our-fleet"
              className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
            >
              our fleet page
            </Link>
            .
          </p>
        </section>

        {service.slug === 'city-to-city-transfers' && (
          <section className="border-t border-[var(--color-secondary-16)] pt-12">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              UK Cities Covered
            </h2>
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
              Explore transfer notes and nearby airports for the major UK cities we connect:
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
              {cityToCityDestinations.map((dest) => (
                <li key={dest.slug}>
                  <Link
                    to={`/destinations/${dest.slug}`}
                    className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
                  >
                    {dest.city}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {service.slug === 'long-distance-transfers' && (
          <section className="border-t border-[var(--color-secondary-16)] pt-12">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Popular Long-Distance Route Guides
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-x-12 divide-y divide-[var(--color-secondary-16)] border-t border-b border-[var(--color-secondary-16)] text-sm sm:grid-cols-2">
              {ROUTES.map((route) => (
                <li
                  key={route.slug}
                  className="flex flex-wrap items-center justify-between gap-2 py-4"
                >
                  <Link
                    to={`/routes/${route.slug}`}
                    className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
                  >
                    {route.from} to {route.to}
                  </Link>
                  <span className="text-xs text-[var(--color-secondary-75)] tabular-nums">
                    {route.approximateDistance}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {service.slug === 'private-taxi-transfers' && (
          <section className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6">
            <h2 className="text-lg font-semibold text-[var(--color-secondary)]">Plan Your Private Taxi Journey</h2>
            <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
              Learn more about GO CAB UK and our own fleet on our{' '}
              <Link
                to="/about-us"
                className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
              >
                About Us
              </Link>{' '}
              page, browse coverage notes across{' '}
              <Link
                to="/destinations"
                className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
              >
                UK destinations
              </Link>
              , or open the{' '}
              <Link
                to="/book"
                className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
              >
                booking enquiry form
              </Link>{' '}
              to request a written quote.
            </p>
          </section>
        )}

        {service.hubLink && (
          <section className="flex flex-col gap-4 rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <div>
              <h2 className="text-lg font-semibold text-[var(--color-secondary)]">
                {service.hubLink.heading ?? 'Explore UK Airport Transfers'}
              </h2>
              {service.hubLink.description && (
                <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
                  {service.hubLink.description}
                </p>
              )}
            </div>
            <Link
              to={service.hubLink.to}
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4 whitespace-nowrap"
            >
              <span>{service.hubLink.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        )}

        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)]">
            Airport Guides for {serviceLabel}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-4 text-sm">
            {featuredAirports.map((a) => (
              <li key={a.slug}>
                <Link
                  to={a.routePath}
                  className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
                >
                  {a.name} transfers ({a.iata})
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid grid-cols-1 items-start gap-8 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              {serviceLabel} FAQs
            </h2>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion items={service.faqs} idPrefix={service.slug} />
          </div>
        </section>
      </div>
    </>
  );
}
