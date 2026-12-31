import { Breadcrumbs } from '../components/Breadcrumbs';
import { buildBreadcrumbSchema, buildOrganizationSchema, SeoHead } from '../components/SeoHead';
import { Link } from '../router/RouterContext';

const VEHICLE_SUMMARY = [
  {
    name: 'Saloon',
    detail:
      'Up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage.',
  },
  {
    name: 'Executive',
    detail:
      'Up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage.',
  },
  {
    name: 'Estate',
    detail: 'Up to 4 passengers plus 4 standard suitcases (23kg max).',
  },
  {
    name: 'MPV 6',
    detail:
      'Up to 5 passengers plus 5 standard suitcases (23kg max), or 6 passengers plus hand luggage.',
  },
  {
    name: 'MPV 7 Seater',
    detail: 'Up to 7 passengers, 5 suitcases and 4 hand bags (luggage space varies with all 7 seats used).',
  },
  {
    name: '8 Seater Minibus',
    detail: '8 passengers plus up to 8 standard suitcases (23kg max).',
  },
];

const OTHER_AIRPORTS = [
  { name: 'Gatwick', to: '/gatwick-airport-transfers/' },
  { name: 'London City', to: '/london-city-airport-transfers/' },
  { name: 'Luton', to: '/luton-airport-transfers/' },
  { name: 'Stansted', to: '/stansted-airport-transfers/' },
  { name: 'Bristol', to: '/bristol-airport-transfers/' },
  { name: 'Birmingham', to: '/birmingham-airport-transfers/' },
  { name: 'Edinburgh', to: '/edinburgh-airport-transfers/' },
  { name: 'Glasgow', to: '/glasgow-airport-transfers/' },
];

