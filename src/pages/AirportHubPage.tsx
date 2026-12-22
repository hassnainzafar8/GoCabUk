import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { buildBreadcrumbSchema, SeoHead } from '../components/SeoHead';
import { AIRPORTS } from '../data/airports';
import { ROUTES } from '../data/routes';
import { Link } from '../router/RouterContext';

const REGIONS = [
  'All Regions',
  'London & South East',
  'Midlands & North',
  'South West & Wales',
  'Scotland',
] as const;

export default function AirportHubPage() {
  const [selectedRegion, setSelectedRegion] = useState<string>('All Regions');

  const filtered =
    selectedRegion === 'All Regions'
      ? AIRPORTS
      : AIRPORTS.filter((a) => a.region === selectedRegion);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Airport Transfers', path: '/airport-transfers' },
      ]),
    ],
  };

  return (
    <>
      <SeoHead
        title="UK Airport Transfers Directory – 10 Major Airports | GO CAB UK"
        description="Pickup, drop-off, and road guides for Heathrow, Gatwick, Luton, Stansted, London City, Manchester, Birmingham, Bristol, Edinburgh, and Glasgow."
        canonicalPath="/airport-transfers"
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Airport Transfers' }]} />

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]">
          UK Airport Transfers
        </h1>
        <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-[#506072]">
          Select your airport below for terminal pickup arrangements, drop-off details, road
          corridors, and a pre-filled quotation enquiry form. Availability across our own fleet is
          confirmed individually on every enquiry.
        </p>
        <p className="mt-2 text-sm text-[#506072]">
          New to pre-booked transfers? Read{' '}
          <Link
            to="/services/airport-transfers"
            className="font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
          >
            how our airport transfer booking process works
          </Link>
          .
        </p>

        {/* Region Filter Tabs */}
        <div
          className="mt-7 flex flex-wrap gap-1 rounded-md bg-[#F3F6F8] p-1 w-fit"
          role="group"
          aria-label="Filter airports by UK region"
        >
          {REGIONS.map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`rounded px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                selectedRegion === region
                  ? 'bg-white text-[#10243A] font-semibold shadow-sm'
                  : 'text-[#506072] hover:text-[#10243A]'
              }`}
              aria-pressed={selectedRegion === region}
            >
              {region}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((airport) => (
            <article
              key={airport.slug}
              className="flex flex-col rounded-lg border border-[#DCE3EA] bg-white p-5"
            >
              <p className="text-xs font-medium text-[#506072] tabular-nums">
                {airport.iata} · {airport.region}
              </p>
              <h2 className="mt-1.5 text-xl font-semibold text-[#10243A]">
                <Link
                  to={airport.routePath}
                  className="hover:text-[#0F7E69]"
                >
                  {airport.name}
                </Link>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#506072]">
                {airport.cardExcerpt}
              </p>
              <div className="mt-auto pt-5 flex items-center justify-between gap-3">
                <Link
                  to={airport.routePath}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A]"
                >
                  View guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={`/book?pickup=${encodeURIComponent(`${airport.name} (${airport.iata})`)}`}
                  className="text-sm font-medium text-[#10243A] hover:text-[#0F7E69] underline underline-offset-4"
                >
                  Request quote
                </Link>
              </div>
            </article>
          ))}
        </div>

        <section className="mt-14 border-t border-[#DCE3EA] pt-10">
          <h2 className="text-2xl font-bold text-[#10243A]">Featured Airport Routes</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ROUTES.map((route) => (
              <Link
                key={route.slug}
                to={`/routes/${route.slug}`}
                className="rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-4 hover:border-[#16A58A] transition-colors"
              >
                <p className="text-base font-semibold text-[#10243A]">
                  {route.from} to {route.to}
                </p>
                <p className="mt-1 text-xs text-[#506072]">
                  {route.approximateDistance} · {route.roadCorridor}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
