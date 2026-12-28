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
        title="Our Fleet – Saloon, Executive, Estate & MPV Categories | GO CAB UK"
        description="Compare GO CAB UK fleet vehicle categories: Saloon, Executive, Estate, MPV 6, MPV 7 Seater, and 8 Seater Minibus for direct UK airport transfers."
        canonicalPath="/our-fleet"
        ogImage={`${SITE_CONFIG.domain}/src/assets/images/fleet_saloon_1797707585281.jpg`}
        ogImageAlt="Dark blue saloon private hire vehicle representing the GO CAB UK fleet categories"
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Our Fleet' }]} />

        <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[#10243A] sm:text-4xl lg:text-[2.5rem]">
          Our Fleet Categories
        </h1>
        <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-[#506072]">
          GO CAB UK operates its own fleet of vehicles and drivers for direct airport transfers and
          private hire journeys across the UK. Choose the vehicle category suited to your passenger
          and luggage requirements before requesting a written quote.
        </p>

        <div className="mt-8">
          <FleetGrid headingLevel="h2" />
        </div>

        {/* Comparison Table */}
        <section className="mt-14 border-t border-[#DCE3EA] pt-10">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
            Capacity Comparison Guide
          </h2>
          <p className="mt-2 text-sm text-[#506072]">
            Luggage figures are for standard suitcases (23kg max). Mention pushchairs, wheelchairs,
            golf bags, or extra-large trunks inside your enquiry notes.
          </p>

          <div className="mt-5 overflow-x-auto rounded-lg border border-[#DCE3EA]">
            <table className="min-w-full divide-y divide-[#DCE3EA] text-left text-sm">
              <thead className="bg-[#F3F6F8] text-[#10243A]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Passenger &amp; Luggage Capacity</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Best For</th>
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

          <div className="mt-6">
            <Link
              to="/book"
              className="inline-flex items-center rounded-md bg-[#0F7E69] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0C6957] transition-colors"
            >
              Not sure which size? Request a recommendation
            </Link>
          </div>
        </section>

        <section className="mt-12 border-t border-[#DCE3EA] pt-10">
          <h2 className="text-xl font-bold leading-snug tracking-tight text-[#10243A]">
            Explore Related Transfer Guides
          </h2>
          <p className="mt-2 text-sm text-[#506072]">
            Travelling with children or extra luggage? See our{' '}
            <Link
              to="/services/family-airport-transfers"
              className="font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]"
            >
              family airport transfers guide
            </Link>{' '}
            or jump straight to a major UK airport page:
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {topAirports.map((a) => (
              <li key={a.slug}>
                <Link
                  to={a.routePath}
                  className="font-medium text-[#506072] hover:text-[#0F7E69] underline underline-offset-4"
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
