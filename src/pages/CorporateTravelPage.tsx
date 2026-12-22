import { Check } from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  SeoHead,
} from '../components/SeoHead';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link } from '../router/RouterContext';

export default function CorporateTravelPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: 'Corporate Travel & Business Transfers',
        description:
          'Practical, budget-conscious corporate private hire and airport transfer enquiries across the UK.',
        url: `${SITE_CONFIG.domain}/corporate-travel`,
        provider: buildOrganizationSchema(),
        areaServed: { '@type': 'Country', name: 'United Kingdom' },
      },
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Corporate Travel', path: '/corporate-travel' },
      ]),
    ],
  };

  return (
    <>
      <SeoHead
        title="Corporate Travel & Business Airport Transfers | GO CAB UK"
        description="Practical, budget-conscious corporate private hire and airport transfer enquiries across the UK. Request quotes for staff travel, conferences, and client pickups."
        canonicalPath="/corporate-travel"
        jsonLd={jsonLd}
      />

      <section className="bg-[#F3F6F8] border-b border-[#DCE3EA]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Corporate Travel' }]} />
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]">
            Corporate Travel &amp; Business Transfers
          </h1>
          <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-[#506072]">
            GO CAB UK focuses on reliable, fairly priced private hire journeys for small and
            medium businesses, office managers, universities, and visiting teams — without luxury
            chauffeur mark-ups.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-[#10243A]">Built for Practical Business Travel</h2>
              <ul className="mt-4 space-y-3 text-[15px] text-[#202B38]">
                {[
                  'Written fixed-fare quotations supplied before confirming any journey',
                  'Receipts and clear booking references issued for expense tracking',
                  'Saloon, Estate, and MPV 6–8 seater vehicles for solo travellers or project teams',
                  'Airport arrival pickups and intercity trips operated directly with our own fleet',
                  'Direct email coordination for multi-stop schedules and conference logistics',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#0F7E69] mt-1" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-lg border border-[#DCE3EA] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#10243A]">
                Business Account Enquiries
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#506072]">
                If your organisation arranges regular staff airport transfers or visiting-guest
                pickups, let us know your primary postcodes and expected travel frequency so our team
                can confirm availability across our own fleet.
              </p>
              <p className="mt-3 text-sm text-[#506072]">
                Corporate desk placeholder:{' '}
                <a
                  href={`mailto:${SITE_CONFIG.contactPlaceholders.corporateEmail}`}
                  className="font-semibold text-[#0F7E69] underline underline-offset-4"
                >
                  {SITE_CONFIG.contactPlaceholders.corporateEmail}
                </a>
              </p>
              <div className="mt-4">
                <Link
                  to="/contact-us?type=corporate"
                  className="inline-flex items-center rounded-md bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3654] transition-colors"
                >
                  Discuss a business enquiry
                </Link>
              </div>
            </section>
          </div>

          <div className="lg:col-span-6">
            <BookingForm
              id="corporate-booking-form"
              heading="Request a Business Journey Quote"
              compact
            />
          </div>
        </div>
      </div>
    </>
  );
}
