import { ChevronDown } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { FLEET_CATEGORIES } from '../data/fleet';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';

const PAGE_TITLE = 'Cambridge Airport Transfers & Private Hire | GO CAB UK';
const PAGE_DESCRIPTION =
  'Cambridge airport transfers to Heathrow, Stansted, Luton and Gatwick with our own fleet. Request a written fixed-fare quote with nothing to pay to enquire.';
const CANONICAL_PATH = '/destinations/cambridge';
const CANONICAL_URL = `${SITE_CONFIG.domain}${CANONICAL_PATH}`;
const HERO_IMAGE_PATH = SITE_CONFIG.heroImage;
const HERO_IMAGE_URL = `${SITE_CONFIG.domain}${HERO_IMAGE_PATH}`;
const HERO_IMAGE_ALT =
  'Private hire saloon outside a UK airport arrivals area, illustrating Cambridge airport transfers';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2';
const LINK_CLASS = `font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline underline-offset-4 transition-colors hover:text-[var(--color-secondary)] motion-reduce:transition-none ${FOCUS_RING}`;

const ON_PAGE_LINKS = [
  { label: 'Heathrow', href: '#heathrow' },
  { label: 'Other airports', href: '#airports' },
  { label: 'Locations', href: '#locations' },
  { label: 'Business & groups', href: '#groups' },
  { label: 'Vehicles', href: '#vehicles' },
  { label: 'Quote', href: '#quote' },
  { label: 'FAQs', href: '#faqs' },
] as const;

const CAMBRIDGE_FAQS = [
  {
    question: 'Which airports can I travel to from Cambridge?',
    answer:
      'You can request a quote between Cambridge and Heathrow, Stansted, Luton or Gatwick, as well as other UK airports and towns. Enter the postcode or airport name in the form so our team can confirm availability for your date.',
  },
  {
    question: 'Can I book a transfer from Cambridge to Heathrow?',
    answer:
      'Yes. Heathrow is our main airport focus. Choose Heathrow Airport as your destination, add your terminal and flight number if you have them, and we will reply with a written fixed-fare quote.',
  },
  {
    question: 'Can I arrange a pick-up from Cambridge, Cambridge North or Cambridge South station?',
    answer:
      'Yes, state which of the three stations you are arriving at along with your train arrival time and a contact number. For Cambridge South, note the entrance facing the Cambridge Biomedical Campus so your meeting point is clear in your confirmation.',
  },
  {
    question: 'Can a group travel together in one vehicle?',
    answer:
      'Our fleet includes MPV 6, MPV 7 Seater and 8 Seater Minibus categories. Whether everyone fits in one vehicle depends on both passenger numbers and luggage, so list every suitcase and hand bag when you enquire.',
  },
  {
    question: 'What information should I provide when requesting a quote?',
    answer:
      'Send the full pick-up address or postcode, destination, date, preferred time, passenger count, and the number of standard suitcases and hand bags. Include your flight number, terminal, pushchairs or bulky bags, and each child’s age if you need a child seat.',
  },
  {
    question: 'Can I arrange a return airport transfer?',
    answer:
      'Yes. Select Return at the top of the quote form and enter both your outbound and return dates, times and flight numbers so we can review both legs together and include them in one written quote.',
  },
] as const;

