import { ArrowRight, Check } from 'lucide-react';
import { AIRPORTS } from '../data/airports';
import { HOMEPAGE_FAQS } from '../data/faqs';
import { ROUTES } from '../data/routes';
import { SITE_CONFIG } from '../data/siteConfig';
import { BookingForm } from '../components/BookingForm';
import { FaqAccordion } from '../components/FaqAccordion';
import { FleetGrid } from '../components/FleetGrid';
import { buildOrganizationSchema, SeoHead } from '../components/SeoHead';
import { Link } from '../router/RouterContext';

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Competitive pricing',
    detail:
      'Straightforward per-vehicle quotations reviewed manually to keep airport and long-distance travel affordable.',
  },
  {
    title: 'Our own fleet',
    detail:
      'Direct transport operated with our own vehicles and drivers, giving you one point of contact throughout.',
  },
  {
    title: 'Easy online booking',
    detail:
      'Submit your pickup, return trip, passengers, and luggage in one clear enquiry form from mobile or desktop.',
  },
  {
    title: 'Direct customer service',
    detail:
      'Every enquiry and journey confirmation is managed directly by the GO CAB UK team with clear written communication.',
  },
  {
    title: 'Airport pickup assistance',
    detail:
      'Clear terminal car park and meeting point instructions are issued ahead of travel with every confirmed booking.',
  },
  {
    title: 'Flight number awareness',
    detail:
      'Include your flight number in your enquiry so our team can plan your airport pickup around your scheduled arrival.',
  },
  {
    title: 'Customer support',
    detail:
      'Direct email enquiry handling for journey questions, luggage advice, and return-trip updates before travel.',
  },
  {
    title: 'Heathrow focus & UK coverage',
    detail:
      'Heathrow Airport transfers are our main focus, alongside direct private hire journeys across England, Wales, and Scotland.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Enter your journey details',
    description:
      'Provide pickup, destination, travel dates, passenger count, and luggage details using our enquiry form.',
  },
  {
    step: '02',
    title: 'Receive your quotation',
    description:
      'Our team checks availability across our own fleet and sends a clear fixed-fare written quotation.',
  },
  {
    step: '03',
    title: 'Confirm your booking',
    description:
      'Review the terms, airport notes, and total price. Nothing is charged unless you choose to proceed.',
  },
  {
    step: '04',
    title: 'Receive driver and pickup information',
    description:
      'Once confirmed, GO CAB UK sends clear meeting instructions and direct pickup contact details.',
  },
  {
    step: '05',
    title: 'Enjoy your journey',
    description:
      'Travel directly door-to-door in a saloon, estate, or MPV from our fleet suited to your group.',
  },
];

