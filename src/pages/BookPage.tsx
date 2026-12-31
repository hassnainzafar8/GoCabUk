import { useEffect, useState } from 'react';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { buildBreadcrumbSchema, SeoHead } from '../components/SeoHead';
import { useRouter } from '../router/RouterContext';
import type { VehicleCategoryId } from '../types/booking';

const ALLOWED_VEHICLES: VehicleCategoryId[] = [
  'saloon',
  'executive',
  'estate',
  'mpv-6',
  'mpv-7',
  'mpv-8',
  'recommend',
];

export default function BookPage() {
  const { search } = useRouter();
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [initialVehicle, setInitialVehicle] = useState<VehicleCategoryId>('recommend');

  useEffect(() => {
    const params = new URLSearchParams(search);
    const nextPickup = params.get('pickup') ?? '';
    const nextDestination = params.get('destination') ?? '';
    const rawVehicle = params.get('vehicle') as VehicleCategoryId;
    if (nextPickup) setPickup(nextPickup);
    if (nextDestination) setDestination(nextDestination);
    if (ALLOWED_VEHICLES.includes(rawVehicle)) setInitialVehicle(rawVehicle);
  }, [search]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Book Now', path: '/book' },
      ]),
    ],
  };

  return (
    <>
      <SeoHead
        title="Book a Taxi or Airport Transfer Quote | GO CAB UK"
        description="Enter your UK journey details, luggage and preferred vehicle to request a written fixed-fare quote from GO CAB UK. No payment taken on enquiry."
        canonicalPath="/book"
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Book Now' }]} />

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-12 space-y-6">
            <div>
              <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
                Request a Booking Quote
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary-75)]">
                Submit your journey details below. Our team reviews enquiries manually to check
                availability across our own fleet and send your written fixed-fare quotation. No
                payment is collected at this stage.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-secondary-04)] p-6 text-sm text-[var(--color-secondary-75)] space-y-2">
              <p className="font-semibold text-[var(--color-secondary)]">Before you send your enquiry</p>
              <ul className="list-disc space-y-2 pl-4 leading-relaxed">
                <li>Add your exact pickup postcode, terminal number, and flight number for arrivals.</li>
                <li>Count checked suitcases, cabin bags, pushchairs, or sports equipment together.</li>
                <li>For a return trip, select Return and include both dates, times, and flights.</li>
                <li>If you need child seats, note each child&apos;s age in the additional notes field.</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-12">
            <BookingForm
              id="standalone-booking-form"
              heading="Journey & Passenger Details"
              initialPickup={pickup}
              initialDestination={destination}
              initialVehicle={initialVehicle}
            />
          </div>
        </div>
      </div>
    </>
  );
}
