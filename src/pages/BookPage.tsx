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
        description="Enter your UK journey details, luggage, and preferred vehicle to request a manual fixed-fare private hire quotation from GO CAB UK. No payment taken on enquiry."
        canonicalPath="/book"
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Book Now' }]} />

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[#10243A] sm:text-4xl lg:text-[2.5rem]">
              Request a Booking Quote
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#506072]">
              Submit your journey details below. Our team reviews enquiries manually to check
              availability across our own fleet and send your written fixed-fare quotation. No
              payment is collected at this stage.
            </p>
          </div>

          <div className="lg:col-span-8">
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
