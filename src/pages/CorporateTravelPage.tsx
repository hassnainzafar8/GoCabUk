import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { FLEET_CATEGORIES } from '../data/fleet';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link, useRouter } from '../router/RouterContext';
import type { VehicleCategoryId } from '../types/booking';

const PAGE_TITLE = 'Corporate Airport Transfers & Business Travel | GO CAB UK';
const PAGE_DESCRIPTION =
  'Corporate airport transfers and business travel from a direct UK operator, with our own fleet, written fixed-fare quotes, booking references and receipts.';
const CANONICAL_PATH = '/corporate-travel';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const HERO_IMAGE_ALT = 'Private hire saloon for corporate airport transfers outside a UK terminal';
const FORM_ID = 'quote-form';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';

const ENQUIRY_BRIEF_ITEMS = [
  'Company or organisation name',
  "Your own contact details, plus the passenger's",
  'Date, pick-up time and full addresses',
  'Flight number and terminal, if flying',
  'Number of passengers, suitcases and hand bags',
  'Extra stops and timings',
  'Your internal reference or cost code',
  'Any paperwork your finance team needs',
] as const;

const ENQUIRY_BRIEF_TEXT = ENQUIRY_BRIEF_ITEMS.map((item) => `- ${item}`).join('\n');

const QUOTE_STEPS = [
  {
    step: '1',
    title: 'Send the journey details.',
    body: 'Sending a request takes no payment.',
  },
  {
    step: '2',
    title: 'We review it.',
    body: 'Next, we check availability across our own vehicles and drivers.',
  },
  {
    step: '3',
    title: 'Receive a written quote.',
    body: 'It gives a fixed fare for the journey described.',
  },
  {
    step: '4',
    title: 'Approve and confirm.',
    body: 'The booking is only made once it has been confirmed.',
  },
] as const;

const CORPORATE_VEHICLE_COPY: Record<string, string> = {
  saloon:
    'Up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage. A practical choice for one to three travellers.',
  executive:
    'Up to 3 passengers plus 3 standard suitcases (23kg max), or 4 passengers plus hand luggage. Suited to client visits and business airport transfers.',
  estate:
    'Up to 4 passengers plus 4 standard suitcases (23kg max). Useful for longer trips or bulkier cases.',
  'mpv-6':
    'Up to 5 passengers plus 5 standard suitcases (23kg max), or 6 passengers plus hand luggage.',
  'mpv-7': 'Up to 7 passengers, 5 suitcases and 4 hand bags.',
  'mpv-8': '8 passengers plus up to 8 standard suitcases (23kg max).',
};

const CORPORATE_FAQS = [
  {
    question: 'Can I book for someone else?',
    answer:
      "Yes. Give us your contact details and the passenger's, so that both the arrangements and the journey are clear.",
  },
  {
    question: 'Do you offer a company credit account?',
    answer:
      'We quote journey by journey through this page. If you need credit terms or periodic billing, ask us first and do not assume they are available.',
  },
  {
    question: 'Are you a broker?',
    answer: 'No. We are a direct private-hire operator with our own fleet and drivers.',
  },
  {
    question: 'What happens if a meeting overruns?',
    answer:
      'Contact us as soon as you can. We will say what is possible and whether the change affects the price.',
  },
  {
    question: 'Can one vehicle collect people from different addresses?',
    answer:
      'Often it can be quoted that way. List every address, and we will confirm whether the route and vehicle are suitable.',
  },
  {
    question: 'Is this a chauffeur service?',
    answer: 'We offer practical private hire for work journeys rather than a luxury chauffeur experience.',
  },
] as const;