const WHY_CHOOSE_ITEMS = [
  'Our own fleet of vehicles.',
  'Direct bookings and customer communication.',
  'Airport transfers across the UK.',
  'A range of vehicle sizes for individuals, families and groups.',
  'Clear written quotations before booking confirmation.',
  'Practical and affordable transport solutions.',
  'A focus on reliable service and customer satisfaction.',
];

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationSchema(),
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'About Us', path: '/about-us' },
      ]),
    ],
  };

  return (
    <>
      <SeoHead
        title="About GO CAB UK | Our Fleet & UK Airport Transfers"
        description="Discover GO CAB UK, a direct UK airport transfer company with its own fleet. Affordable Heathrow Airport transfers and private hire services across the UK."
        canonicalPath="/about-us"
        ogImageAlt="GO CAB UK saloon vehicle from our own fleet for direct UK airport transfers"
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-12">
            <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
              About GO CAB UK
            </h1>
            <p className="mt-4 text-lg font-medium text-[var(--color-secondary)]">
              Affordable Rides. Across the UK.
            </p>
          </div>
          <div className="space-y-4 text-[15px] leading-relaxed text-[var(--color-secondary-75)] lg:col-span-12">
            <p>
              GO CAB UK is a UK-based airport transfer and private hire transport company operating
              its own fleet of vehicles and providing direct transport services to customers across
              the United Kingdom.
            </p>
            <p>
              We believe airport travel should be straightforward, comfortable and affordable.
              Whether you need a transfer to Heathrow Airport, a journey between UK cities or
              transport to another major airport, our team is here to make your journey easier.
            </p>
            <p>
              With our own fleet and professional drivers, customers deal directly with GO CAB UK
              from their initial enquiry through to journey confirmation.
            </p>
          </div>
        </div>

        <div className="mt-12 space-y-12 text-[15px] leading-relaxed text-[var(--color-secondary-92)]">

          <section className="border-t border-[var(--color-secondary-16)] pt-12">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Our Own Fleet. Our Own Service.
            </h2>
            <div className="mt-2 max-w-[75ch] space-y-2 text-[var(--color-secondary-75)]">
              <p>
                At GO CAB UK, we take pride in operating our own fleet and managing our transport
                services directly.
              </p>
              <p>
                Customers can choose from a range of practical vehicles to suit their journey:
              </p>
            </div>
            <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {VEHICLE_SUMMARY.map((vehicle) => (
                <li
                  key={vehicle.name}
                  className="flex h-full flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] px-6 py-4 text-sm"
                >
                  <h3 className="font-semibold text-[var(--color-secondary)]">{vehicle.name}</h3>
                  <p className="mt-2 text-[var(--color-secondary-75)]">{vehicle.detail}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-[75ch] text-[var(--color-secondary-75)]">
              Our aim is to provide dependable transport, clear communication and a straightforward
              booking experience. Explore full passenger and luggage capacities on{' '}
              <Link
                to="/our-fleet"
                className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
              >
                our fleet page
              </Link>
              .
            </p>
          </section>

          <div className="grid grid-cols-1 gap-12 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-2 lg:gap-12">
            <section>
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Our Main Focus: Heathrow Airport Transfers
              </h2>
              <p className="mt-2 text-[var(--color-secondary-75)]">
                <Link
                  to="/heathrow-airport-transfers/"
                  className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
                >
                  Heathrow Airport
                </Link>{' '}
                is a key focus of our services. We aim to make journeys to and from Heathrow simple,
                whether you are travelling for business, going on holiday or collecting family and
                friends.
              </p>
              <p className="mt-2 text-[var(--color-secondary-75)]">
                We also provide airport transfer services for other major UK airports, including{' '}
                {OTHER_AIRPORTS.map((airport, index) => (
                  <span key={airport.to}>
                    {index > 0 && index < OTHER_AIRPORTS.length - 1 && ', '}
                    {index === OTHER_AIRPORTS.length - 1 && ' and '}
                    <Link
                      to={airport.to}
                      className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
                    >
                      {airport.name}
                    </Link>
                  </span>
                ))}
                . Browse all guides on our{' '}
                <Link
                  to="/airport-transfers"
                  className="font-medium text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
                >
                  UK airport transfers hub
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Nationwide UK Coverage
              </h2>
              <div className="mt-2 space-y-2 text-[var(--color-secondary-75)]">
                <p>GO CAB UK serves customers across England, Wales and Scotland.</p>
                <p>
                  From airport transfers and city journeys to longer-distance private hire trips, we
                  aim to provide practical transport solutions across the UK.
                </p>
                <p>
                  Every enquiry is handled directly by our team. We provide a written quotation based
                  on your journey, vehicle choice and travel requirements so you know the price
                  before confirming your booking.
                </p>
              </div>
            </section>
          </div>

          <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
              Why Choose GO CAB UK?
            </h2>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-2 list-disc pl-6 text-[var(--color-secondary-75)] sm:grid-cols-2 lg:col-span-8">
              {WHY_CHOOSE_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-6 rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <div className="max-w-2xl">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Book Your Journey with GO CAB UK
              </h2>
              <p className="mt-2 text-sm sm:text-[15px] text-[var(--color-secondary-75)]">
                Whether you need a Heathrow Airport transfer or transport anywhere across the UK,
                contact our team for a quotation.
              </p>
              <p className="mt-2 text-sm sm:text-[15px] text-[var(--color-secondary-75)]">
                Tell us your pickup location, destination, travel date, time and passenger
                requirements. We will help you choose a suitable vehicle and provide a quotation
                directly.
              </p>
              <p className="mt-4 text-sm font-semibold text-[var(--color-secondary)]">
                GO CAB UK — Affordable Rides. Across the UK.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-4 sm:flex-row">
              <Link
                to="/book"
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-accent-88)] transition-colors"
              >
                Request a Journey Quote
              </Link>
              <Link
                to="/contact-us"
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--color-secondary)] px-6 py-2 text-sm font-semibold text-[var(--color-dominant)] hover:bg-[var(--color-secondary-92)] transition-colors"
              >
                Contact GO CAB UK
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
