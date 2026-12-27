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

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]">
          About GO CAB UK
        </h1>
        <p className="mt-3 text-lg font-medium text-[#0F7E69]">
          Affordable Rides. Across the UK.
        </p>

        <div className="mt-6 space-y-8 text-[15px] leading-relaxed text-[#202B38]">
          <section className="space-y-3 text-[#506072]">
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
          </section>

          <section className="border-t border-[#DCE3EA] pt-7">
            <h2 className="text-2xl font-semibold tracking-tight text-[#10243A]">
              Our Own Fleet. Our Own Service.
            </h2>
            <p className="mt-2.5 text-[#506072]">
              At GO CAB UK, we take pride in operating our own fleet and managing our transport
              services directly.
            </p>
            <p className="mt-2.5 text-[#506072]">
              Customers can choose from a range of practical vehicles to suit their journey:
            </p>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {VEHICLE_SUMMARY.map((vehicle) => (
                <li
                  key={vehicle.name}
                  className="rounded-lg border border-[#DCE3EA] bg-white px-4 py-3 text-sm"
                >
                  <h3 className="font-semibold text-[#10243A]">{vehicle.name}</h3>
                  <p className="mt-1 text-[#506072]">{vehicle.detail}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[#506072]">
              Our aim is to provide dependable transport, clear communication and a straightforward
              booking experience. Explore full passenger and luggage capacities on{' '}
              <Link
                to="/our-fleet"
                className="font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
              >
                our fleet page
              </Link>
              .
            </p>
          </section>

          <section className="border-t border-[#DCE3EA] pt-7">
            <h2 className="text-2xl font-semibold tracking-tight text-[#10243A]">
              Our Main Focus: Heathrow Airport Transfers
            </h2>
            <p className="mt-2.5 text-[#506072]">
              <Link
                to="/heathrow-airport-transfers/"
                className="font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
              >
                Heathrow Airport
              </Link>{' '}
              is a key focus of our services. We aim to make journeys to and from Heathrow simple,
              whether you are travelling for business, going on holiday or collecting family and
              friends.
            </p>
            <p className="mt-2.5 text-[#506072]">
              We also provide airport transfer services for other major UK airports, including{' '}
              {OTHER_AIRPORTS.map((airport, index) => (
                <span key={airport.to}>
                  {index > 0 && index < OTHER_AIRPORTS.length - 1 && ', '}
                  {index === OTHER_AIRPORTS.length - 1 && ' and '}
                  <Link
                    to={airport.to}
                    className="font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
                  >
                    {airport.name}
                  </Link>
                </span>
              ))}
              . Browse all guides on our{' '}
              <Link
                to="/airport-transfers"
                className="font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
              >
                UK airport transfers hub
              </Link>
              .
            </p>
          </section>

          <section className="border-t border-[#DCE3EA] pt-7">
            <h2 className="text-2xl font-semibold tracking-tight text-[#10243A]">
              Nationwide UK Coverage
            </h2>
            <p className="mt-2.5 text-[#506072]">
              GO CAB UK serves customers across England, Wales and Scotland.
            </p>
            <p className="mt-2.5 text-[#506072]">
              From airport transfers and city journeys to longer-distance private hire trips, we aim
              to provide practical transport solutions across the UK.
            </p>
            <p className="mt-2.5 text-[#506072]">
              Every enquiry is handled directly by our team. We provide a written quotation based on
              your journey, vehicle choice and travel requirements so you know the price before
              confirming your booking.
            </p>
          </section>

          <section className="border-t border-[#DCE3EA] pt-7">
            <h2 className="text-2xl font-semibold tracking-tight text-[#10243A]">
              Why Choose GO CAB UK?
            </h2>
            <ul className="mt-3 space-y-2 list-disc pl-5 text-[#506072]">
              {WHY_CHOOSE_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg bg-[#F3F6F8] border border-[#DCE3EA] p-6">
            <h2 className="text-xl font-semibold text-[#10243A]">
              Book Your Journey with GO CAB UK
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] text-[#506072]">
              Whether you need a Heathrow Airport transfer or transport anywhere across the UK,
              contact our team for a quotation.
            </p>
            <p className="mt-2 text-sm sm:text-[15px] text-[#506072]">
              Tell us your pickup location, destination, travel date, time and passenger
              requirements. We will help you choose a suitable vehicle and provide a quotation
              directly.
            </p>
            <p className="mt-3 text-sm font-semibold text-[#10243A]">
              GO CAB UK — Affordable Rides. Across the UK.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/book"
                className="rounded-md bg-[#0F7E69] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0C6957] transition-colors"
              >
                Request a Journey Quote
              </Link>
              <Link
                to="/contact-us"
                className="rounded-md bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3654] transition-colors"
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