export default function CorporateTravelPage() {
  const { navigate } = useRouter();
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleCategoryId>('recommend');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const jumpToForm = (vehicle?: VehicleCategoryId) => {
    if (vehicle) setSelectedVehicle(vehicle);
    const formEl = document.getElementById(FORM_ID);
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const targetInput = document.getElementById(
        vehicle ? `${FORM_ID}-vehicle` : `${FORM_ID}-pickup`
      );
      if (targetInput) {
        window.setTimeout(() => targetInput.focus({ preventScroll: true }), 250);
      }
    }
  };

  const handleCopyBrief = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setCopyStatus('error');
      return;
    }
    try {
      await navigator.clipboard.writeText(ENQUIRY_BRIEF_TEXT);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 3500);
    } catch {
      setCopyStatus('error');
    }
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${CANONICAL_URL}#webpage`,
        url: CANONICAL_URL,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        inLanguage: 'en-GB',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
          { '@type': 'ListItem', position: 2, name: 'Corporate Travel', item: CANONICAL_URL },
        ],
      },
      {
        '@type': 'Service',
        name: 'Corporate airport transfers',
        serviceType: 'Private hire for business travel',
        provider: {
          '@type': 'Organization',
          '@id': `${SITE_CONFIG.domain}/#organization`,
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`,
        },
        areaServed: 'United Kingdom',
        audience: { '@type': 'BusinessAudience' },
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        canonicalPath={CANONICAL_PATH}
        ogImageAlt={HERO_IMAGE_ALT}
        jsonLd={jsonLd}
      />

      {/* Hero: H1, intro, two buttons + hero image left, quote form right */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Corporate Travel' }]} />

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-6">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
                Corporate Airport Transfers and Business Travel
              </h1>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-92)]">
                GO CAB UK provides corporate airport transfers and business journeys with its own
                fleet and drivers. You deal directly with the operator, so the people who quote your
                journey are the people who run it. Send us the details for a member of staff, a
                visiting client or a small team, and we will check availability before giving you a
                written fixed-fare quote.
              </p>

              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={`#${FORM_ID}`}
                  onClick={(e) => {
                    e.preventDefault();
                    jumpToForm();
                  }}
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                >
                  Request a Business Quote
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/contact-us?type=corporate')}
                  className={`inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-md border border-[var(--color-secondary)] bg-[var(--color-dominant)] px-4 py-2 text-center text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary-04)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                >
                  Send a corporate enquiry
                </button>
              </div>
            </div>

            <div
              id="corporate-booking-form"
              className="scroll-mt-20 lg:col-span-12"
            >
              <BookingForm
                id={FORM_ID}
                heading="Request a Business Journey Quote"
                ctaLabel="Request a Business Quote"
                initialVehicle={selectedVehicle}
                groupedLayout
                notesHelperText="Company name, extra stops, reference or paperwork needs"
              />
            </div>

            <div className="lg:col-span-12">
              <div className="overflow-hidden rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
                <picture>
                  <source
                    type="image/avif"
                    srcSet={`${SITE_CONFIG.heroImageAvifSmall} 480w, ${SITE_CONFIG.heroImageAvifMobile} 720w, ${SITE_CONFIG.heroImageAvif} 1200w`}
                    sizes="(max-width: 1023px) 100vw, 480px"
                  />
                  <source
                    type="image/webp"
                    srcSet={`${SITE_CONFIG.heroImageWebpSmall} 480w, ${SITE_CONFIG.heroImageWebpMobile} 720w, ${SITE_CONFIG.heroImageWebp} 1200w`}
                    sizes="(max-width: 1023px) 100vw, 480px"
                  />
                  <img
                    src={SITE_CONFIG.heroImage}
                    alt={HERO_IMAGE_ALT}
                    title={HERO_IMAGE_ALT}
                    width={1200}
                    height={670}
                    fetchPriority="high"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    className="aspect-[1200/670] w-full object-cover object-[center_58%]"
                  />
                </picture>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12 space-y-12">
        {/* Who Books */}
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
            Who Books Our Corporate Airport Transfers?
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
            This service is designed for the person who has to get somebody else to the right place.
            That might be an office manager arranging a director&apos;s early flight, a university
            department expecting a visiting academic, or a conference organiser with speakers
            arriving on the same day. Business owners can, of course, book for themselves too. You
            do not need an account to request a quote.
          </p>
        </section>

        {/* Corporate Airport Transfers for Staff and Visitors */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Corporate Airport Transfers for Staff and Visitors
          </h2>
          <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            Airport journeys are where details matter most. Therefore, please send the flight
            number, terminal and passenger&apos;s mobile number where you can.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">Arrivals</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                We offer meet and greet, and we track your flight. Airport pick-ups also include 50
                minutes of free waiting time. Tell us if your visitor has not travelled to the UK
                before, so that we can make the meeting instructions especially clear.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">Departures</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                For outbound flights, give us the address, flight time and number of bags. In
                addition, say when your colleague would like to reach the terminal. Road conditions
                vary, so a sensible margin is worth building into the schedule.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[var(--color-secondary)]">
                Airport transfers from Heathrow and beyond
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">
                <Link
                  to="/heathrow-airport-transfers/"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Heathrow Airport transfers
                </Link>{' '}
                are our main focus. We also cover{' '}
                <Link
                  to="/gatwick-airport-transfers/"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Gatwick
                </Link>
                ,{' '}
                <Link
                  to="/luton-airport-transfers/"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Luton
                </Link>
                ,{' '}
                <Link
                  to="/stansted-airport-transfers/"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Stansted
                </Link>
                ,{' '}
                <Link
                  to="/manchester-airport-transfers/"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Manchester
                </Link>
                ,{' '}
                <Link
                  to="/birmingham-airport-transfers/"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Birmingham
                </Link>{' '}
                and{' '}
                <Link
                  to="/bristol-airport-transfers/"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  Bristol
                </Link>
                . The{' '}
                <Link
                  to="/airport-transfers"
                  className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
                >
                  airport directory
                </Link>{' '}
                lists the rest, including London City, Edinburgh and Glasgow.
              </p>
            </div>
          </div>
        </section>

        {/* Journeys Between Offices, Hotels and Cities */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
            Journeys Between Offices, Hotels and Cities
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
            Not every work trip starts at an airport. You can request a car from your premises to a
            client meeting, from a hotel to an office, or between two cities. For instance, a direct
            journey may suit a project team carrying equipment to a site away from the station.
            However, rail is often quicker between central city stations, so compare both before
            deciding. Read more about{' '}
            <Link
              to="/services/city-to-city-transfers"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              city-to-city transfers
            </Link>{' '}
            and{' '}
            <Link
              to="/services/long-distance-transfers"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              long-distance journeys
            </Link>
            .
          </p>
        </section>

        {/* Multi-Stop Schedules, Meetings and Events */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
            Multi-Stop Schedules, Meetings and Events
          </h2>
          <div className="space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
            <p>
              If a day involves several addresses, list each stop, the time you expect to arrive and
              roughly how long you will be there. Enter the first pick-up and final destination in
              the quote form, then add the remaining stops under additional requirements.
            </p>
            <p>
              For a conference, send one schedule showing who arrives where and when. This helps us
              see whether passengers can share a vehicle or need separate journeys. Availability and
              price are confirmed for the schedule you send, so please tell us about changes as
              early as possible.
            </p>
          </div>
        </section>

        {/* Booking Airport Transfers: What to Send Us */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Booking Airport Transfers: What to Send Us
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
              Copy this short brief into your message and fill in what you know.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--color-secondary-75)]">
              On the quote form, add the company name, reference and paperwork needs under additional
              requirements.
            </p>
          </div>

          <div className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6 lg:col-span-8">
            <ul className="list-disc space-y-2 pl-6 text-sm leading-relaxed text-[var(--color-secondary-92)]">
              {ENQUIRY_BRIEF_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleCopyBrief}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-md border border-[var(--color-secondary)] bg-[var(--color-dominant)] px-4 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary-04)] motion-reduce:transition-none ${FOCUS_RING}`}
              >
                Copy brief
              </button>
              <span
                role="status"
                aria-live="polite"
                className={`text-sm font-medium ${
                  copyStatus === 'copied'
                    ? 'text-[var(--color-secondary)]'
                    : copyStatus === 'error'
                      ? 'text-[var(--state-error-text)]'
                      : 'sr-only'
                }`}
              >
                {copyStatus === 'copied'
                  ? 'Copied'
                  : copyStatus === 'error'
                    ? 'Could not copy automatically. Please select and copy the list above.'
                    : ''}
              </span>
            </div>
          </div>
        </section>

        {/* Quotes, Receipts and Expense Records */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Quotes, Receipts and Expense Records
          </h2>
          <ol className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {QUOTE_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--color-secondary)] text-sm font-bold text-[var(--color-dominant)] tabular-nums">
                  {item.step}
                </span>
                <p className="mt-4 text-base font-semibold text-[var(--color-secondary)]">{item.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)]">{item.body}</p>
              </li>
            ))}
          </ol>

          <p className="mt-6 max-w-[75ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            We provide booking references and receipts to help with expense claims. If your
            organisation requires something specific, such as a VAT invoice or a purchase order,
            raise it before confirming so that we can tell you whether it is possible. For
            cancellations, see our{' '}
            <Link
              to="/cancellation-policy"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              cancellation policy
            </Link>{' '}
            and{' '}
            <Link
              to="/terms-and-conditions"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              terms and conditions
            </Link>
            .
          </p>
        </section>

        {/* Arranging Regular Airport Transfers */}
        <section className="grid grid-cols-1 items-start gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem] lg:col-span-4">
            Arranging Regular Airport Transfers
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
            Do you book the same airport run every month? Send us the usual addresses, travel days
            and expected frequency through the{' '}
            <button
              type="button"
              onClick={() => navigate('/contact-us?type=corporate')}
              className={`inline cursor-pointer font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              corporate enquiry form
            </button>
            . We will then explain what we can arrange. Each journey is still subject to
            availability and confirmation.
          </p>
        </section>

        {/* Vehicles for Corporate Airport Transfers */}
        <section className="border-t border-[var(--color-secondary-16)] pt-12">
          <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
            Vehicles for Corporate Airport Transfers
          </h2>
          <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
            Capacity depends on luggage as much as people. Equipment cases, display stands and
            pushchairs should all be mentioned.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FLEET_CATEGORIES.map((vehicle) => {
              const failed = failedImages[vehicle.id];
              return (
                <article
                  key={vehicle.id}
                  className="flex h-full flex-col overflow-hidden rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-secondary-04)]">
                    {!failed ? (
                      <picture>
                        {vehicle.imageAvifSrc && (
                          <source type="image/avif" srcSet={vehicle.imageAvifSrc} />
                        )}
                        <source type="image/webp" srcSet={vehicle.imageWebpSrc} />
                        <img
                          src={vehicle.imageSrc}
                          alt={vehicle.imageAlt}
                          title={`${vehicle.name} — ${vehicle.shortLabel}`}
                          width={640}
                          height={478}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [vehicle.id]: true }))
                          }
                          className="h-full w-full object-cover"
                        />
                      </picture>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[var(--color-secondary-04)] px-4 text-center">
                        <span className="text-sm font-semibold text-[var(--color-secondary)]">{vehicle.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-semibold text-[var(--color-secondary)]">{vehicle.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary-75)] tabular-nums">
                      {CORPORATE_VEHICLE_COPY[vehicle.id]}
                    </p>
                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => jumpToForm(vehicle.id as VehicleCategoryId)}
                        className={`inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline-offset-4 hover:text-[var(--color-secondary)] hover:underline ${FOCUS_RING}`}
                      >
                        Select {vehicle.name} for quote
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-6 max-w-[70ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
            You can compare the categories on{' '}
            <Link
              to="/our-fleet"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              our fleet page
            </Link>
            . Meanwhile,{' '}
            <Link
              to="/our-services"
              className={`font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 hover:text-[var(--color-secondary)] ${FOCUS_RING}`}
            >
              our services
            </Link>{' '}
            shows the other journeys we handle.
          </p>
        </section>

        {/* FAQs */}
        <section className="grid grid-cols-1 items-start gap-8 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Questions About Corporate Airport Transfers
            </h2>
          </div>
          <div className="divide-y divide-[var(--color-secondary-16)] border-t border-b border-[var(--color-secondary-16)] lg:col-span-8">
            {CORPORATE_FAQS.map((item, idx) => (
              <details key={`corp-faq-${idx}`} className="group py-2">
                <summary
                  className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] ${FOCUS_RING}`}
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className="faq-chevron h-5 w-5 shrink-0 text-[var(--color-secondary-75)] transition-transform duration-150"
                    aria-hidden="true"
                  />
                </summary>
                <p className="max-w-[70ch] pb-4 pr-8 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing */}
        <section className="flex flex-col gap-6 border-t border-[var(--color-secondary-16)] pt-12 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-[68ch]">
            <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
              Tell Us About Your Next Journey
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
              Whether it is one visitor or a team of eight, a clear schedule is the best place to
              start. We will reply in writing about your corporate airport transfers or other business
              travel.
            </p>
          </div>
          <a
            href={`#${FORM_ID}`}
            onClick={(e) => {
              e.preventDefault();
              jumpToForm();
            }}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none whitespace-nowrap ${FOCUS_RING}`}
          >
            Request a Business Quote
          </a>
        </section>
      </div>
    </>
  );
}
