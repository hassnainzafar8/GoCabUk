import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../data/siteConfig';

const SITE_HOSTNAME = SITE_CONFIG.domain.replace(/^https?:\/\//, '');

export type PolicyType = 'privacy' | 'terms' | 'cancellation';

const POLICY_CONTENT: Record<
  PolicyType,
  {
    title: string;
    seoTitle: string;
    description: string;
    path: string;
    sections: { heading: string; body: string }[];
  }
> = {
  privacy: {
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy – Enquiry Data Handling | GO CAB UK',
    description:
      'Read how GO CAB UK collects, stores, and handles booking enquiry information responsibly in line with UK data protection principles.',
    path: '/privacy-policy',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you submit a booking or contact enquiry, we collect journey details (pickup, destination, dates, flight numbers, passenger and luggage counts) alongside contact details (name, email address, and phone number) solely to prepare a quotation and coordinate licensed private hire fulfilment.',
      },
      {
        heading: '2. Direct Data Handling',
        body: 'Your journey details are handled directly by the GO CAB UK team to check availability across our own fleet, prepare your written quotation, and manage confirmed bookings. We do not sell customer data to third-party advertisers.',
      },
      {
        heading: '3. Data Retention & Pre-Launch Notice',
        body: 'This frontend preview stores submitted enquiries locally in your browser until live backend hosting is connected. Prior to public launch, final UK GDPR controller details, registered address, retention schedules, and contact channels will be published here.',
      },
      {
        heading: '4. Your Rights',
        body: 'Under UK GDPR, individuals have the right to request access, correction, or deletion of personal information held about them. Contact details for data protection enquiries will be published prior to commercial launch.',
      },
      {
        heading: '5. Enquiries & Third Parties',
        body: 'GO CAB UK operates its own fleet and drivers directly. We do not auction or broker customer enquiry details to unvetted third-party platforms, and information submitted in the booking or contact form is used strictly to assess fleet availability, send your written quote, and communicate about your requested journey.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    seoTitle: 'Terms & Conditions | GO CAB UK',
    description:
      'Terms governing booking enquiries, written quotations, direct fleet fulfilment, and passenger responsibilities for GO CAB UK.',
    path: '/terms-and-conditions',
    sections: [
      {
        heading: '1. Booking Enquiry Status',
        body: `Submitting an enquiry through ${SITE_HOSTNAME} does not form a confirmed booking or contract of carriage. A booking is only confirmed once a written quotation is issued, accepted, and confirmed in writing alongside any required payment arrangement.`,
      },
      {
        heading: '2. Direct Service & Fleet',
        body: 'GO CAB UK operates pre-booked private hire journeys directly using our own fleet and drivers across the United Kingdom. Availability depends on fleet availability for your requested pickup location and date.',
      },
      {
        heading: '3. Luggage, Passengers & Vehicle Suitability',
        body: 'Passengers must provide accurate passenger, suitcase, hand-bag, and oversized-item counts when submitting enquiries. Licensed drivers may decline carriage if baggage exceeds safe legal capacity for the quoted vehicle.',
      },
      {
        heading: '4. Airport Fees, Tolls & Waiting Time',
        body: 'Applicable airport drop-off charges, short-stay car park fees, London Congestion Charge, or crossing tolls are specified clearly inside your written quotation before confirmation.',
      },
      {
        heading: '5. Legal Review Notice',
        body: 'These terms provide a structured launch draft and must be reviewed and completed with registered UK company details prior to accepting paid customer bookings.',
      },
      {
        heading: '6. Changes to Travel Details',
        body: 'If your pickup address, flight number, arrival time, passenger count, or luggage total changes after receiving a quote, tell the GO CAB UK team as early as possible so availability and vehicle suitability can be checked again before travel.',
      },
    ],
  },
  cancellation: {
    title: 'Cancellation Policy',
    seoTitle: 'Cancellation Policy | GO CAB UK',
    description:
      'Cancellation and amendment guidance for unconfirmed enquiries and confirmed private hire journeys arranged through GO CAB UK.',
    path: '/cancellation-policy',
    sections: [
      {
        heading: '1. Unconfirmed Enquiries',
        body: 'Because no payment is taken when submitting an enquiry, you may amend or withdraw an enquiry at any time prior to accepting a written quotation with no fee.',
      },
      {
        heading: '2. Confirmed Bookings',
        body: 'Final cancellation windows, refund percentages, and short-notice amendment terms for confirmed bookings will be stated explicitly on your written quotation and booking confirmation before you pay.',
      },
      {
        heading: '3. Flight Delays & Cancellations',
        body: 'If your airline reschedules or cancels a flight, notify GO CAB UK directly as soon as possible so pickup arrangements can be adjusted where fleet availability permits.',
      },
      {
        heading: '4. Amendments to Pickup Times or Addresses',
        body: 'Requests to change pickup time, date, terminal, vehicle category, or destination should be sent with your booking reference so our team can review vehicle availability across our own fleet. Any fare adjustment caused by a route or vehicle change is always confirmed in writing before your journey.',
      },
      {
        heading: '5. Return Journeys & Split Changes',
        body: 'When amending or cancelling one leg of a return booking, please specify whether the outbound journey, the return journey, or both legs are affected so the remaining transfer stays accurately scheduled. Always include your booking reference in your message and keep your written confirmation until both journeys are complete.',
      },
    ],
  },
};

export default function PolicyPage({ type }: { type: PolicyType }) {
  const content = POLICY_CONTENT[type];

  return (
    <>
      <SeoHead
        title={content.seoTitle}
        description={content.description}
        canonicalPath={content.path}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: content.title }]} />

        <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
          {content.title}
        </h1>
        <p className="mt-4 text-sm text-[var(--color-secondary-75)]">
          Draft policy structure ready for final legal review before commercial launch.
        </p>

        <div className="mt-12 divide-y divide-[var(--color-secondary-16)] border-t border-[var(--color-secondary-16)]">
          {content.sections.map((section) => (
            <section
              key={section.heading}
              className="grid grid-cols-1 items-start gap-4 py-8 lg:grid-cols-12 lg:gap-12"
            >
              <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-secondary)] lg:col-span-4">
                {section.heading}
              </h2>
              <p className="max-w-[70ch] text-[15px] leading-relaxed text-[var(--color-secondary-75)] lg:col-span-8">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
