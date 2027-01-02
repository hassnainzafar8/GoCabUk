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
  pickupLocationValue?: string;
  destinationValue?: string;
  onPickupLocationChange?: (value: string) => void;
  onDestinationChange?: (value: string) => void;
  flat?: boolean;
  hideHeading?: boolean;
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
  pickupLocationValue,
  destinationValue,
  onPickupLocationChange,
  onDestinationChange,
  flat = false,
  hideHeading = false,
}: BookingFormProps) {
  const { pathname } = useRouter();
  const submitLockRef = useRef(false);

  const [internalPickupLocation, setInternalPickupLocation] = useState(initialPickup);
  const [internalDestination, setInternalDestination] = useState(initialDestination);

  const isPickupControlled = pickupLocationValue !== undefined;
  const isDestinationControlled = destinationValue !== undefined;
  const pickupLocation = isPickupControlled ? pickupLocationValue : internalPickupLocation;
  const destination = isDestinationControlled ? destinationValue : internalDestination;

  const setPickupLocation = (value: string) => {
    if (!isPickupControlled) setInternalPickupLocation(value);
    onPickupLocationChange?.(value);
  };

  const setDestination = (value: string) => {
    if (!isDestinationControlled) setInternalDestination(value);
    onDestinationChange?.(value);
  };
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
    if (!isPickupControlled && initialPickup) setInternalPickupLocation(initialPickup);
  }, [initialPickup, isPickupControlled]);

  useEffect(() => {
    if (!isDestinationControlled && initialDestination) setInternalDestination(initialDestination);
  }, [initialDestination, isDestinationControlled]);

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
        className="w-full max-w-full overflow-x-clip rounded-lg border-2 border-[var(--state-success-border)] bg-[var(--state-success-bg)] p-6 sm:p-8"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-4">
          <CheckCircle2
            className="h-8 w-8 shrink-0 text-[var(--state-success-text)]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h2 className="font-bold text-[var(--color-secondary)]">
              Enquiry Received for Manual Quotation
            </h2>
            <p className="mt-2 text-[var(--text-muted)]">
              Thank you, {snapshot.customerName}. Your reference is{' '}
              <strong className="text-[var(--color-secondary)] tabular-nums">
                {submitted.reference}
              </strong>
              . No payment has been taken, this is not yet a confirmed booking, and no driver has
              been assigned. Our team will review fleet availability and follow up with a written
              fixed-fare quotation.
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-b border-[var(--border-hairline)] py-4 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-[var(--text-muted)]">Pickup</dt>
            <dd className="font-semibold text-[var(--color-secondary)] break-words">
              {snapshot.pickupLocation}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[var(--text-muted)]">Destination</dt>
            <dd className="font-semibold text-[var(--color-secondary)] break-words">
              {snapshot.destination}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[var(--text-muted)]">Journey (UK time)</dt>
            <dd className="font-semibold text-[var(--color-secondary)]">
              {snapshot.journeyType === 'return' ? 'Return' : 'One-way'} ·{' '}
              <span className="tabular-nums">
                {snapshot.pickupDate} at {snapshot.pickupTime}
              </span>
            </dd>
          </div>
          {snapshot.journeyType === 'return' && snapshot.returnDate && (
            <div className="min-w-0">
              <dt className="text-[var(--text-muted)]">Return Pickup (UK time)</dt>
              <dd className="font-semibold text-[var(--color-secondary)] tabular-nums">
                {snapshot.returnDate} at {snapshot.returnTime}
              </dd>
            </div>
          )}
          <div className="min-w-0">
            <dt className="text-[var(--text-muted)]">Group &amp; Luggage</dt>
            <dd className="font-semibold text-[var(--color-secondary)] tabular-nums">
              {snapshot.passengers} passengers · {snapshot.suitcases} suitcases ·{' '}
              {snapshot.handLuggage} hand bags
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[var(--text-muted)]">Vehicle Preference</dt>
            <dd className="font-semibold text-[var(--color-secondary)]">
              {getVehicleLabel(snapshot.vehiclePreference)}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-[var(--text-muted)]">
          Please keep your reference number{' '}
          <strong className="text-[var(--color-secondary)] tabular-nums">
            {submitted.reference}
          </strong>{' '}
          handy if you need to follow up about this enquiry.
        </p>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row">
          <button
            type="button"
            onClick={resetForm}
            className="ui-btn min-h-[48px] rounded-lg bg-[var(--color-secondary)] px-6 py-2 font-semibold text-[var(--color-dominant)] hover:bg-[var(--color-accent)] hover:text-[var(--color-secondary)] whitespace-nowrap cursor-pointer"
          >
            Submit another enquiry
          </button>
          <Link
            to="/our-fleet"
            className="ui-btn inline-flex min-h-[48px] items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--color-dominant)] px-6 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--surface-band)] whitespace-nowrap"
          >
            Explore our fleet
          </Link>
        </div>
      </div>
    );
  }

  const getFieldClass = (hasError: boolean) =>
    `box-border mt-2 block w-full max-w-full min-w-0 rounded-lg border bg-[var(--color-dominant)] px-4 py-2 text-[var(--color-secondary)] placeholder:text-[var(--color-secondary-75)] ${
      hasError
        ? 'border-2 border-[var(--state-error-border)] bg-[var(--state-error-bg)]'
        : 'border-[var(--border-strong)] hover:border-[var(--color-accent)]'
    }`;

  const getSelectCountClass = (hasError: boolean) =>
    `${getFieldClass(hasError)} tabular-nums`;

  const textareaClass = (hasError: boolean) =>
    `box-border mt-2 block min-h-[96px] w-full max-w-full min-w-0 rounded-lg border bg-[var(--color-dominant)] px-4 py-2 text-[var(--color-secondary)] placeholder:text-[var(--color-secondary-75)] ${
      hasError
        ? 'border-2 border-[var(--state-error-border)] bg-[var(--state-error-bg)]'
        : 'border-[var(--border-strong)] hover:border-[var(--color-accent)]'
    }`;

  const labelBase = 'block font-semibold text-[var(--color-secondary)]';
  const compactLabelBase = 'block font-semibold text-[var(--color-secondary)]';
  const legendBase = 'font-bold text-[var(--color-secondary)] mb-2';
  const errorText =
    'mt-2 flex items-center gap-2 font-semibold text-[var(--state-error-text)]';
  const hasJourneySummary =
    pickupLocation.trim().length > 0 && destination.trim().length > 0;

  return (
    <form
      id={id}
      onSubmit={handleSubmit}
      noValidate
      className={
        flat
          ? 'box-border w-full max-w-full overflow-x-clip bg-[var(--color-dominant)] p-4 sm:p-6'
          : `box-border w-full max-w-full overflow-x-clip rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-glass)] shadow-[var(--shadow-card)] ${
              heroMode ? 'p-4 sm:p-6' : 'p-6 sm:p-8'
            }`
      }
    >
      {/* Header + One-Way / Return Segmented Control */}
      <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          {!hideHeading && (
            <h2 className="font-bold text-[var(--color-secondary)]">{heading}</h2>
          )}
          {intro ? (
            <p className={`${hideHeading ? '' : 'mt-2 '}text-[var(--text-muted)]`}>{intro}</p>
          ) : (
            !heroMode && (
              <p className={`${hideHeading ? '' : 'mt-2 '}text-[var(--text-muted)]`}>
                No payment taken · Manual quotation
              </p>
            )
          )}
        </div>

        <div
          className="grid w-full shrink-0 grid-cols-2 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-band)] p-2 sm:inline-flex sm:w-auto"
          role="group"
          aria-label="Journey type"
        >
          <button
            type="button"
            onClick={() => setJourneyType('one-way')}
            className={`min-h-[48px] rounded-lg px-4 py-2 font-semibold whitespace-nowrap cursor-pointer ${
              journeyType === 'one-way'
                ? flat
                  ? 'border border-[var(--border-hairline)] bg-[var(--color-dominant)] text-[var(--color-secondary)]'
                  : 'bg-[var(--color-dominant)] text-[var(--color-secondary)] shadow-[var(--shadow-card)]'
                : 'text-[var(--text-muted)] hover:text-[var(--color-secondary)]'
            }`}
            aria-pressed={journeyType === 'one-way'}
          >
            One-way
          </button>
          <button
            type="button"
            onClick={() => setJourneyType('return')}
            className={`min-h-[48px] rounded-lg px-4 py-2 font-semibold whitespace-nowrap cursor-pointer ${
              journeyType === 'return'
                ? flat
                  ? 'border border-[var(--border-hairline)] bg-[var(--color-dominant)] text-[var(--color-secondary)]'
                  : 'bg-[var(--color-dominant)] text-[var(--color-secondary)] shadow-[var(--shadow-card)]'
                : 'text-[var(--text-muted)] hover:text-[var(--color-secondary)]'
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
        }grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-start sm:gap-4`}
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

        {/* One-hand friendly swap control */}
        <div className="col-start-2 row-start-1 row-span-2 flex items-center justify-center self-center pt-6 shrink-0 sm:col-start-2 sm:row-start-1 sm:row-span-1 sm:self-start sm:pt-8">
          <button
            type="button"
            onClick={handleSwapLocations}
            aria-label="Swap pickup and destination locations"
            title="Swap pickup and destination"
            className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-band)] text-[var(--color-secondary)] hover:border-[var(--color-accent)] hover:bg-[var(--color-dominant)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)]"
          >
            <ArrowUpDown className="h-5 w-5 sm:hidden" aria-hidden="true" />
            <ArrowLeftRight className="hidden h-5 w-5 sm:block" aria-hidden="true" />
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
        className={`mt-4 grid grid-cols-1 items-start gap-4 sm:grid-cols-2 ${
          journeyType === 'return' ? 'lg:grid-cols-2' : ''
        }`}
      >
        <div className="min-w-0">
          <label htmlFor={`${id}-date`} className={compactLabelBase}>
            Pickup date * <span className="font-normal text-[var(--color-secondary-75)]">(UK time)</span>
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
            Pickup time * <span className="font-normal text-[var(--color-secondary-75)]">(UK)</span>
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
                Return date * <span className="font-normal text-[var(--color-secondary-75)]">(UK time)</span>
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
                Return time * <span className="font-normal text-[var(--color-secondary-75)]">(UK)</span>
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
        <p className={`mt-6 border-t border-[var(--border-hairline)] pt-4 ${legendBase}`}>
          Passengers and luggage
        </p>
      )}
      <div
        className={`${
          groupedLayout ? '' : 'mt-4 '
        }grid grid-cols-1 items-start gap-4 sm:grid-cols-3`}
      >
        <div className="min-w-0">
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

        <div className="min-w-0">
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

        <div className="min-w-0">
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

        <div className="min-w-0 sm:col-span-3">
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
          className="mt-4 flex items-start gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-band)] p-4 text-[var(--color-secondary)]"
        >
          <Info className="h-5 w-5 shrink-0 text-[var(--color-secondary)]" aria-hidden="true" />
          <span>{luggageAdvisory}</span>
        </div>
      )}

      {/* Contact Details */}
      {groupedLayout && (
        <p className={`mt-6 border-t border-[var(--border-hairline)] pt-4 ${legendBase}`}>
          Your details
        </p>
      )}
      <div
        className={`${groupedLayout ? '' : 'mt-6 border-t border-[var(--border-hairline)] pt-4 '}grid grid-cols-1 gap-4 ${
          compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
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
        <div className="mt-2 sm:mt-4">
          <button
            type="button"
            onClick={() => setShowExtras((prev) => !prev)}
            aria-expanded={showExtras}
            className="inline-flex min-h-[40px] sm:min-h-0 items-center text-xs font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:text-[var(--color-secondary)] underline underline-offset-4"
          >
            {showExtras
              ? 'Hide flight number & notes'
              : '+ Add flight number or extra notes (optional)'}
          </button>
        </div>
      )}

      {showExtras && (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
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
              <p id={`${id}-notes-help`} className="mt-2 text-xs text-[var(--color-secondary-75)]">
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
        <div className="mt-4 rounded-md border border-[var(--color-secondary-10)] bg-[var(--color-secondary-04)] px-4 py-2 text-xs sm:text-sm">
          <p className="text-[var(--color-secondary-75)] leading-relaxed break-words">
            <span className="font-semibold text-[var(--color-secondary)]">
              {pickupLocation.trim() || 'Pickup'}
            </span>{' '}
            &rarr;{' '}
            <span className="font-semibold text-[var(--color-secondary)]">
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
          className="mt-4 flex items-center gap-2 rounded-lg border-2 border-[var(--state-error-border)] bg-[var(--state-error-bg)] p-4 text-[var(--state-error-text)]"
        >
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Submit Action */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={submitting}
          className="ui-btn inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] px-6 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] disabled:cursor-not-allowed disabled:opacity-70 whitespace-nowrap sm:w-auto"
        >
          {submitting && <span className="ui-spinner" aria-hidden="true" />}
          <span>{submitting ? 'Submitting enquiry…' : ctaLabel}</span>
        </button>
        <p className="text-center text-[var(--text-muted)] sm:text-left">
          No payment taken · Written quote to follow ·{' '}
          <Link
            to="/privacy-policy"
            className="underline underline-offset-4 hover:text-[var(--color-secondary)]"
          >
            Privacy Policy
          </Link>
        </p>
      </div>
    </form>
  );
}
