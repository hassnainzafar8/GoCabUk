import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { buildBreadcrumbSchema, SeoHead } from '../components/SeoHead';
import { DESTINATIONS } from '../data/destinations';
import { ROUTES } from '../data/routes';
import { Link } from '../router/RouterContext';

export default function DestinationsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Destinations', path: '/destinations' },
      ]),
    ],
  };

  return (
    <>
      <SeoHead
        title="UK Cities & Transfer Destinations | GO CAB UK"
        description="Direct private hire taxi and airport transfer guides for London, Manchester, Birmingham, Liverpool, Leeds, Bristol, Oxford, Cambridge, Edinburgh, and Glasgow."
        canonicalPath="/destinations"
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Destinations' }]} />

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]">
          UK Destinations &amp; Key Routes
        </h1>
        <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-[#506072]">
          We keep our destination pages concise and genuinely helpful. Availability for individual
          postcodes is checked directly across our own fleet for every enquiry.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DESTINATIONS.map((dest) => (
            <article
              key={dest.slug}
              className="flex flex-col rounded-lg border border-[#DCE3EA] bg-white p-5"
            >
              <p className="text-xs font-medium text-[#506072]">{dest.region}</p>
              <h2 className="mt-1.5 text-xl font-semibold text-[#10243A]">
                <Link to={`/destinations/${dest.slug}`} className="hover:text-[#0F7E69]">
                  {dest.city}
                </Link>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#506072]">{dest.intro}</p>
              <div className="mt-auto pt-4">
                <Link
                  to={`/destinations/${dest.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A]"
                >
                  Explore {dest.city} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <section className="mt-14 border-t border-[#DCE3EA] pt-10">
          <h2 className="text-2xl font-bold text-[#10243A]">Key Intercity &amp; Airport Routes</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ROUTES.map((route) => (
              <Link
                key={route.slug}
                to={`/routes/${route.slug}`}
                className="rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-5 hover:border-[#16A58A] transition-colors"
              >
                <h3 className="text-base font-semibold text-[#10243A]">
                  {route.from} to {route.to}
                </h3>
                <p className="mt-1.5 text-sm text-[#506072]">{route.approximateDistance}</p>
                <p className="mt-1 text-xs text-[#506072]">{route.roadCorridor}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
