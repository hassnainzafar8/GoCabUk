import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, ArrowLeftRight, ArrowUpDown, Info } from 'lucide-react';
import { FLEET_CATEGORIES, getVehicleLabel } from '../data/fleet';
import { ApiError, submitBookingEnquiry } from '../services/bookingService';
import { Link, useRouter } from '../router/RouterContext';
import { getLondonNow, isLondonDateTimeInPast } from '../utils/londonTime';
import type {
  BookingEnquiryInput,
  BookingSubmissionResult,
  JourneyType,
  VehicleCategoryId,
} from '../types/booking';

export interface BookingFormProps {
  initialPickup?: string;
  initialDestination?: string;
  initialVehicle?: VehicleCategoryId;
  compact?: boolean;
  heroMode?: boolean;
  heading?: string;
  intro?: string;
  ctaLabel?: string;
  id?: string;
  groupedLayout?: boolean;
  notesHelperText?: string;
}

type FormErrors = Partial<Record<string, string>>;

interface SubmittedSummary extends BookingSubmissionResult {
  snapshot: Omit<BookingEnquiryInput, 'website'>;
}

export function BookingForm({
  initialPickup = '',
  initialDestination = '',
  initialVehicle = 'recommend',
  compact = false,
  heroMode = false,
  heading = 'Request a Journey Quote',
  intro,
  ctaLabel = 'Get My Quote',
  id = 'booking-form',
  groupedLayout = false,
  notesHelperText,
}: BookingFormProps) {
  const { pathname } = useRouter();
  const submitLockRef = useRef(false);

  const [pickupLocation, setPickupLocation] = useState(initialPickup);
  const [destination, setDestination] = useState(initialDestination);
  const [journeyType, setJourneyType] = useState<JourneyType>('one-way');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('09:00');
  const [returnDate, setReturnDate] = useState('');
  const [returnTime, setReturnTime] = useState('14:00');
  const [passengers, setPassengers] = useState(2);
  const [suitcases, setSuitcases] = useState(2);
  const [handLuggage, setHandLuggage] = useState(2);
  const [vehiclePreference, setVehiclePreference] = useState<VehicleCategoryId>(initialVehicle);
  const [flightNumber, setFlightNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [showExtras, setShowExtras] = useState(!heroMode);
  const [website, setWebsite] = useState(''); // Honeypot spam trap

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState<SubmittedSummary | null>(null);
  const [minDate, setMinDate] = useState('');

  useEffect(() => {
    setMinDate(getLondonNow().date);
  }, []);

  useEffect(() => {
    if (initialPickup) setPickupLocation(initialPickup);
  }, [initialPickup]);

  useEffect(() => {
    if (initialDestination) setDestination(initialDestination);
  }, [initialDestination]);

  useEffect(() => {
    if (initialVehicle) setVehiclePreference(initialVehicle);
  }, [initialVehicle]);

  const selectedVehicle = useMemo(
    () => FLEET_CATEGORIES.find((v) => v.id === vehiclePreference) ?? null,
    [vehiclePreference]
  );

  // Non-blocking advisory when passengers + checked suitcases exceed typical guide capacity
  const luggageAdvisory = useMemo(() => {
    if (!selectedVehicle) return '';
    if (
      (selectedVehicle.id === 'saloon' || selectedVehicle.id === 'executive') &&
      passengers === 4 &&
      suitcases > 0
    ) {
      return `${selectedVehicle.name}: ${selectedVehicle.capacityNote} Consider selecting an Estate, MPV 6, or "Recommend for my group" if carrying checked suitcases.`;
    }
    if (selectedVehicle.id === 'mpv-6' && passengers === 6 && suitcases > 0) {
      return `${selectedVehicle.name}: ${selectedVehicle.capacityNote} Consider selecting a larger vehicle or "Recommend for my group" if carrying checked suitcases.`;
    }
    const exceedsSuitcases = suitcases > selectedVehicle.maxSuitcases;
    const exceedsHand = handLuggage > selectedVehicle.maxHandLuggage;
    if (!exceedsSuitcases && !exceedsHand) return '';
    return `${selectedVehicle.name}: ${selectedVehicle.capacityNote ?? `Typically carries up to ${selectedVehicle.maxSuitcases} suitcases and ${selectedVehicle.maxHandLuggage} hand bags.`} Consider selecting a larger vehicle or "Recommend for my group", or note exact bag sizes below.`;
  }, [selectedVehicle, passengers, suitcases, handLuggage]);

  const handleSwapLocations = () => {
    setPickupLocation(destination);
    setDestination(pickupLocation);
    setErrors((prev) => ({
      ...prev,
      pickupLocation: undefined,
      destination: undefined,
    }));
  };

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    const trimmedPickup = pickupLocation.trim();
    const trimmedDestination = destination.trim();

    if (trimmedPickup.length < 3) {
      next.pickupLocation = 'Enter a pickup address, postcode, or airport.';
    } else if (trimmedPickup.length > 255) {
      next.pickupLocation = 'Pickup location must be 255 characters or fewer.';
    }

    if (trimmedDestination.length < 3) {
      next.destination = 'Enter a destination address, postcode, or airport.';
    } else if (trimmedDestination.length > 255) {
      next.destination = 'Destination must be 255 characters or fewer.';
    }

    if (!pickupDate) {
      next.pickupDate = 'Select a pickup date.';
    }
    if (!pickupTime) {
      next.pickupTime = 'Select a pickup time.';
    }

    const now = new Date();
    if (pickupDate && pickupTime && isLondonDateTimeInPast(pickupDate, pickupTime, now)) {
      const todayLondon = getLondonNow(now).date;
      if (pickupDate < todayLondon) {
        next.pickupDate = 'Pickup date cannot be in the past (UK time).';
      } else {
        next.pickupTime = 'Pickup time cannot be in the past (UK time).';
      }
    }

    if (journeyType === 'return') {
      if (!returnDate) {
        next.returnDate = 'Select a return date.';
      }
      if (!returnTime) {
        next.returnTime = 'Select a return time.';
      }
      if (returnDate && returnTime && isLondonDateTimeInPast(returnDate, returnTime, now)) {
        const todayLondon = getLondonNow(now).date;
        if (returnDate < todayLondon) {
          next.returnDate = 'Return date cannot be in the past (UK time).';
        } else {
          next.returnTime = 'Return time cannot be in the past (UK time).';
        }
      }
      if (pickupDate && returnDate && returnDate < pickupDate) {
        next.returnDate = 'Return date must be on or after the pickup date.';
      } else if (
        pickupDate &&
        returnDate &&
        returnDate === pickupDate &&
        pickupTime &&
        returnTime &&
        returnTime <= pickupTime
      ) {
        next.returnTime = 'Return time must be later than pickup time on the same day.';
      }
    }

    if (passengers < 1 || passengers > 8) {
      next.passengers = 'Choose between 1 and 8 passengers.';
    }
    if (suitcases < 0 || suitcases > 16) {
      next.suitcases = 'Enter a valid suitcase count (0–16).';
    }
    if (handLuggage < 0 || handLuggage > 16) {
      next.handLuggage = 'Enter a valid hand luggage count (0–16).';
    }

    if (selectedVehicle && passengers > selectedVehicle.maxPassengers) {
      next.vehiclePreference = `${selectedVehicle.name} accommodates up to ${selectedVehicle.maxPassengers} passengers. Select a larger vehicle or "Recommend for my group".`;
    }

    if (customerName.trim().length < 2) {
      next.customerName = 'Enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      next.phone = 'Enter a valid contact phone number (7–15 digits).';
    }
    if (flightNumber.trim().length > 40) {
      next.flightNumber = 'Flight number must be 40 characters or fewer.';
    }
    if (additionalRequirements.trim().length > 2000) {
      next.additionalRequirements = 'Additional requirements must be 2,000 characters or fewer.';
    }

    return next;
  };

  const focusFirstError = (validationErrors: FormErrors) => {
    const fieldMap: Record<string, string> = {
      pickupLocation: `${id}-pickup`,
      destination: `${id}-destination`,
      pickupDate: `${id}-date`,
      pickupTime: `${id}-time`,
      returnDate: `${id}-return-date`,
      returnTime: `${id}-return-time`,
      passengers: `${id}-passengers`,
      suitcases: `${id}-suitcases`,
      handLuggage: `${id}-hand`,
      vehiclePreference: `${id}-vehicle`,
      customerName: `${id}-name`,
      email: `${id}-email`,
      phone: `${id}-phone`,
      flightNumber: `${id}-flight`,
      additionalRequirements: `${id}-notes`,
    };
    const firstKey = Object.keys(validationErrors)[0];
    if (firstKey && fieldMap[firstKey]) {
      const el = document.getElementById(fieldMap[firstKey]);
      el?.focus({ preventScroll: false });
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitLockRef.current) return;

    setSubmitError('');
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      focusFirstError(validationErrors);
      return;
    }

    const payload: BookingEnquiryInput = {
      pickupLocation: pickupLocation.trim(),
      destination: destination.trim(),
      journeyType,
      pickupDate,
      pickupTime,
      returnDate: journeyType === 'return' ? returnDate : undefined,
      returnTime: journeyType === 'return' ? returnTime : undefined,
      passengers,
      suitcases,
      handLuggage,
      vehiclePreference,
      flightNumber: flightNumber.trim() || undefined,
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      additionalRequirements: additionalRequirements.trim() || undefined,
      sourcePath: pathname,
      website,
    };

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const result = await submitBookingEnquiry(payload);
      const { website: _honeypot, ...snapshot } = payload;
      void _honeypot;
      setSubmitted({
        ...result,
        snapshot,
      });
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) {
        setErrors(err.fields);
        focusFirstError(err.fields);
        setSubmitError(err.message);
      } else {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'Unable to submit your enquiry right now. Please try again shortly.'
        );
      }
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };

  const resetForm = () => {
    setSubmitted(null);
    setErrors({});
    setSubmitError('');
  };

  if (submitted) {
    const { snapshot } = submitted;
    return (
      <div
        id={id}
        className="w-full max-w-full overflow-x-clip border border-[#DCE3EA] bg-white rounded-lg p-5 sm:p-8"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-[#0F7E69] mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-[#10243A]">
              Enquiry Received for Manual Quotation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#506072]">
              Thank you, {snapshot.customerName}. Your reference is{' '}
              <strong className="text-[#10243A] tabular-nums">{submitted.reference}</strong>. No
              payment has been taken, this is not yet a confirmed booking, and no driver has been
              assigned. Our team will review fleet availability and follow up with a written
              fixed-fare quotation.
            </p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 border-t border-b border-[#DCE3EA] py-4 text-sm">
          <div className="min-w-0">
            <dt className="text-[#506072]">Pickup</dt>
            <dd className="font-medium text-[#10243A] break-words">{snapshot.pickupLocation}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[#506072]">Destination</dt>
            <dd className="font-medium text-[#10243A] break-words">{snapshot.destination}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[#506072]">Journey (UK time)</dt>
            <dd className="font-medium text-[#10243A]">
              {snapshot.journeyType === 'return' ? 'Return' : 'One-way'} ·{' '}
              <span className="tabular-nums">
                {snapshot.pickupDate} at {snapshot.pickupTime}
              </span>
            </dd>
          </div>
          {snapshot.journeyType === 'return' && snapshot.returnDate && (
            <div className="min-w-0">
              <dt className="text-[#506072]">Return Pickup (UK time)</dt>
              <dd className="font-medium text-[#10243A] tabular-nums">
                {snapshot.returnDate} at {snapshot.returnTime}
              </dd>
            </div>
          )}
          <div className="min-w-0">
            <dt className="text-[#506072]">Group &amp; Luggage</dt>
            <dd className="font-medium text-[#10243A] tabular-nums">
              {snapshot.passengers} passengers · {snapshot.suitcases} suitcases ·{' '}
              {snapshot.handLuggage} hand bags
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[#506072]">Vehicle Preference</dt>
            <dd className="font-medium text-[#10243A]">
              {getVehicleLabel(snapshot.vehiclePreference)}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs text-[#506072]">
          Please keep your reference number{' '}
          <strong className="text-[#10243A] tabular-nums">{submitted.reference}</strong> handy if
          you need to follow up about this enquiry.
        </p>

        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={resetForm}
            className="h-11 rounded-md bg-[#10243A] px-5 text-sm font-semibold text-white hover:bg-[#1A3654] transition-colors whitespace-nowrap"
          >
            Submit another enquiry
          </button>
          <Link
            to="/our-fleet"
            className="inline-flex h-11 items-center justify-center rounded-md border border-[#DCE3EA] bg-white px-5 text-sm font-semibold text-[#10243A] hover:bg-[#F3F6F8] transition-colors whitespace-nowrap"
          >
            Explore our fleet
          </Link>
        </div>
      </div>
    );
  }

  const getFieldClass = (hasError: boolean) =>
    `box-border mt-1.5 block h-11 w-full max-w-full min-w-0 rounded-md border bg-white px-2.5 sm:px-3 text-base sm:text-sm text-[#202B38] placeholder:text-[#78889A] transition-colors focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/20'
        : 'border-[#CFD8E3] hover:border-[#B4C1D0] focus:border-[#0F7E69] focus:ring-[#16A58A]/20'
    }`;

  const getSelectCountClass = (hasError: boolean) =>
    `${getFieldClass(hasError)} tabular-nums pl-2.5 pr-8 sm:pl-3 sm:pr-9`;

  const textareaClass = (hasError: boolean) =>
    `box-border mt-1.5 block min-h-[5rem] w-full max-w-full min-w-0 rounded-md border bg-white px-3 py-2.5 text-base sm:text-sm text-[#202B38] placeholder:text-[#78889A] transition-colors focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/20'
        : 'border-[#CFD8E3] hover:border-[#B4C1D0] focus:border-[#0F7E69] focus:ring-[#16A58A]/20'
    }`;

  const labelBase = 'block text-xs font-semibold text-[#10243A] leading-tight';
  const compactLabelBase =
    'block text-[11px] sm:text-xs font-semibold text-[#10243A] leading-tight whitespace-nowrap';
  const legendBase = 'text-xs font-semibold uppercase tracking-wide text-[#0F7E69] mb-2.5';
  const errorText = 'mt-1 text-xs font-medium text-[#B42318] leading-snug';
  const hasJourneySummary =
    pickupLocation.trim().length > 0 && destination.trim().length > 0;

  return (
    <form
      id={id}
      onSubmit={handleSubmit}
      noValidate
      className={`box-border w-full max-w-full overflow-x-clip rounded-lg border border-[#D4DDE6] bg-white shadow-[0_1px_4px_rgba(16,36,58,0.06)] ${
        heroMode ? 'p-4 sm:p-5' : 'p-4 sm:p-6'
      }`}
    >
      {/* Header + One-Way / Return Segmented Control */}
      <div className="flex flex-col gap-3 border-b border-[#E4EBF1] pb-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-semibold text-[#10243A] leading-snug">
            {heading}
          </h2>
          {intro ? (
            <p className="mt-1 text-sm leading-relaxed text-[#506072]">{intro}</p>
          ) : (
            !heroMode && (
              <p className="mt-0.5 text-xs text-[#506072]">No payment taken · Manual quotation</p>
            )
          )}
        </div>

        <div
          className="grid grid-cols-2 sm:inline-flex items-center gap-1 rounded-md border border-[#DDE4EC] bg-[#EEF2F6] p-1 w-full sm:w-auto shrink-0"
          role="group"
          aria-label="Journey type"
        >
          <button
            type="button"
            onClick={() => setJourneyType('one-way')}
            className={`min-h-[44px] sm:min-h-0 sm:h-9 rounded-[5px] px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
              journeyType === 'one-way'
                ? 'bg-white text-[#10243A] shadow-[0_1px_2px_rgba(16,36,58,0.08)]'
                : 'text-[#506072] hover:text-[#10243A]'
            }`}
            aria-pressed={journeyType === 'one-way'}
          >
            One-way
          </button>
          <button
            type="button"
            onClick={() => setJourneyType('return')}
            className={`min-h-[44px] sm:min-h-0 sm:h-9 rounded-[5px] px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
              journeyType === 'return'
                ? 'bg-white text-[#10243A] shadow-[0_1px_2px_rgba(16,36,58,0.08)]'
                : 'text-[#506072] hover:text-[#10243A]'
            }`}
            aria-pressed={journeyType === 'return'}
          >
            Return
          </button>
        </div>
      </div>

      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave blank</label>
        <input
          id={`${id}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* Pickup & Destination with Swap Button */}
      {groupedLayout && <p className={`mt-4 ${legendBase}`}>Journey</p>}
      <div
        className={`${
          groupedLayout ? '' : 'mt-4 '
        }grid grid-cols-[minmax(0,1fr)_auto] gap-x-2.5 gap-y-2.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-start sm:gap-3`}
      >
        <div className="col-start-1 row-start-1 min-w-0 sm:col-start-1 sm:row-start-1">
          <label htmlFor={`${id}-pickup`} className={labelBase}>
            Pickup location *
          </label>
          <input
            id={`${id}-pickup`}
            type="text"
            required
            maxLength={255}
            placeholder="Postcode, address, or airport"
            value={pickupLocation}
            onChange={(e) => {
              setPickupLocation(e.target.value);
              clearFieldError('pickupLocation');
            }}
            aria-invalid={!!errors.pickupLocation}
            aria-describedby={errors.pickupLocation ? `${id}-pickup-err` : undefined}
            className={getFieldClass(!!errors.pickupLocation)}
          />
          {errors.pickupLocation && (
            <p id={`${id}-pickup-err`} role="alert" className={errorText}>
              {errors.pickupLocation}
            </p>
          )}
        </div>

        {/* One-hand friendly swap control (tucked beside stacked fields on mobile, centered on desktop) */}
        <div className="col-start-2 row-start-1 row-span-2 flex items-center justify-center self-center pt-4 shrink-0 sm:col-start-2 sm:row-start-1 sm:row-span-1 sm:self-start sm:pt-[1.25rem]">
          <button
            type="button"
            onClick={handleSwapLocations}
            aria-label="Swap pickup and destination locations"
            title="Swap pickup and destination"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#CFD8E3] bg-[#F3F6F8] text-[#10243A] hover:border-[#16A58A] hover:bg-white hover:text-[#0F7E69] transition-colors shrink-0"
          >
            <ArrowUpDown className="h-4 w-4 sm:hidden" aria-hidden="true" />
            <ArrowLeftRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
          </button>
        </div>

        <div className="col-start-1 row-start-2 min-w-0 sm:col-start-3 sm:row-start-1">
          <label htmlFor={`${id}-destination`} className={labelBase}>
            Destination *
          </label>
          <input
            id={`${id}-destination`}
            type="text"
            required
            maxLength={255}
            placeholder="Airport, terminal, hotel, or postcode"
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value);
              clearFieldError('destination');
            }}
            aria-invalid={!!errors.destination}
            aria-describedby={errors.destination ? `${id}-dest-err` : undefined}
            className={getFieldClass(!!errors.destination)}
          />
          {errors.destination && (
            <p id={`${id}-dest-err`} role="alert" className={errorText}>
              {errors.destination}
            </p>
          )}
        </div>
      </div>

      {/* Pickup Date & Time (+ Return Date & Time when Return selected) */}
      <div
        className={`mt-3.5 grid grid-cols-2 items-start gap-2.5 sm:gap-3 ${
          journeyType === 'return' ? 'lg:grid-cols-4' : 'sm:grid-cols-2'
        }`}
      >
        <div className="min-w-0">
          <label htmlFor={`${id}-date`} className={compactLabelBase}>
            Pickup date * <span className="font-normal text-[#506072]">(UK time)</span>
          </label>
          <input
            id={`${id}-date`}
            type="date"
            required
            min={minDate || undefined}
            value={pickupDate}
            onChange={(e) => {
              setPickupDate(e.target.value);
              clearFieldError('pickupDate');
              clearFieldError('pickupTime');
              clearFieldError('returnDate');
            }}
            aria-invalid={!!errors.pickupDate}
            aria-describedby={errors.pickupDate ? `${id}-date-err` : undefined}
            className={getFieldClass(!!errors.pickupDate)}
          />
          {errors.pickupDate && (
            <p id={`${id}-date-err`} role="alert" className={errorText}>
              {errors.pickupDate}
            </p>
          )}
        </div>

        <div className="min-w-0">
          <label htmlFor={`${id}-time`} className={compactLabelBase}>
            Pickup time * <span className="font-normal text-[#506072]">(UK)</span>
          </label>
          <input
            id={`${id}-time`}
            type="time"
            required
            value={pickupTime}
            onChange={(e) => {
              setPickupTime(e.target.value);
              clearFieldError('pickupTime');
              clearFieldError('returnTime');
            }}
            aria-invalid={!!errors.pickupTime}
            aria-describedby={errors.pickupTime ? `${id}-time-err` : undefined}
            className={getFieldClass(!!errors.pickupTime)}
          />
          {errors.pickupTime && (
            <p id={`${id}-time-err`} role="alert" className={errorText}>
              {errors.pickupTime}
            </p>
          )}
        </div>

        {journeyType === 'return' && (
          <>
            <div className="min-w-0">
              <label htmlFor={`${id}-return-date`} className={compactLabelBase}>
                Return date * <span className="font-normal text-[#506072]">(UK time)</span>
              </label>
              <input
                id={`${id}-return-date`}
                type="date"
                required
                min={pickupDate || minDate || undefined}
                value={returnDate}
                onChange={(e) => {
                  setReturnDate(e.target.value);
                  clearFieldError('returnDate');
                  clearFieldError('returnTime');
                }}
                aria-invalid={!!errors.returnDate}
                aria-describedby={errors.returnDate ? `${id}-return-date-err` : undefined}
                className={getFieldClass(!!errors.returnDate)}
              />
              {errors.returnDate && (
                <p id={`${id}-return-date-err`} role="alert" className={errorText}>
                  {errors.returnDate}
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label htmlFor={`${id}-return-time`} className={compactLabelBase}>
                Return time * <span className="font-normal text-[#506072]">(UK)</span>
              </label>
              <input
                id={`${id}-return-time`}
                type="time"
                required
                value={returnTime}
                onChange={(e) => {
                  setReturnTime(e.target.value);
                  clearFieldError('returnTime');
                }}
                aria-invalid={!!errors.returnTime}
                aria-describedby={errors.returnTime ? `${id}-return-time-err` : undefined}
                className={getFieldClass(!!errors.returnTime)}
              />
              {errors.returnTime && (
                <p id={`${id}-return-time-err`} role="alert" className={errorText}>
                  {errors.returnTime}
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* Passengers, Luggage & Vehicle Category */}
      {groupedLayout && (
        <p className={`mt-4 pt-3.5 border-t border-[#E4EBF1] ${legendBase}`}>
          Passengers and luggage
        </p>
      )}
      <div
        className={`${
          groupedLayout ? '' : 'mt-3.5 '
        }grid grid-cols-3 items-start gap-2 sm:grid-cols-12 sm:gap-3`}
      >
        <div className="min-w-0 sm:col-span-2">
          <label htmlFor={`${id}-passengers`} className={compactLabelBase}>
            Passengers *
          </label>
          <select
            id={`${id}-passengers`}
            value={passengers}
            onChange={(e) => {
              setPassengers(Number(e.target.value));
              clearFieldError('passengers');
              clearFieldError('vehiclePreference');
            }}
            aria-invalid={!!errors.passengers}
            className={getSelectCountClass(!!errors.passengers)}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          {errors.passengers && (
            <p role="alert" className={errorText}>
              {errors.passengers}
            </p>
          )}
        </div>

        <div className="min-w-0 sm:col-span-2">
          <label htmlFor={`${id}-suitcases`} className={compactLabelBase}>
            Suitcases
          </label>
          <select
            id={`${id}-suitcases`}
            value={suitcases}
            onChange={(e) => {
              setSuitcases(Number(e.target.value));
              clearFieldError('suitcases');
            }}
            aria-invalid={!!errors.suitcases}
            className={getSelectCountClass(!!errors.suitcases)}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          {errors.suitcases && (
            <p role="alert" className={errorText}>
              {errors.suitcases}
            </p>
          )}
        </div>

        <div className="min-w-0 sm:col-span-2">
          <label htmlFor={`${id}-hand`} className={compactLabelBase}>
            Hand bags
          </label>
          <select
            id={`${id}-hand`}
            value={handLuggage}
            onChange={(e) => {
              setHandLuggage(Number(e.target.value));
              clearFieldError('handLuggage');
            }}
            aria-invalid={!!errors.handLuggage}
            className={getSelectCountClass(!!errors.handLuggage)}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 16].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          {errors.handLuggage && (
            <p role="alert" className={errorText}>
              {errors.handLuggage}
            </p>
          )}
        </div>

        <div className="col-span-3 min-w-0 sm:col-span-6">
          <label htmlFor={`${id}-vehicle`} className={labelBase}>
            Vehicle category
          </label>
          <select
            id={`${id}-vehicle`}
            value={vehiclePreference}
            onChange={(e) => {
              setVehiclePreference(e.target.value as VehicleCategoryId);
              clearFieldError('vehiclePreference');
            }}
            aria-invalid={!!errors.vehiclePreference}
            aria-describedby={errors.vehiclePreference ? `${id}-vehicle-err` : undefined}
            className={getFieldClass(!!errors.vehiclePreference)}
          >
            <option value="recommend">Recommend for my group</option>
            {FLEET_CATEGORIES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.id === 'saloon'
                  ? 'Saloon (up to 3 pax + 3 suitcases, or 4 + hand luggage)'
                  : v.id === 'executive'
                    ? 'Executive (up to 3 pax + 3 suitcases, or 4 + hand luggage)'
                    : v.id === 'estate'
                      ? 'Estate (up to 4 pax + 4 suitcases, 23kg max)'
                      : v.id === 'mpv-6'
                        ? 'MPV 6 (up to 5 pax + 5 suitcases, or 6 + hand luggage)'
                        : v.id === 'mpv-7'
                          ? 'MPV 7 (up to 7 passengers)'
                          : '8 Seater Minibus (8 pax + up to 8 suitcases, 23kg max)'}
              </option>
            ))}
          </select>
          {errors.vehiclePreference && (
            <p id={`${id}-vehicle-err`} role="alert" className={errorText}>
              {errors.vehiclePreference}
            </p>
          )}
        </div>
      </div>

      {!errors.vehiclePreference && luggageAdvisory && (
        <div
          role="note"
          className="mt-2.5 flex items-start gap-2 rounded-md border border-[#DCE3EA] bg-[#F3F6F8] px-3 py-2 text-xs text-[#344252]"
        >
          <Info className="h-3.5 w-3.5 shrink-0 text-[#0F7E69] mt-0.5" aria-hidden="true" />
          <span>{luggageAdvisory}</span>
        </div>
      )}

      {/* Contact Details */}
      {groupedLayout && (
        <p className={`mt-4 pt-3.5 border-t border-[#E4EBF1] ${legendBase}`}>Your details</p>
      )}
      <div
        className={`${groupedLayout ? '' : 'mt-4 pt-3.5 border-t border-[#E4EBF1] '}grid grid-cols-1 gap-3 ${
          compact ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-3'
        }`}
      >
        <div className="min-w-0">
          <label htmlFor={`${id}-name`} className={labelBase}>
            Full name *
          </label>
          <input
            id={`${id}-name`}
            type="text"
            required
            maxLength={120}
            autoComplete="name"
            placeholder="Your full name"
            value={customerName}
            onChange={(e) => {
              setCustomerName(e.target.value);
              clearFieldError('customerName');
            }}
            aria-invalid={!!errors.customerName}
            aria-describedby={errors.customerName ? `${id}-name-err` : undefined}
            className={getFieldClass(!!errors.customerName)}
          />
          {errors.customerName && (
            <p id={`${id}-name-err`} role="alert" className={errorText}>
              {errors.customerName}
            </p>
          )}
        </div>

        <div className="min-w-0">
          <label htmlFor={`${id}-email`} className={labelBase}>
            Email address *
          </label>
          <input
            id={`${id}-email`}
            type="email"
            required
            maxLength={191}
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError('email');
            }}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${id}-email-err` : undefined}
            className={getFieldClass(!!errors.email)}
          />
          {errors.email && (
            <p id={`${id}-email-err`} role="alert" className={errorText}>
              {errors.email}
            </p>
          )}
        </div>

        <div className={`min-w-0 ${compact ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
          <label htmlFor={`${id}-phone`} className={labelBase}>
            Phone number *
          </label>
          <input
            id={`${id}-phone`}
            type="tel"
            required
            maxLength={40}
            autoComplete="tel"
            placeholder="UK or international"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearFieldError('phone');
            }}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? `${id}-phone-err` : undefined}
            className={getFieldClass(!!errors.phone)}
          />
          {errors.phone && (
            <p id={`${id}-phone-err`} role="alert" className={errorText}>
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      {/* Optional Flight Number & Notes */}
      {heroMode && (
        <div className="mt-2.5 sm:mt-3">
          <button
            type="button"
            onClick={() => setShowExtras((prev) => !prev)}
            aria-expanded={showExtras}
            className="inline-flex min-h-[40px] sm:min-h-0 items-center text-xs font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4"
          >
            {showExtras
              ? 'Hide flight number & notes'
              : '+ Add flight number or extra notes (optional)'}
          </button>
        </div>
      )}

      {showExtras && (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="min-w-0 sm:col-span-4">
            <label htmlFor={`${id}-flight`} className={labelBase}>
              Flight number (optional)
            </label>
            <input
              id={`${id}-flight`}
              type="text"
              maxLength={40}
              placeholder="e.g. BA1326"
              value={flightNumber}
              onChange={(e) => {
                setFlightNumber(e.target.value);
                clearFieldError('flightNumber');
              }}
              aria-invalid={!!errors.flightNumber}
              className={getFieldClass(!!errors.flightNumber)}
            />
            {errors.flightNumber && (
              <p role="alert" className={errorText}>
                {errors.flightNumber}
              </p>
            )}
          </div>

          <div className="min-w-0 sm:col-span-8">
            <label htmlFor={`${id}-notes`} className={labelBase}>
              Additional requirements (optional)
            </label>
            <textarea
              id={`${id}-notes`}
              rows={2}
              maxLength={2000}
              placeholder="Child seats, extra stops, terminal notes, or oversized luggage"
              value={additionalRequirements}
              onChange={(e) => {
                setAdditionalRequirements(e.target.value);
                clearFieldError('additionalRequirements');
              }}
              aria-invalid={!!errors.additionalRequirements}
              aria-describedby={notesHelperText ? `${id}-notes-help` : undefined}
              className={textareaClass(!!errors.additionalRequirements)}
            />
            {notesHelperText && (
              <p id={`${id}-notes-help`} className="mt-1 text-xs text-[#506072]">
                {notesHelperText}
              </p>
            )}
            {errors.additionalRequirements && (
              <p role="alert" className={errorText}>
                {errors.additionalRequirements}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Compact Live Enquiry Summary */}
      {(!heroMode || hasJourneySummary) && (
        <div className="mt-3.5 rounded-md border border-[#E4EBF1] bg-[#F6F8FA] px-3.5 py-2.5 text-xs sm:text-sm">
          <p className="text-[#506072] leading-relaxed break-words">
            <span className="font-semibold text-[#10243A]">
              {pickupLocation.trim() || 'Pickup'}
            </span>{' '}
            &rarr;{' '}
            <span className="font-semibold text-[#10243A]">
              {destination.trim() || 'Destination'}
            </span>
            <span aria-hidden="true"> · </span>
            {journeyType === 'return' ? 'Return' : 'One-way'}
            {pickupDate && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">
                  {pickupDate} {pickupTime}
                </span>
              </>
            )}
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">
              {passengers} pax, {suitcases} bags
            </span>
            <span aria-hidden="true"> · </span>
            {getVehicleLabel(vehiclePreference)}
          </p>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-md border border-[#F2C6C2] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Submit Action */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={submitting}
          className="h-12 w-full sm:w-auto rounded-md bg-[#0F7E69] px-7 text-sm font-semibold text-white hover:bg-[#0C6957] disabled:opacity-60 transition-colors whitespace-nowrap"
        >
          {submitting ? 'Submitting enquiry…' : ctaLabel}
        </button>
        <p className="text-center text-xs text-[#506072] sm:text-left">
          No payment taken · Written quote to follow ·{' '}
          <Link to="/privacy-policy" className="underline underline-offset-2 hover:text-[#10243A]">
            Privacy Policy
          </Link>
        </p>
      </div>
    </form>
  );
}
