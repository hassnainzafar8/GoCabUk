import { ArrowRight, Check } from 'lucide-react';
import { AIRPORTS } from '../data/airports';
import { HOMEPAGE_FAQS } from '../data/faqs';
import { SITE_CONFIG } from '../data/siteConfig';
import { BookingForm } from '../components/BookingForm';
import { FaqAccordion } from '../components/FaqAccordion';
import { FleetGrid } from '../components/FleetGrid';
import { buildOrganizationSchema, SeoHead } from '../components/SeoHead';
import { Link } from '../router/RouterContext';

const PAGE_TITLE = 'Affordable Heathrow & UK Airport Transfers | GO CAB UK';
const PAGE_DESCRIPTION =
  'Affordable Heathrow and UK airport transfers with our own fleet and drivers. Request a written quote with no payment required to enquire.';

const HEATHROW_FEATURES = [
  {
    title: 'Travelling to Heathrow',
    detail:
      "Give us your pickup address, travel date and preferred pickup time. Allow for traffic and your airline's check-in deadline when choosing the time.",
  },
  {
    title: 'Arriving at Heathrow',
    detail:
      'Add your flight number so we can plan your collection around your scheduled arrival. Meeting point instructions are sent with your confirmed booking.',
  },
  {
    title: 'Terminals 2, 3, 4 and 5',
    detail:
      'Tell us your terminal in the flight number or extra notes field. Pickup arrangements differ between terminals, so we confirm yours in writing.',
  },
];

const POPULAR_HEATHROW_ROUTES = [
  { label: 'Heathrow Airport to Central London', to: '/routes/heathrow-to-central-london' },
  { label: 'Heathrow Airport to Gatwick Airport', to: '/routes/heathrow-to-gatwick' },
  { label: 'Gatwick Airport to Heathrow Airport', to: '/routes/gatwick-to-heathrow' },
  { label: 'Heathrow Airport to Manchester', to: '/routes/heathrow-to-manchester' },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Our own fleet and drivers',
    detail: 'You deal with one company from your enquiry to the end of your journey.',
  },
  {
    title: 'Affordable, clear quotes',
    detail:
      'Each enquiry is reviewed by our team, who send a written per-vehicle fare before you commit.',
  },
  {
    title: 'Pickup details in writing',
    detail: 'Confirmed bookings include meeting point instructions and pickup contact details.',
  },
  {
    title: 'Direct email support',
    detail: 'Contact our team about luggage, return trips or changes to your journey.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Send your journey details',
    description: 'Enter your pickup, destination, date, time, passengers and luggage.',
  },
  {
    step: '02',
    title: 'Receive your written quote',
    description: 'We check availability and send a fixed fare.',
  },
  {
    step: '03',
    title: 'Confirm if you are happy',
    description: 'Nothing is charged unless you choose to proceed.',
  },
  {
    step: '04',
    title: 'Travel door-to-door',
    description: 'We send pickup instructions, then drive you to your destination.',
  },
];

const UK_PRIVATE_HIRE_LINKS = [
  { label: 'Our private hire services', to: '/our-services' },
  { label: 'Corporate travel', to: '/corporate-travel' },
  { label: 'Transfers to London', to: '/destinations/london' },
  { label: 'Transfers to Oxford', to: '/destinations/oxford' },
  { label: 'Transfers to Cambridge', to: '/destinations/cambridge' },
  { label: 'Transfers to Birmingham', to: '/destinations/birmingham' },
  { label: 'Transfers to Manchester', to: '/destinations/manchester' },
  { label: 'Transfers to Cardiff', to: '/destinations/cardiff' },
  { label: 'Transfers to Edinburgh', to: '/destinations/edinburgh' },
  { label: 'All destinations', to: '/destinations' },
];

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F7E69] focus-visible:ring-offset-2';

