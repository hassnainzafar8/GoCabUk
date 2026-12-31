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
import { DESTINATIONS } from '../data/destinations';
import { ROUTES } from '../data/routes';
import { SERVICES } from '../data/services';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';
import type { RoutePageData } from '../types/booking';

export default function RouteDetailPage({ route }: { route: RoutePageData }) {
  const reverseRoute = route.reverseRouteSlug
    ? ROUTES.find((r) => r.slug === route.reverseRouteSlug)
    : undefined;
  const relatedAirportSlugs =
    route.relatedAirportSlugs ?? (route.relatedAirportSlug ? [route.relatedAirportSlug] : []);
  const relatedAirports = relatedAirportSlugs
    .map((slug) => AIRPORTS.find((a) => a.slug === slug))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const relatedDestinations = (route.relatedDestinationSlugs ?? [])
    .map((slug) => DESTINATIONS.find((d) => d.slug === slug))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));
  const relatedServices = (route.relatedServiceSlugs ?? [])
    .map((slug) => SERVICES.find((s) => s.slug === slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const relatedRoutes = (route.relatedRouteSlugs ?? [])
    .filter((slug) => slug !== route.reverseRouteSlug && slug !== route.slug)
    .map((slug) => ROUTES.find((r) => r.slug === slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const canonicalPath = `/routes/${route.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: route.h1,
        description: route.metaDescription,
        url: `${SITE_CONFIG.domain}${canonicalPath}`,
        provider: buildOrganizationSchema(),
        areaServed: { '@type': 'Country', name: 'United Kingdom' },
      },
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Destinations', path: '/destinations' },
        { name: `${route.from} to ${route.to}`, path: canonicalPath },
      ]),
      ...(route.faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: route.faqs.map((item) => ({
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
        title={route.seoTitle}
        description={route.metaDescription}
        canonicalPath={canonicalPath}
        jsonLd={jsonLd}
      />

      <section className="bg-[var(--color-secondary-04)] border-b border-[var(--color-secondary-16)]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Destinations', to: '/destinations' },
              { label: `${route.from} to ${route.to}` },
            ]}
          />
          <p className="text-xs sm:text-sm font-semibold text-[var(--color-secondary)]">
            {route.approximateDistance} · {route.roadCorridor}
          </p>
          <h1 className="mt-2 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
            {route.h1}
          </h1>
          <p className="mt-2 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[var(--color-secondary-75)]">
            {route.intro}
          </p>

          <div className="mt-6">
            <BookingForm
              id={`route-form-${route.slug}`}
              heading={`Enquire: ${route.from} to ${route.to}`}
              ctaLabel="Get My Quote"
              initialPickup={route.from}
              initialDestination={route.to}
              heroMode
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12 space-y-12">
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
            {route.from} to {route.to} Planning Notes
          </h2>
          <ul className="space-y-2 text-[15px] leading-relaxed text-[var(--color-secondary-75)] list-disc pl-6 lg:col-span-8">
            {route.planningNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>

        {route.sections?.map((section) => (
          <section
            key={section.heading}
            className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-8 lg:grid-cols-12 lg:gap-12"
          >
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              {section.heading}
            </h2>
            <div className="space-y-4 lg:col-span-8">
              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 48)}
                  className="text-[15px] leading-relaxed text-[var(--color-secondary-75)]"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="space-y-2 text-[15px] leading-relaxed text-[var(--color-secondary-75)] list-disc pl-6">
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}

        <div className="grid grid-cols-1 gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <section className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6 lg:col-span-4">
            <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)]">
              {route.from} to {route.to} Quote Policy
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
              We do not display estimated or invented prices. Submit your travel date, passenger
              number, and suitcase count so our team can confirm availability across our own fleet
              and send a clear fixed-fare written quote. No payment is taken when you submit an
              enquiry.
            </p>
          </section>

          <section className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6 text-sm lg:col-span-8">
            <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)]">
              Related {route.from} to {route.to} Guides
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              {reverseRoute && (
                <Link
                  to={`/routes/${reverseRoute.slug}`}
                  className="text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 font-medium underline underline-offset-4 hover:text-[var(--color-secondary)]"
                >
                  Return route: {reverseRoute.from} to {reverseRoute.to}
                </Link>
              )}
              {relatedRoutes.map((relRoute) => (
                <Link
                  key={relRoute.slug}
                  to={`/routes/${relRoute.slug}`}
                  className="text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 font-medium underline underline-offset-4 hover:text-[var(--color-secondary)]"
                >
                  {relRoute.from} to {relRoute.to} route guide
                </Link>
              ))}
              {relatedAirports.map((airport) => (
                <Link
                  key={airport.slug}
                  to={airport.routePath}
                  className="text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 font-medium underline underline-offset-4 hover:text-[var(--color-secondary)]"
                >
                  {airport.name} ({airport.iata}) transfer guide
                </Link>
              ))}
              {relatedDestinations.map((dest) => (
                <Link
                  key={dest.slug}
                  to={`/destinations/${dest.slug}`}
                  className="text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 font-medium underline underline-offset-4 hover:text-[var(--color-secondary)]"
                >
                  {dest.city} private hire transfers
                </Link>
              ))}
              {route.includeDestinationsHubLink && (
                <Link
                  to="/destinations"
                  className="text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 font-medium underline underline-offset-4 hover:text-[var(--color-secondary)]"
                >
                  Browse UK destinations &amp; coverage guides
                </Link>
              )}
              {relatedServices.map((service) => (
                <Link
                  key={service.slug}
                  to={`/services/${service.slug}`}
                  className="text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 font-medium underline underline-offset-4 hover:text-[var(--color-secondary)]"
                >
                  {service.title}
                </Link>
              ))}
              <Link
                to="/our-fleet"
                className="text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 font-medium underline underline-offset-4 hover:text-[var(--color-secondary)]"
              >
                Compare saloon, executive, estate &amp; MPV vehicles for this route
              </Link>
            </div>
          </section>
        </div>

        <section className="grid grid-cols-1 items-start gap-8 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              {route.from} to {route.to} FAQs
            </h2>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion items={route.faqs} idPrefix={route.slug} />
          </div>
        </section>

        {route.officialReferences && route.officialReferences.length > 0 && (
          <section className="border-t border-[var(--color-secondary-16)] pt-8">
            <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)]">
              Official Road Information for {route.from} to {route.to}
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 text-sm md:grid-cols-2">
              {route.officialReferences.map((ref) => (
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
    </>
  );
}
