import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { buildBreadcrumbSchema, SeoHead } from '../components/SeoHead';
import { SERVICES } from '../data/services';
import { Link } from '../router/RouterContext';

const SERVICE_LINK_LABELS: Record<string, string> = {
  'airport-transfers': 'See booking process',
  'private-taxi-transfers': 'Explore private taxi transfers',
  'long-distance-transfers': 'Explore long-distance transfers',
  'city-to-city-transfers': 'Explore city-to-city transfers',
  'family-airport-transfers': 'Explore family airport transfers',
};

export default function ServicesHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Our Services', path: '/our-services' },
      ]),
    ],
  };

  return (
    <>
      <SeoHead
        title="UK Transfer Services: Airport, Taxi & Intercity | GO CAB UK"
        description="Explore GO CAB UK services: airport transfers, private taxi journeys, long-distance rides, city-to-city transfers, family MPVs and corporate cars."
        canonicalPath="/our-services"
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Our Services' }]} />

        <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
          Our Transfer Services
        </h1>
        <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
          Every journey booked with GO CAB UK is operated with our own fleet and quoted manually
          before confirmation, with Heathrow Airport transfers as our primary focus and coverage
          across the UK.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <article
              key={service.slug}
              className="flex flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6"
            >
              <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
                <Link to={`/services/${service.slug}`} className="hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)]">
                  {service.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                {service.shortDescription}
              </p>
              <div className="mt-auto pt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Link
                  to={`/services/${service.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)]"
                >
                  {SERVICE_LINK_LABELS[service.slug] ?? `Explore ${service.title.toLowerCase()}`}{' '}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {service.slug === 'airport-transfers' && (
                  <Link
                    to="/airport-transfers"
                    className="text-xs font-medium text-[var(--color-secondary-75)] hover:text-[var(--color-secondary)] underline underline-offset-4"
                  >
                    UK airport guides
                  </Link>
                )}
              </div>
            </article>
          ))}

          <article className="flex flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6">
            <h2 className="text-xl font-semibold text-[var(--color-secondary)]">
              <Link to="/corporate-travel" className="hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)]">
                Corporate Travel
              </Link>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
              Practical, affordable private hire enquiries for staff airport runs, visiting clients,
              and multi-city business schedules.
            </p>
            <div className="mt-auto pt-6">
              <Link
                to="/corporate-travel"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)]"
              >
                Explore Corporate Travel <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>

        <section className="mt-12 border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Choosing the Right Service for Your Journey
          </h2>
          <p className="mt-2 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[var(--color-secondary-75)]">
            All journeys are managed directly by GO CAB UK using our own fleet and drivers. Submit
            your pickup, destination, and luggage details to receive a clear written quotation
            before confirming.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6">
              <h3 className="text-base font-semibold text-[var(--color-secondary)]">
                Airport Transfers (Heathrow &amp; UK-Wide)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Our primary focus is{' '}
                <Link
                  to="/heathrow-airport-transfers/"
                  className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
                >
                  Heathrow Airport transfers
                </Link>{' '}
                across Terminals 2, 3, 4 and 5, alongside nine other major UK airports. Share your
                flight number and terminal so pickup car parks and approach roads are planned
                clearly in advance.
              </p>
            </div>

            <div className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6">
              <h3 className="text-base font-semibold text-[var(--color-secondary)]">
                Long-Distance &amp; Intercity Travel
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Skip multiple rail changes and platform transfers when travelling between airports,
                cities, hotels, or university accommodation. Motorway journeys can include short
                comfort stops on request—simply note your preference when enquiring.
              </p>
            </div>

            <div className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6">
              <h3 className="text-base font-semibold text-[var(--color-secondary)]">
                Family &amp; Group MPV Transfers
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Travelling with children, pushchairs, or extra checked suitcases? Choose from Estate,
                MPV 6, MPV 7 and 8 Seater Minibus categories on{' '}
                <Link
                  to="/our-fleet"
                  className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
                >
                  our fleet page
                </Link>{' '}
                so your whole group and luggage travel together in one direct vehicle.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/book"
              className="inline-flex items-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-accent-88)] transition-colors"
            >
              Request a Written Quote
            </Link>
            <Link
              to="/destinations"
              className="text-sm font-semibold text-[var(--color-secondary)] underline underline-offset-4 hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)]"
            >
              Browse UK destinations
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