export default function CambridgeDestinationPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${CANONICAL_URL}#webpage`,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        url: CANONICAL_URL,
        inLanguage: 'en-GB',
        isPartOf: {
          '@type': 'WebSite',
          '@id': `${SITE_CONFIG.domain}/#website`,
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Destinations',
            item: `${SITE_CONFIG.domain}/destinations`,
          },
          { '@type': 'ListItem', position: 3, name: 'Cambridge', item: CANONICAL_URL },
        ],
      },
      {
        '@type': 'Service',
        serviceType: 'Private hire and airport transfers',
        provider: {
          '@type': 'Organization',
          '@id': `${SITE_CONFIG.domain}/#organization`,
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`,
        },
        areaServed: {
          '@type': 'City',
          name: 'Cambridge',
        },
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        canonicalPath={CANONICAL_PATH}
        ogImage={HERO_IMAGE_URL}
        ogImageAlt={HERO_IMAGE_ALT}
        jsonLd={jsonLd}
      />

      {/* Hero */}
      <section className="border-b border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Destinations', to: '/destinations' },
              { label: 'Cambridge' },
            ]}
          />

          <div className="mt-2 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-6">
            <div className="lg:col-span-12">
              <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
                Cambridge Airport Transfers and Private Hire
              </h1>
              <p className="mt-6 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-92)] sm:text-[1.0625rem]">
                GO CAB UK arranges Cambridge airport transfers and private hire from homes, hotels,
                offices, research campuses and stations to Heathrow, Stansted, Luton and Gatwick. We
                use our own fleet and drivers. Send us your journey details and our team will reply
                with a written fixed-fare quote, with nothing to pay when you ask.
              </p>

              <div className="mt-6">
                <a
                  href="#quote"
                  className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] motion-reduce:transition-none sm:w-auto ${FOCUS_RING}`}
                >
                  Request a Cambridge quote
                </a>
              </div>
            </div>

            <div
              id="quote"
              className="scroll-mt-20 lg:col-span-12"
            >
              <div className="mb-4 max-w-[65ch]">
                <p className="text-sm leading-relaxed text-[var(--color-secondary-75)]">
                  Enter your pick-up address, destination, date, time, passengers and luggage. There
                  is no instant automated price: a member of our team checks availability and sends
                  your written quote before you confirm.
                </p>
              </div>
              <BookingForm
                id="dest-form-cambridge"
                heading="Request a Quote in Cambridge"
                ctaLabel="Get My Quote"
                initialPickup="Cambridge"
                compact
              />
            </div>

            <div className="lg:col-span-12">
              <div className="overflow-hidden rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] shadow-[0_1px_3px_rgba(15,61,46,0.06)]">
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
                    src={HERO_IMAGE_PATH}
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

      {/* On this page */}
      <nav aria-label="On this page" className="border-b border-[var(--color-secondary-16)] bg-[var(--color-dominant)]">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 sm:px-6 lg:px-8">
          <span className="shrink-0 pr-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-secondary-75)]">
            On this page:
          </span>
          <div className="flex items-center whitespace-nowrap">
            {ON_PAGE_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-[48px] shrink-0 items-center border-b-2 border-transparent px-4 text-sm font-medium text-[var(--color-secondary-92)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* Band 1: Heathrow & Other Airport Connections */}
      <div className="bg-[var(--color-dominant)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-0">
            <section id="heathrow" className="scroll-mt-20 lg:col-span-6 lg:pr-12">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Cambridge to Heathrow Airport and back
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  Heathrow is our main airport focus, and road journeys from Cambridge typically
                  follow the M11 and M25. There is no direct train from Cambridge to Heathrow: rail
                  travellers change in London onto the Underground, Elizabeth line or Heathrow
                  Express. Direct National Express coaches run from Cambridge Parkside and
                  Trumpington Park &amp; Ride, which can suit solo passengers travelling light.
                </p>
                <p>
                  A private hire car is often more practical with several large cases, young
                  children, a late departure or a pick-up away from Parkside. For airport pick-ups,
                  we operate 24/7 with flight tracking, meet and greet, and 50 minutes of free
                  waiting time — include your terminal and flight number so we can monitor your
                  arrival. Both directions can go in one request. For terminal access and meeting
                  point notes, read our{' '}
                  <Link to="/heathrow-airport-transfers/" className={LINK_CLASS}>
                    Heathrow Airport transfer guide
                  </Link>
                  .
                </p>
              </div>
            </section>

            <section
              id="airports"
              className="scroll-mt-20 border-t border-[var(--color-secondary-10)] pt-12 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
            >
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Stansted, Luton and Gatwick connections
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  Cambridge also sits within reach of three other major airports, each with its own
                  rail and road options:
                </p>
                <ul className="list-disc space-y-2 pl-6">
                  <li>
                    <strong className="font-semibold text-[var(--color-secondary)]">Stansted (STN):</strong> South
                    along the M11. Direct Greater Anglia and CrossCountry trains connect Cambridge
                    and Cambridge South with the station beneath the terminal, alongside National
                    Express coaches. See our{' '}
                    <Link to="/stansted-airport-transfers/" className={LINK_CLASS}>
                      Stansted Airport guide
                    </Link>
                    .
                  </li>
                  <li>
                    <strong className="font-semibold text-[var(--color-secondary)]">Luton (LTN):</strong> Reached
                    by road across the A505. Rail journeys require changing in London and taking the
                    Luton DART shuttle from Luton Airport Parkway, while direct coaches also run
                    from Cambridge. See our{' '}
                    <Link to="/luton-airport-transfers/" className={LINK_CLASS}>
                      Luton Airport guide
                    </Link>
                    .
                  </li>
                  <li>
                    <strong className="font-semibold text-[var(--color-secondary)]">Gatwick (LGW):</strong> Direct
                    Thameslink trains serve Gatwick from Cambridge. By road, journeys usually take
                    the M11, M25 and M23. See our{' '}
                    <Link to="/gatwick-airport-transfers/" className={LINK_CLASS}>
                      Gatwick Airport guide
                    </Link>
                    .
                  </li>
                </ul>
                <p>
                  Browse{' '}
                  <Link to="/airport-transfers" className={LINK_CLASS}>
                    all UK airport transfer guides
                  </Link>
                  , or read about{' '}
                  <Link to="/services/long-distance-transfers" className={LINK_CLASS}>
                    long-distance transfers
                  </Link>{' '}
                  and{' '}
                  <Link to="/services/city-to-city-transfers" className={LINK_CLASS}>
                    city-to-city travel
                  </Link>{' '}
                  if you are travelling between UK towns rather than to a terminal.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Band 2: Cambridge Locations & Business/University/Group Travel */}
      <div className="border-y border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-0">
            <section id="locations" className="scroll-mt-20 lg:col-span-6 lg:pr-12">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Cambridge locations and collection planning
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  Central Cambridge operates pedestrian-priority streets, automatic rising bollards
                  on key routes including Bridge Street, Silver Street, St John&apos;s Street and
                  Emmanuel Road, and a security barrier on King&apos;s Parade. If you are staying
                  near a university college or central hotel, tell us the nearest vehicle-accessible
                  street, entrance or porter&apos;s lodge so we can agree a practical meeting point.
                </p>
                <p>
                  Outside the historic core, mention the exact building or station entrance.
                  Cambridge railway station serves the south-east side of the centre, while{' '}
                  <strong className="font-semibold text-[var(--color-secondary)]">Cambridge North</strong> sits
                  close to Milton Road and Cambridge Science Park. To the south,{' '}
                  <strong className="font-semibold text-[var(--color-secondary)]">Cambridge South</strong> opened
                  in June 2026 beside the Cambridge Biomedical Campus (including Addenbrooke&apos;s
                  and Royal Papworth hospitals), where ANPR cameras manage internal campus roads.
                </p>
                <p>
                  For residential addresses or villages outside the city, enter the full postcode
                  and travel date so we can check driver availability before quoting.
                </p>
              </div>
            </section>

            <section
              id="groups"
              className="scroll-mt-20 border-t border-[var(--color-secondary-16)] pt-12 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
            >
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Business, university and group travel
              </h2>
              <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                <p>
                  Enquiries from Cambridge often involve visiting academics, international students
                  travelling with extra luggage, conference guests, or teams heading to and from
                  science and research sites. When colleagues or family members arrive on the same
                  flight or depart from the same postcode, sharing one MPV or 8-seater minibus can
                  keep the party together.
                </p>
                <p>
                  For work trips, we provide written quotes, booking references and receipts for
                  staff and visitor expense records. Read more under{' '}
                  <Link to="/corporate-travel" className={LINK_CLASS}>
                    corporate travel
                  </Link>
                  . Families can request child seats — simply note each child&apos;s age when
                  enquiring so we can allow for the right seats and space. Our{' '}
                  <Link to="/services/family-airport-transfers" className={LINK_CLASS}>
                    family airport transfers guide
                  </Link>{' '}
                  explains what else to include in your notes.
                </p>
                <p>
                  During busy periods such as university term changeovers or major conferences, send
                  your enquiry early so our team can check vehicle availability across our own
                  fleet.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Band 3: Vehicles and Luggage (4/8 rail, exact data from FLEET_CATEGORIES) */}
      <div className="bg-[var(--color-dominant)]">
        <section
          id="vehicles"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Vehicles and luggage
              </h2>
              <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-[var(--color-secondary-75)]">
                Count every suitcase and hand bag as well as seats. If you are unsure which category
                fits, select &ldquo;Recommend the right vehicle&rdquo; in the form and list bulky
                items such as folding pushchairs or sample cases.
              </p>
              <div className="mt-4">
                <Link to="/our-fleet" className={`inline-flex min-h-[44px] items-center text-sm ${LINK_CLASS}`}>
                  Compare our fleet categories
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <dl className="divide-y divide-[var(--color-secondary-16)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]/60">
                {FLEET_CATEGORIES.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-12 sm:gap-6"
                  >
                    <dt className="text-sm font-semibold text-[var(--color-secondary)] sm:col-span-4">
                      {vehicle.name}
                    </dt>
                    <dd className="text-sm leading-relaxed text-[var(--color-secondary-75)] sm:col-span-8">
                      {vehicle.capacityNote ??
                        `Up to ${vehicle.maxPassengers} passengers, ${vehicle.maxSuitcases} suitcases and ${vehicle.maxHandLuggage} hand bags.`}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Band 3b: Requesting a quote (same 4/8 rail) */}
          <div className="mt-12 grid grid-cols-1 items-start gap-8 border-t border-[var(--color-secondary-16)] pt-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                How requesting a quote works
              </h2>
            </div>
            <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
              <p>
                Every Cambridge enquiry is reviewed by a person against our own fleet rather than an
                automated pricing tool. You do not pay anything when you submit the form, and
                sending a request does not commit you to a booking. We cover transfers 24 hours a
                day, seven days a week.
              </p>
              <p>
                Your written quote confirms the fixed fare, 50 minutes of free waiting time on
                airport pick-ups, and any airport car park or drop-off charges before you decide.
                Once confirmed, you receive written meeting instructions and pick-up contact
                details, including meet and greet arrangements for incoming flights.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Band 4: FAQs (same 4/8 rail) */}
      <div className="border-t border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)]">
        <section
          id="faqs"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--color-secondary)] sm:text-[1.75rem]">
                Cambridge airport transfers: common questions
              </h2>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[var(--color-secondary-10)] rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] px-6 sm:px-8">
                {CAMBRIDGE_FAQS.map((item) => (
                  <details key={item.question} className="group py-2">
                    <summary
                      className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)] motion-reduce:transition-none ${FOCUS_RING}`}
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className="faq-chevron h-5 w-5 shrink-0 text-[var(--color-secondary-75)] transition-transform duration-150"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="max-w-[68ch] pb-6 pr-8 text-[15px] leading-relaxed text-[var(--color-secondary-75)]">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>

              <div className="mt-6">
                <Link
                  to="/destinations"
                  className={`inline-flex min-h-[44px] items-center text-sm ${LINK_CLASS}`}
                >
                  See the other cities we cover
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
