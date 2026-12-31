import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AIRPORTS } from '../data/airports';
import { HOMEPAGE_FAQS } from '../data/faqs';
import { SITE_CONFIG } from '../data/siteConfig';
import { BookingForm } from '../components/BookingForm';
import { FaqAccordion } from '../components/FaqAccordion';
import { FleetGrid } from '../components/FleetGrid';
import { buildOrganizationSchema, SeoHead } from '../components/SeoHead';
import { Link } from '../router/RouterContext';

// Lazy-load Three.js frosted glass cards strictly on homepage after first paint
const HeroGlassCanvas = lazy(() => import('../components/HeroGlassCanvas'));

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
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cta-focus-ring)] focus-visible:ring-offset-2';

function HeroGlassFallback() {
  return (
    <div aria-hidden="true" className="hero-glass-fallback">
      <div className="hero-glass-pane hero-glass-pane--1" />
      <div className="hero-glass-pane hero-glass-pane--2" />
      <div className="hero-glass-pane hero-glass-pane--3" />
    </div>
  );
}

export default function HomePage() {
  const [mountThreeHero, setMountThreeHero] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cancelled = false;
    const schedule = () => {
      if (!cancelled) setMountThreeHero(true);
    };

    const idleWin =
      typeof window !== 'undefined'
        ? (window as Window & {
            requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
            cancelIdleCallback?: (id: number) => void;
          })
        : null;

    if (idleWin?.requestIdleCallback) {
      const idleId = idleWin.requestIdleCallback(schedule, { timeout: 1200 });
      return () => {
        cancelled = true;
        idleWin.cancelIdleCallback?.(idleId);
      };
    }

    const timerId = window.setTimeout(schedule, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, []);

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

      {/* A. Hero Section with Lazy-Loaded 3D Frosted Glass Cards Behind Headline & Booking Area */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--surface-band)]">
        <HeroGlassFallback />
        {mountThreeHero && (
          <Suspense fallback={null}>
            <HeroGlassCanvas />
          </Suspense>
        )}

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="max-w-full">
            <h1 className="font-extrabold text-[var(--color-secondary)]">
              Affordable Heathrow and UK Airport Transfers
            </h1>
            <p className="mt-4 max-w-[65ch] text-[var(--text-muted)]">
              GO CAB UK provides affordable Heathrow and UK airport transfers with our own fleet
              and drivers. Tell us your journey and receive a written fixed-fare quote before you
              book.
            </p>
          </div>

          <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[var(--color-secondary)]">
            <li className="inline-flex items-center gap-2">
              <Check className="h-5 w-5 shrink-0 text-[var(--color-secondary)]" aria-hidden="true" />
              <span>Written quote before you confirm</span>
            </li>
            <li className="inline-flex items-center gap-2">
              <Check className="h-5 w-5 shrink-0 text-[var(--color-secondary)]" aria-hidden="true" />
              <span>Our own fleet and drivers</span>
            </li>
            <li className="inline-flex items-center gap-2">
              <Check className="h-5 w-5 shrink-0 text-[var(--color-secondary)]" aria-hidden="true" />
              <span>No payment taken on enquiry</span>
            </li>
          </ul>

          <div className="mt-8 scroll-mt-24">
            <BookingForm
              id="home-booking-form"
              heading="Get Your Fixed-Fare Quote"
              ctaLabel="Get My Quote"
              heroMode
            />
          </div>

          <div
            data-parallax="hero-media"
            className="mt-8 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)]"
          >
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
                className="aspect-[1200/670] max-h-[320px] w-full object-cover object-[center_58%]"
              />
            </picture>
          </div>
          <p className="mt-4 text-[var(--text-muted)]">
            Heathrow Airport transfers are our main focus, with private hire across England, Wales
            and Scotland.
          </p>
        </div>
      </section>

      {/* B. Heathrow Airport Transfers */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="max-w-3xl">
            <h2 className="text-[var(--color-secondary)]">Heathrow Airport Transfers</h2>
            <p className="mt-4 text-[var(--text-muted)]">
              Heathrow is the centre of what we do. Book a direct, door-to-door journey to catch
              your flight or to get home after landing, in a vehicle chosen for your passengers and
              luggage.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {HEATHROW_FEATURES.map((item) => (
              <div
                key={item.title}
                className="ui-card-tilt rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6"
              >
                <h3 className="text-[var(--color-secondary)]">{item.title}</h3>
                <p className="mt-2 text-[var(--text-muted)]">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <Link
              to="/heathrow-airport-transfers/"
              className={`ui-btn inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-accent)] bg-[var(--color-dominant)] px-6 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--surface-band)] hover:text-[var(--color-secondary)] sm:w-auto ${FOCUS_RING}`}
            >
              Read our Heathrow Airport transfers guide
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 border-t border-[var(--border-hairline)] pt-6">
            <h3 className="text-[var(--color-secondary)]">Popular Heathrow routes</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2">
              {POPULAR_HEATHROW_ROUTES.map((route) => (
                <Link
                  key={route.to}
                  to={route.to}
                  className={`ui-card-tilt group flex min-h-[48px] items-center justify-between gap-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 font-semibold text-[var(--color-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] ${FOCUS_RING}`}
                >
                  <span>{route.label}</span>
                  <ArrowRight
                    className="h-5 w-5 shrink-0 text-[var(--color-secondary)]"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <a
              href="#home-booking-form"
              className={`ui-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[var(--color-accent)] px-6 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] sm:w-auto ${FOCUS_RING}`}
            >
              Get a Heathrow quote
            </a>
          </div>
        </div>
      </section>

      {/* C. Airport Transfers Across the UK */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--surface-band)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="max-w-3xl">
            <h2 className="text-[var(--color-secondary)]">Airport Transfers Across the UK</h2>
            <p className="mt-4 text-[var(--text-muted)]">
              We also arrange transfers for these airports. Each guide covers pickup, terminal and
              road-access information.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {otherAirports.map((airport) => (
              <Link
                key={airport.slug}
                to={airport.routePath}
                className={`ui-card-tilt group flex min-h-[48px] flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 hover:border-[var(--color-accent)] ${FOCUS_RING}`}
              >
                <div>
                  <p className="text-[var(--text-muted)] tabular-nums">
                    {airport.iata} · {airport.region}
                  </p>
                  <h3 className="mt-2 text-[var(--color-secondary)] group-hover:underline group-hover:decoration-[var(--color-accent)] group-hover:decoration-2 group-hover:underline-offset-4">
                    {airport.name}
                  </h3>
                </div>
                <span className="mt-4 inline-flex items-center gap-2 font-semibold text-[var(--color-secondary)]">
                  {airport.name} transfers{' '}
                  <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              to="/airport-transfers"
              className={`nav-link-animated min-h-[48px] gap-2 font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              View all airport transfers{' '}
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/routes/gatwick-to-brighton"
              className={`nav-link-animated min-h-[48px] gap-2 font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              Gatwick Airport to Brighton{' '}
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* D. Why Choose GO CAB UK */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="max-w-3xl">
            <h2 className="text-[var(--color-secondary)]">Why Choose GO CAB UK</h2>
            <p className="mt-4 text-[var(--text-muted)]">
              A direct operator, not a broker.{' '}
              <Link
                to="/about-us"
                className={`inline-flex min-h-[48px] items-center font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
              >
                About GO CAB UK
              </Link>
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div
                key={item.title}
                className="ui-card-tilt rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6"
              >
                <h3 className="text-[var(--color-secondary)]">{item.title}</h3>
                <p className="mt-2 text-[var(--text-muted)]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Vehicles for Your Airport Journey */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--surface-band)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="max-w-3xl">
            <h2 className="text-[var(--color-secondary)]">Vehicles for Your Airport Journey</h2>
            <p className="mt-4 text-[var(--text-muted)]">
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
              className={`ui-btn inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-accent)] bg-[var(--color-dominant)] px-6 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--surface-band)] hover:text-[var(--color-secondary)] sm:w-auto ${FOCUS_RING}`}
            >
              Compare our fleet <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* F. How to Book Your Transfer */}
      <section className="bg-[var(--color-secondary)] text-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <h2 className="text-[var(--color-dominant)]">How to Book Your Transfer</h2>

          <ol className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <li key={item.step} className="border-t border-[var(--border-on-dark)] pt-4">
                <span className="font-bold text-[var(--color-dominant-75)] tabular-nums">
                  {item.step}.
                </span>
                <h3 className="mt-2 text-[var(--color-dominant)]">{item.title}</h3>
                <p className="mt-2 text-[var(--color-dominant-75)]">{item.description}</p>
              </li>
            ))}
          </ol>

          <div className="mt-8">
            <a
              href="#home-booking-form"
              className="ui-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[var(--color-accent)] px-6 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-dominant)] hover:text-[var(--color-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-dominant)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-secondary)] sm:w-auto"
            >
              Get My Quote
            </a>
          </div>
        </div>
      </section>

      {/* G. Private Hire Across England, Wales and Scotland */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="max-w-3xl">
            <h2 className="text-[var(--color-secondary)]">
              Private Hire Across England, Wales and Scotland
            </h2>
            <p className="mt-4 text-[var(--text-muted)]">
              Beyond the airports, we take enquiries for long-distance, city-to-city, family and
              business journeys. Send us your postcode and date and we will confirm availability
              before quoting.
            </p>
          </div>

          <ul className="mt-6 flex flex-wrap gap-4">
            {UK_PRIVATE_HIRE_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`ui-btn inline-flex min-h-[48px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-4 py-2 font-medium text-[var(--color-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] ${FOCUS_RING}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* I. Airport Transfer Questions */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--surface-band)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-[var(--color-secondary)]">Airport Transfer Questions</h2>
              <p className="mt-2 text-[var(--text-muted)]">
                Booking, airport pickups, luggage and changes.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Link
                  to="/cancellation-policy"
                  className={`nav-link-animated min-h-[48px] font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Cancellation Policy
                </Link>
                <Link
                  to="/contact-us"
                  className={`nav-link-animated min-h-[48px] font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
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
      <section className="bg-[var(--surface-canvas)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-[var(--color-secondary)]">Plan Your Airport Transfer</h2>
            <p className="mt-2 text-[var(--text-muted)]">
              Send your journey details and review your written quote before deciding.
            </p>
          </div>
          <div className="shrink-0">
            <a
              href="#home-booking-form"
              className={`ui-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[var(--color-accent)] px-6 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] sm:w-auto ${FOCUS_RING}`}
            >
              Get My Quote
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
