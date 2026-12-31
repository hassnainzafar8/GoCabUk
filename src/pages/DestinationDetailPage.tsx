import { ExternalLink } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  SeoHead,
} from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { ROUTES } from '../data/routes';
import { SERVICES } from '../data/services';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link, useRouter } from '../router/RouterContext';
import type { DestinationPageData } from '../types/booking';

export default function DestinationDetailPage({
  destination,
}: {
  destination: DestinationPageData;
}) {
  const { navigate } = useRouter();
  const nearbyAirports = AIRPORTS.filter((a) => destination.nearbyAirportSlugs.includes(a.slug));
  const explicitRouteSlugs = new Set(destination.relatedRouteSlugs ?? []);
  const relatedRoutes = ROUTES.filter(
    (r) =>
      r.relatedDestinationSlugs?.includes(destination.slug) || explicitRouteSlugs.has(r.slug)
  );
  const relatedServices = (destination.relatedServiceSlugs ?? [])
    .map((slug) => SERVICES.find((s) => s.slug === slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const hasGuideSections = Boolean(destination.guideSections && destination.guideSections.length > 0);
  const canonicalPath = `/destinations/${destination.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: destination.h1,
        description: destination.metaDescription,
        url: `${SITE_CONFIG.domain}${canonicalPath}`,
        provider: buildOrganizationSchema(),
        areaServed: { '@type': 'City', name: destination.city },
      },
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Destinations', path: '/destinations' },
        { name: destination.city, path: canonicalPath },
      ]),
      ...(destination.faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: destination.faqs.map((item) => ({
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
        title={destination.seoTitle}
        description={destination.metaDescription}
        canonicalPath={canonicalPath}
        jsonLd={jsonLd}
      />

      <section className="bg-[var(--color-secondary-04)] border-b border-[var(--color-secondary-16)]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Destinations', to: '/destinations' },
              { label: destination.city },
            ]}
          />
          <p className="text-xs sm:text-sm font-semibold text-[var(--color-secondary)]">{destination.region}</p>
          <h1 className="mt-2 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
            {destination.h1}
          </h1>
          <p className="mt-2 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[var(--color-secondary-75)]">
            {destination.intro}
          </p>

          <div className="mt-6">
            <BookingForm
              id={`dest-form-${destination.slug}`}
              heading={`Request a Quote in ${destination.city}`}
              ctaLabel="Get My Quote"
              initialPickup={destination.city}
              heroMode
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12 space-y-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
          <section className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6">
            <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
              {destination.city} Travel Notes
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
              {destination.travelContext}
            </p>
          </section>

          <section className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6">
            <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
              Common Journeys from {destination.city}
            </h2>
            <ul className="mt-4 space-y-2 text-[15px] text-[var(--color-secondary-92)] list-disc pl-6">
              {destination.commonJourneyTypes.map((j) => (
                <li key={j}>{j}</li>
              ))}
            </ul>
          </section>

          <section className={relatedRoutes.length === 0 ? 'md:col-span-2' : ''}>
            <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
              Airports Serving {destination.city}
            </h2>
            <ul
              className={`mt-4 border-t border-b border-[var(--color-secondary-16)] divide-y divide-[var(--color-secondary-16)] ${
                relatedRoutes.length === 0
                  ? 'grid grid-cols-1 gap-x-12 sm:grid-cols-2 lg:grid-cols-3'
                  : ''
              }`}
            >
              {nearbyAirports.map((a) => (
                <li key={a.slug} className="flex items-center justify-between gap-4 py-4 text-sm">
                  <Link
                    to={a.routePath}
                    className="font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)]"
                  >
                    {a.name} ({a.iata})
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/book?pickup=${encodeURIComponent(destination.city)}&destination=${encodeURIComponent(a.name)}`
                      )
                    }
                    className="text-xs font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Request quote &rarr;
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {relatedRoutes.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
                {destination.city} Route Guides
              </h2>
              <ul className="mt-4 divide-y divide-[var(--color-secondary-16)] border-t border-b border-[var(--color-secondary-16)]">
                {relatedRoutes.map((route) => (
                  <li key={route.slug} className="flex items-center justify-between gap-4 py-4 text-sm">
                    <Link
                      to={`/routes/${route.slug}`}
                      className="font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
                    >
                      {route.from} to {route.to}
                    </Link>
                    <span className="text-xs text-[var(--color-secondary-75)] shrink-0">
                      {route.approximateDistance}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {!hasGuideSections && (
          <section className="grid grid-cols-1 items-start gap-8 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-secondary)]">
                {destination.city} FAQs
              </h2>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={destination.faqs} idPrefix={destination.slug} />
            </div>
          </section>
        )}

        {hasGuideSections && (
          <div className="space-y-12 border-t border-[var(--color-secondary-16)] pt-12">
            {destination.guideSections!.map((sec, idx) => (
              <section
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
              </section>
            ))}

            <section className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6 sm:p-8">
              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
                <div className="space-y-4 lg:col-span-8">
                  <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                    How to Request a {destination.city} Written Quote
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--color-secondary-75)]">
                    GO CAB UK operates its own fleet and drivers. Every journey enquiry is reviewed
                    manually by our team—there is no instant automated price or obligation when you
                    submit a request.
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/book?pickup=${encodeURIComponent(destination.city)}`)
                      }
                      className="inline-flex items-center justify-center rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] transition-colors cursor-pointer"
                    >
                      Request a Journey Quote
                    </button>
                    <Link
                      to="/our-fleet"
                      className="inline-flex items-center justify-center rounded-md border border-[var(--color-secondary)] bg-[var(--color-dominant)] px-4 py-2 text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] transition-colors"
                    >
                      Choose Your Vehicle
                    </Link>
                    <Link
                      to="/contact-us"
                      className="inline-flex items-center justify-center text-sm font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] px-2 py-2"
                    >
                      Contact GO CAB UK
                    </Link>
                  </div>
                </div>
                <ol className="space-y-2 text-sm text-[var(--color-secondary-92)] list-decimal pl-6 lg:col-span-4">
                  <li>Provide your pickup address, destination, travel date, and time.</li>
                  <li>Select a suitable vehicle category for your passengers and luggage.</li>
                  <li>Request a written quotation directly from GO CAB UK.</li>
                  <li>Accept the quotation and receive your booking confirmation directly.</li>
                </ol>
              </div>
            </section>

            <section className="space-y-4 border-t border-[var(--color-secondary-16)] pt-8">
              <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
                Transfer &amp; Service Links for {destination.city}
              </h2>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {!destination.nearbyAirportSlugs.includes('heathrow-airport') && (
                  <Link
                    to="/heathrow-airport-transfers/"
                    className="font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
                  >
                    Heathrow Airport (LHR) Transfers
                  </Link>
                )}
                {nearbyAirports.map((a) => (
                  <Link
                    key={a.slug}
                    to={a.routePath}
                    className="font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
                  >
                    {a.name} ({a.iata}) Guide
                  </Link>
                ))}
                {relatedServices.map((s) => (
                  <Link
                    key={s.slug}
                    to={`/services/${s.slug}`}
                    className="font-medium text-[var(--color-secondary)] underline underline-offset-4 hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)]"
                  >
                    {s.title}
                  </Link>
                ))}
                {destination.includeCorporateLink && (
                  <Link
                    to="/corporate-travel"
                    className="font-medium text-[var(--color-secondary)] underline underline-offset-4 hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)]"
                  >
                    Corporate Travel &amp; Business Transfers
                  </Link>
                )}
                <Link
                  to="/our-fleet"
                  className="font-medium text-[var(--color-secondary)] underline underline-offset-4 hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)]"
                >
                  Saloon, Executive, Estate &amp; MPV Fleet
                </Link>
              </div>
            </section>

            <section className="grid grid-cols-1 items-start gap-8 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                  {destination.city} FAQs
                </h2>
              </div>
              <div className="lg:col-span-8">
                <FaqAccordion items={destination.faqs} idPrefix={destination.slug} />
              </div>
            </section>

            {destination.officialReferences && destination.officialReferences.length > 0 && (
              <section className="border-t border-[var(--color-secondary-16)] pt-8">
                <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)]">
                  Official {destination.city} Transport Information
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 text-sm md:grid-cols-2">
                  {destination.officialReferences.map((ref) => (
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
          </div>
        )}
      </div>
    </>
  );
}