export default function HomePage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationSchema(),
      {
        '@type': 'WebSite',
        name: SITE_CONFIG.brandName,
        url: `${SITE_CONFIG.domain}/`,
        description:
          'Direct UK airport transfer and private hire service operating our own fleet across the United Kingdom.',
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
        title="GO CAB UK – Affordable Airport Transfers Across the UK"
        description="Request affordable airport transfer and private hire quotes across the UK. GO CAB UK operates its own fleet, focusing on Heathrow Airport and UK-wide travel."
        canonicalPath="/"
        jsonLd={faqSchema}
      />

      {/* A. Compact Mobile-First Hero Section with Prominent Booking Form */}
      <section className="bg-[#F3F6F8] border-b border-[#DCE3EA]">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(1.75rem,3.4vw,2.65rem)] font-bold leading-[1.12] tracking-tight text-[#10243A]">
              Affordable Airport Transfers Across the UK
            </h1>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#506072]">
              Reliable private taxis, competitive fixed fares and convenient airport transfers
              wherever you need to travel.
            </p>
          </div>

          {/* B. Main Conversion Element — Immediately Below Heading & Supporting Text */}
          <div className="mt-4 sm:mt-5">
            <BookingForm
              id="home-booking-form"
              heading="Get Your Fixed-Fare Quote"
              ctaLabel="Get My Quote"
              heroMode
            />
          </div>

          {/* Compact Trust Strip */}
          <ul className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#202B38]">
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 shrink-0 text-[#0F7E69]" aria-hidden="true" />
              <span>Manual quote before you confirm</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 shrink-0 text-[#0F7E69]" aria-hidden="true" />
              <span>Our own fleet and drivers</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 shrink-0 text-[#0F7E69]" aria-hidden="true" />
              <span>No payment taken on enquiry</span>
            </li>
          </ul>

          {/* Compact Optimised AVIF / WebP Hero Image */}
          <div className="mt-4 overflow-hidden rounded-lg border border-[#DCE3EA] bg-white">
            <picture>
              <source
                type="image/avif"
                srcSet={`${SITE_CONFIG.heroImageAvifMobile} 720w, ${SITE_CONFIG.heroImageAvif} 1200w`}
                sizes="(max-width: 640px) 100vw, 1024px"
              />
              <source
                type="image/webp"
                srcSet={`${SITE_CONFIG.heroImageWebpMobile} 720w, ${SITE_CONFIG.heroImageWebp} 1200w`}
                sizes="(max-width: 640px) 100vw, 1024px"
              />
              <img
                src={SITE_CONFIG.heroImage}
                alt={SITE_CONFIG.heroImageAlt}
                width={1200}
                height={670}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-36 w-full object-cover object-[center_58%] sm:h-48 lg:h-52"
              />
            </picture>
          </div>
          <p className="mt-2 text-xs text-[#506072]">
            Our own fleet. Our own drivers. Direct airport transfers across the UK, with Heathrow
            Airport as our primary focus.
          </p>
        </div>
      </section>

      {/* C. Popular Airport Transfers */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#10243A]">
              Popular Airport Transfers
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#506072] max-w-[60ch]">
              Pickup, terminal, and road-access guides for ten major UK airports.
            </p>
          </div>
          <Link
            to="/airport-transfers"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap"
          >
            View all airports <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {AIRPORTS.map((airport) => (
            <Link
              key={airport.slug}
              to={airport.routePath}
              className="group flex flex-col justify-between rounded-lg border border-[#DCE3EA] bg-white p-4 hover:border-[#16A58A] hover:bg-[#F9FBFC] transition-colors"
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
                Transfer guide <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-7 border-t border-[#DCE3EA] pt-5">
          <p className="text-sm font-semibold text-[#10243A]">Common transfer routes</p>
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {ROUTES.map((route) => (
              <Link
                key={route.slug}
                to={`/routes/${route.slug}`}
                className="text-[#506072] hover:text-[#0F7E69] underline-offset-4 hover:underline"
              >
                {route.from} to {route.to}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* D. Why Choose GO CAB UK */}
      <section className="bg-[#F3F6F8] border-t border-b border-[#DCE3EA]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#10243A]">
            Why Choose GO CAB UK
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#506072] max-w-[65ch]">
            Straightforward pricing, practical vehicles from our own fleet, and direct service.{' '}
            <Link
              to="/about-us"
              className="font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]"
            >
              Learn more about GO CAB UK
            </Link>
            .
          </p>

          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div key={item.title} className="border-t border-[#CBD5E1] pt-3.5">
                <h3 className="text-base font-semibold text-[#10243A]">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#506072]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Our Fleet */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#10243A]">
              Our Fleet Categories
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#506072] max-w-[65ch]">
              Practical saloon, estate, and MPV vehicles from the GO CAB UK fleet for individuals,
              families, and groups.
            </p>
          </div>
          <Link
            to="/our-fleet"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap"
          >
            Compare vehicle specs <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6">
          <FleetGrid compact />
        </div>
      </section>

      {/* F. How It Works */}
      <section className="bg-[#10243A] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            How It Works
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#C7D3DF] max-w-[62ch]">
            A clear five-step enquiry process — review and approve your fare before committing.
          </p>

          <ol className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <li key={item.step} className="border-t border-white/25 pt-3.5">
                <span className="text-sm font-semibold text-[#4FE0C3] tabular-nums">
                  {item.step}.
                </span>
                <h3 className="mt-1 text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C7D3DF]">{item.description}</p>
              </li>
            ))}
          </ol>

          <div className="mt-7">
            <a
              href="#home-booking-form"
              className="inline-flex items-center rounded-md bg-[#0F7E69] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#16A58A] transition-colors whitespace-nowrap"
            >
              Get My Quote
            </a>
          </div>
        </div>
      </section>

      {/* G. Customer Reviews (Honest ready state — no invented testimonials) */}
      <section className="border-b border-[#DCE3EA] bg-[#F3F6F8]">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#10243A]">
              Customer Reviews
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#506072]">
              We only publish verified feedback from passengers who have completed a journey arranged
              through GO CAB UK. Genuine customer reviews will appear here as journeys are completed.
            </p>
            <p className="mt-2 text-sm text-[#506072]">
              Want to share genuine feedback?{' '}
              <Link
                to="/contact-us?type=feedback"
                className="font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]"
              >
                Contact us
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* H. FAQ Section */}
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#10243A]">
          Frequently Asked Questions
        </h2>
        <p className="mt-1.5 text-sm sm:text-base text-[#506072]">
          Answers about manual quotes, airport meeting points, luggage, flight delays, and
          cancellations.
        </p>

        <div className="mt-6">
          <FaqAccordion items={HOMEPAGE_FAQS} idPrefix="home-faq" />
        </div>
      </section>
    </>
  );
}