export default function HomePage() {
  const otherAirports = AIRPORTS.filter((a) => a.slug !== 'heathrow-airport');
  const orgSchema = buildOrganizationSchema();
  const baseUrl = `${SITE_CONFIG.domain}/`;
  const orgId = `${baseUrl}#organization`;
  const websiteId = `${baseUrl}#website`;
  const webpageId = `${baseUrl}#webpage`;
  const serviceId = `${baseUrl}#airport-transfers`;

  const homeSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: SITE_CONFIG.brandName,
        url: baseUrl,
        description: orgSchema.description,
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: SITE_CONFIG.brandName,
        url: baseUrl,
        publisher: { '@id': orgId },
      },
      {
        '@type': 'WebPage',
        '@id': webpageId,
        url: baseUrl,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        isPartOf: { '@id': websiteId },
        about: { '@id': orgId },
        inLanguage: 'en-GB',
      },
      {
        '@type': 'Service',
        '@id': serviceId,
        name: 'Heathrow and UK airport transfers',
        serviceType: 'Airport transfer',
        provider: { '@id': orgId },
        areaServed: ['England', 'Wales', 'Scotland'],
      },
      {
        '@type': 'FAQPage',
        mainEntity: HOMEPAGE_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        canonicalPath="/"
        jsonLd={homeSchema}
      />

      {/* A. Hero Section */}
      <section className="border-b border-[#DCE3EA] bg-[#F3F6F8]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="max-w-3xl">
            <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[#10243A] sm:text-4xl lg:text-[2.5rem]">
              Affordable Heathrow and UK Airport Transfers
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#506072] sm:text-base">
              GO CAB UK provides affordable Heathrow and UK airport transfers with our own fleet
              and drivers. Tell us your journey and receive a written fixed-fare quote before you
              book.
            </p>
          </div>

          <ul className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#202B38] sm:text-sm">
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 shrink-0 text-[#0F7E69]" aria-hidden="true" />
              <span>Written quote before you confirm</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 shrink-0 text-[#0F7E69]" aria-hidden="true" />
              <span>Our own fleet and drivers</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 shrink-0 text-[#0F7E69]" aria-hidden="true" />
              <span>No payment taken on enquiry</span>
            </li>
          </ul>

          <div className="mt-6 scroll-mt-20 [&_[id=home-booking-form]]:scroll-mt-20">
            <BookingForm
              id="home-booking-form"
              heading="Get Your Fixed-Fare Quote"
              ctaLabel="Get My Quote"
              heroMode
            />
          </div>

          <div className="mt-6 overflow-hidden rounded-lg border border-[#DCE3EA] bg-white">
            <picture>
              <source
                type="image/avif"
                srcSet={`${SITE_CONFIG.heroImageAvifSmall} 480w, ${SITE_CONFIG.heroImageAvifMobile} 720w, ${SITE_CONFIG.heroImageAvif} 1200w`}
                sizes="(max-width: 640px) 100vw, 1024px"
              />
              <source
                type="image/webp"
                srcSet={`${SITE_CONFIG.heroImageWebpSmall} 480w, ${SITE_CONFIG.heroImageWebpMobile} 720w, ${SITE_CONFIG.heroImageWebp} 1200w`}
                sizes="(max-width: 640px) 100vw, 1024px"
              />
              <img
                src={SITE_CONFIG.heroImage}
                alt={SITE_CONFIG.heroImageAlt}
                    title={SITE_CONFIG.heroImageAlt}
                width={1200}
                height={670}
                fetchPriority="high"
                decoding="sync"
                referrerPolicy="no-referrer"
                className="h-36 w-full object-cover object-[center_58%] sm:h-48 lg:h-52"
              />
            </picture>
          </div>
          <p className="mt-2.5 text-xs text-[#506072] sm:text-sm">
            Heathrow Airport transfers are our main focus, with private hire across England, Wales
            and Scotland.
          </p>
        </div>
      </section>

      {/* B. Heathrow Airport Transfers */}
      <section className="border-b border-[#DCE3EA] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="max-w-3xl">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
              Heathrow Airport Transfers
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#506072] sm:text-base">
              Heathrow is the centre of what we do. Book a direct, door-to-door journey to catch
              your flight or to get home after landing, in a vehicle chosen for your passengers and
              luggage.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {HEATHROW_FEATURES.map((item) => (
              <div
                key={item.title}
                className="rounded-lg border border-[#DCE3EA] bg-white p-5"
              >
                <h3 className="text-base font-semibold text-[#10243A]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#506072]">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <Link
              to="/heathrow-airport-transfers/"
              className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#0F7E69] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F7E69] transition-colors hover:bg-[#F3F6F8] hover:text-[#10243A] sm:w-auto ${FOCUS_RING}`}
            >
              Read our Heathrow Airport transfers guide
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 border-t border-[#DCE3EA] pt-6">
            <h3 className="text-lg font-semibold text-[#10243A]">Popular Heathrow routes</h3>
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {POPULAR_HEATHROW_ROUTES.map((route) => (
                <Link
                  key={route.to}
                  to={route.to}
                  className={`group flex min-h-[44px] items-center justify-between gap-3 rounded-lg border border-[#DCE3EA] bg-white p-4 text-sm font-semibold text-[#10243A] transition-colors hover:border-[#0F7E69] hover:text-[#0F7E69] ${FOCUS_RING}`}
                >
                  <span>{route.label}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#0F7E69]"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <a
              href="#home-booking-form"
              className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0F7E69] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#10243A] sm:w-auto ${FOCUS_RING}`}
            >
              Get a Heathrow quote
            </a>
          </div>
        </div>
      </section>

      {/* C. Airport Transfers Across the UK */}
      <section className="border-b border-[#DCE3EA] bg-[#F3F6F8]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="max-w-3xl">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
              Airport Transfers Across the UK
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#506072] sm:text-base">
              We also arrange transfers for these airports. Each guide covers pickup, terminal and
              road-access information.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {otherAirports.map((airport) => (
              <Link
                key={airport.slug}
                to={airport.routePath}
                className={`group flex min-h-[44px] flex-col justify-between rounded-lg border border-[#DCE3EA] bg-white p-4 transition-colors hover:border-[#0F7E69] ${FOCUS_RING}`}
              >
                <div>
                  <p className="text-xs font-medium text-[#506072] tabular-nums">
                    {airport.iata} · {airport.region}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-[#10243A] group-hover:text-[#0F7E69]">
                    {airport.name}
                  </h3>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F7E69]">
                  {airport.name} transfers{' '}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              to="/airport-transfers"
              className={`inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0F7E69] underline-offset-4 hover:text-[#10243A] hover:underline ${FOCUS_RING}`}
            >
              View all airport transfers{' '}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/routes/gatwick-to-brighton"
              className={`inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0F7E69] underline-offset-4 hover:text-[#10243A] hover:underline ${FOCUS_RING}`}
            >
              Gatwick Airport to Brighton{' '}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* D. Why Choose GO CAB UK */}
      <section className="border-b border-[#DCE3EA] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="max-w-3xl">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
              Why Choose GO CAB UK
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#506072] sm:text-base">
              A direct operator, not a broker.{' '}
              <Link
                to="/about-us"
                className={`inline-flex min-h-[44px] items-center font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A] ${FOCUS_RING}`}
              >
                About GO CAB UK
              </Link>
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-lg border border-[#DCE3EA] bg-white p-5"
              >
                <h3 className="text-base font-semibold text-[#10243A]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#506072]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Vehicles for Your Airport Journey */}
      <section className="border-b border-[#DCE3EA] bg-[#F3F6F8]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="max-w-3xl">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
              Vehicles for Your Airport Journey
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#506072] sm:text-base">
              Choose a saloon, executive, estate, MPV 6, MPV 7 or 8 seater minibus. Count every
              suitcase and hand bag, as luggage can matter as much as seats.
            </p>
          </div>

          <div className="mt-6">
            <FleetGrid compact />
          </div>

          <div className="mt-6">
            <Link
              to="/our-fleet"
              className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#0F7E69] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F7E69] transition-colors hover:bg-[#F3F6F8] hover:text-[#10243A] sm:w-auto ${FOCUS_RING}`}
            >
              Compare our fleet <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* F. How to Book Your Transfer */}
      <section className="bg-[#10243A] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-white sm:text-[1.75rem]">
            How to Book Your Transfer
          </h2>

          <ol className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <li key={item.step} className="border-t border-white/25 pt-3.5">
                <span className="text-sm font-semibold text-[#4FE0C3] tabular-nums">
                  {item.step}.
                </span>
                <h3 className="mt-1 text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C7D3DF]">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-7">
            <a
              href="#home-booking-form"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0F7E69] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16A58A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4FE0C3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10243A] sm:w-auto"
            >
              Get My Quote
            </a>
          </div>
        </div>
      </section>

      {/* G. Private Hire Across England, Wales and Scotland */}
      <section className="border-b border-[#DCE3EA] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="max-w-3xl">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
              Private Hire Across England, Wales and Scotland
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#506072] sm:text-base">
              Beyond the airports, we take enquiries for long-distance, city-to-city, family and
              business journeys. Send us your postcode and date and we will confirm availability
              before quoting.
            </p>
          </div>

          <ul className="mt-6 flex flex-wrap gap-2.5">
            {UK_PRIVATE_HIRE_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`inline-flex min-h-[44px] items-center rounded-lg border border-[#DCE3EA] bg-white px-4 py-2 text-sm font-medium text-[#10243A] transition-colors hover:border-[#0F7E69] hover:text-[#0F7E69] ${FOCUS_RING}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* I. Airport Transfer Questions */}
      <section className="border-b border-[#DCE3EA] bg-[#F3F6F8]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
                Airport Transfer Questions
              </h2>
              <p className="mt-2 text-sm text-[#506072] sm:text-base">
                Booking, airport pickups, luggage and changes.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Link
                  to="/cancellation-policy"
                  className={`inline-flex min-h-[44px] items-center text-sm font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A] ${FOCUS_RING}`}
                >
                  Cancellation Policy
                </Link>
                <Link
                  to="/contact-us"
                  className={`inline-flex min-h-[44px] items-center text-sm font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A] ${FOCUS_RING}`}
                >
                  Contact us
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={HOMEPAGE_FAQS} idPrefix="home-faq" />
            </div>
          </div>
        </div>
      </section>

      {/* J. Closing Call to Action */}
      <section className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-8 lg:py-14">
          <div className="max-w-2xl">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#10243A] sm:text-[1.75rem]">
              Plan Your Airport Transfer
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#506072] sm:text-base">
              Send your journey details and review your written quote before deciding.
            </p>
          </div>
          <div className="shrink-0">
            <a
              href="#home-booking-form"
              className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0F7E69] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#10243A] sm:w-auto ${FOCUS_RING}`}
            >
              Get My Quote
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
