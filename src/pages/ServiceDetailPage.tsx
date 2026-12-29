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

      <section className="bg-[#F3F6F8] border-b border-[#DCE3EA]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Our Services', to: '/our-services' },
              { label: service.title },
            ]}
          />
          <h1 className="mt-1.5 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[#10243A] sm:text-4xl lg:text-[2.5rem]">
            {service.h1}
          </h1>
          <p className="mt-2.5 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#506072]">
            {service.intro}
          </p>

          <div className="mt-5">
            <BookingForm
              id={`service-form-${service.slug}`}
              heading={`Request a ${service.title} Quote`}
              ctaLabel="Get My Quote"
              heroMode
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12 space-y-12">
        {service.processSteps && service.processSteps.length > 0 && (
          <section>
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
              Step-by-Step {serviceLabel} Booking Process
            </h2>
            <ol
              className={`mt-5 grid grid-cols-1 gap-4 ${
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
                  className="flex h-full flex-col rounded-lg border border-[#DCE3EA] bg-white p-5"
                >
                  <p className="text-xs font-semibold text-[#0F7E69] tabular-nums">
                    Step {item.step}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold text-[#10243A]">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#506072]">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
          <section className="rounded-lg border border-[#DCE3EA] bg-white p-6">
            <h2 className="text-xl font-semibold text-[#10243A]">
              Who {serviceLabel} Suit
            </h2>
            <ul className="mt-3 space-y-2.5 text-[15px] text-[#202B38]">
              {service.whoItSuits.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#0F7E69] mt-1" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-[#DCE3EA] bg-white p-6">
            <h2 className="text-xl font-semibold text-[#10243A]">
              What to Expect from {serviceLabel}
            </h2>
            <ul className="mt-3 space-y-2.5 text-[15px] text-[#506072] list-disc pl-5">
              {service.includedHighlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="border-t border-[#DCE3EA] pt-10">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
            Vehicle Options for {serviceLabel}
          </h2>
          <ul
            className={`mt-5 grid grid-cols-1 gap-4 text-sm ${
              recommendedFleet.length >= 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2'
            }`}
          >
            {recommendedFleet.map((v) => (
              <li
                key={v.id}
                className="flex h-full flex-col rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-5 text-[#506072]"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/book?vehicle=${v.id}`)}
                  className="text-left text-base font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A] cursor-pointer"
                >
                  {v.name}
                </button>
                <p className="mt-2 leading-relaxed">
                  {v.capacityNote ? v.capacityNote : `Up to ${v.maxPassengers} passengers`}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-[#506072]">
            Compare passenger and luggage capacities across all vehicle classes on{' '}
            <Link
              to="/our-fleet"
              className="font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]"
            >
              our fleet page
            </Link>
            .
          </p>
        </section>

        {service.slug === 'city-to-city-transfers' && (
          <section className="border-t border-[#DCE3EA] pt-10">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
              UK Cities Covered
            </h2>
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#506072]">
              Explore transfer notes and nearby airports for the major UK cities we connect:
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
              {cityToCityDestinations.map((dest) => (
                <li key={dest.slug}>
                  <Link
                    to={`/destinations/${dest.slug}`}
                    className="font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]"
                  >
                    {dest.city}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {service.slug === 'long-distance-transfers' && (
          <section className="border-t border-[#DCE3EA] pt-10">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
              Popular Long-Distance Route Guides
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-x-10 divide-y divide-[#DCE3EA] border-t border-b border-[#DCE3EA] text-sm sm:grid-cols-2">
              {ROUTES.map((route) => (
                <li
                  key={route.slug}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <Link
                    to={`/routes/${route.slug}`}
                    className="font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]"
                  >
                    {route.from} to {route.to}
                  </Link>
                  <span className="text-xs text-[#506072] tabular-nums">
                    {route.approximateDistance}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {service.slug === 'private-taxi-transfers' && (
          <section className="rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-6">
            <h2 className="text-lg font-semibold text-[#10243A]">Plan Your Private Taxi Journey</h2>
            <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-[#506072]">
              Learn more about GO CAB UK and our own fleet on our{' '}
              <Link
                to="/about-us"
                className="font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]"
              >
                About Us
              </Link>{' '}
              page, browse coverage notes across{' '}
              <Link
                to="/destinations"
                className="font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]"
              >
                UK destinations
              </Link>
              , or open the{' '}
              <Link
                to="/book"
                className="font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]"
              >
                booking enquiry form
              </Link>{' '}
              to request a written quote.
            </p>
          </section>
        )}

        {service.hubLink && (
          <section className="flex flex-col gap-4 rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
            <div>
              <h2 className="text-lg font-semibold text-[#10243A]">
                {service.hubLink.heading ?? 'Explore UK Airport Transfers'}
              </h2>
              {service.hubLink.description && (
                <p className="mt-1.5 max-w-[70ch] text-sm leading-relaxed text-[#506072]">
                  {service.hubLink.description}
                </p>
              )}
            </div>
            <Link
              to={service.hubLink.to}
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4 whitespace-nowrap"
            >
              <span>{service.hubLink.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        )}

        <section className="border-t border-[#DCE3EA] pt-10">
          <h2 className="text-xl font-bold leading-snug tracking-tight text-[#10243A]">
            Airport Guides for {serviceLabel}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {featuredAirports.map((a) => (
              <li key={a.slug}>
                <Link
                  to={a.routePath}
                  className="font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]"
                >
                  {a.name} transfers ({a.iata})
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid grid-cols-1 items-start gap-8 border-t border-[#DCE3EA] pt-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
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
