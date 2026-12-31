import { Breadcrumbs } from '../components/Breadcrumbs';
import { FleetGrid } from '../components/FleetGrid';
import { buildBreadcrumbSchema, SeoHead } from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { FLEET_CATEGORIES } from '../data/fleet';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';

const TOP_AIRPORT_SLUGS = [
  'heathrow-airport',
  'gatwick-airport',
  'manchester-airport',
  'birmingham-airport',
  'edinburgh-airport',
];

export default function FleetPage() {
  const topAirports = AIRPORTS.filter((a) => TOP_AIRPORT_SLUGS.includes(a.slug));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Our Fleet', path: '/our-fleet' },
      ]),
    ],
  };

  return (
    <>
      <SeoHead
        title="Our Fleet: Saloon, Executive, Estate & MPV | GO CAB UK"
        description="Compare GO CAB UK fleet vehicle categories: Saloon, Executive, Estate, MPV 6, MPV 7 Seater, and 8 Seater Minibus for direct UK airport transfers."
        canonicalPath="/our-fleet"
        ogImage={`${SITE_CONFIG.domain}/src/assets/images/fleet_saloon_1797707585281.jpg`}
        ogImageAlt="Dark blue saloon private hire vehicle representing the GO CAB UK fleet categories"
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Our Fleet' }]} />

        <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
          Our Fleet Categories
        </h1>
        <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
          GO CAB UK operates its own fleet of vehicles and drivers for direct airport transfers and
          private hire journeys across the UK. Choose the vehicle category suited to your passenger
          and luggage requirements before requesting a written quote.
        </p>

        <div className="mt-8">
          <FleetGrid headingLevel="h2" />
        </div>

        {/* Comparison Table */}
        <section className="mt-12 border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Capacity Comparison Guide
          </h2>
          <p className="mt-2 text-sm text-[var(--color-secondary-75)]">
            Luggage figures are for standard suitcases (23kg max). Mention pushchairs, wheelchairs,
            golf bags, or extra-large trunks inside your enquiry notes.
          </p>

          <div className="mt-6 overflow-x-auto rounded-lg border border-[var(--color-secondary-16)]">
            <table className="min-w-full divide-y divide-[var(--color-secondary-16)] text-left text-sm">
              <thead className="bg-[var(--color-secondary-04)] text-[var(--color-secondary)]">
                <tr>
                  <th scope="col" className="px-4 py-4 font-semibold">Category</th>
                  <th scope="col" className="px-4 py-4 font-semibold">Passenger &amp; Luggage Capacity</th>
                  <th scope="col" className="px-4 py-4 font-semibold">Best For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
                {FLEET_CATEGORIES.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-4 font-semibold text-[var(--color-secondary)] whitespace-nowrap">
                      {v.name}
                    </td>
                    <td className="px-4 py-4 tabular-nums text-[var(--color-secondary-92)]">
                      {v.capacityNote ??
                        `Up to ${v.maxPassengers} passengers, ${v.maxSuitcases} suitcases and ${v.maxHandLuggage} hand bags.`}
                    </td>
                    <td className="px-4 py-4 text-[var(--color-secondary-75)]">{v.idealFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6">
            <Link
              to="/book"
              className="inline-flex items-center rounded-md bg-[var(--color-accent)] px-6 py-4 text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-accent-88)] transition-colors"
            >
              Not sure which size? Request a recommendation
            </Link>
          </div>
        </section>

        <section className="mt-12 border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)]">
            Explore Related Transfer Guides
          </h2>
          <p className="mt-2 text-sm text-[var(--color-secondary-75)]">
            Travelling with children or extra luggage? See our{' '}
            <Link
              to="/services/family-airport-transfers"
              className="font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)]"
            >
              family airport transfers guide
            </Link>{' '}
            or jump straight to a major UK airport page:
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {topAirports.map((a) => (
              <li key={a.slug}>
                <Link
                  to={a.routePath}
                  className="font-medium text-[var(--color-secondary-75)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] underline underline-offset-4"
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
