import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { BookingForm } from './BookingForm';

const MODAL_FORM_ID = 'home-modal-booking-form';
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function HomeBookingWidget() {
  const [pickupLocation, setPickupLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const continueBtnRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const pickupRef = useRef(pickupLocation);
  const destinationRef = useRef(destination);

  pickupRef.current = pickupLocation;
  destinationRef.current = destination;

  const openModal = useCallback(() => {
    setHasOpened(true);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleQuickSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    openModal();
  };

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        continueBtnRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the most helpful next field inside the modal on open
    const targetId = !pickupRef.current.trim()
      ? `${MODAL_FORM_ID}-pickup`
      : !destinationRef.current.trim()
        ? `${MODAL_FORM_ID}-destination`
        : `${MODAL_FORM_ID}-date`;
    const initialTarget = document.getElementById(targetId) ?? closeBtnRef.current;
    initialTarget?.focus();

    const getFocusableElements = (): HTMLElement[] => {
      const container = modalRef.current;
      if (!container) return [];
      return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => !el.closest('[hidden]') && !el.closest('[aria-hidden="true"]') && el.getClientRects().length > 0
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusableElements();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !modalRef.current?.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else {
        if (!active || active === last || !modalRef.current?.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, closeModal]);

  return (
    <>
      <form
        id="home-booking-form"
        onSubmit={handleQuickSubmit}
        noValidate
        className="box-border w-full max-w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--color-dominant)] p-4 sm:p-6"
      >
        <h2 className="font-bold text-[var(--color-secondary)]">Get Your Fixed-Fare Quote</h2>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
          <div className="min-w-0">
            <label
              htmlFor="home-booking-form-pickup"
              className="block font-semibold text-[var(--color-secondary)]"
            >
              Pickup location
            </label>
            <input
              id="home-booking-form-pickup"
              type="text"
              maxLength={255}
              placeholder="Postcode, address, or airport"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              className="box-border mt-2 block w-full max-w-full min-w-0 rounded-lg border border-[var(--border-strong)] bg-[var(--color-dominant)] px-4 py-2 text-[var(--color-secondary)] placeholder:text-[var(--color-secondary-75)] hover:border-[var(--color-accent)]"
            />
          </div>

          <div className="min-w-0">
            <label
              htmlFor="home-booking-form-destination"
              className="block font-semibold text-[var(--color-secondary)]"
            >
              Destination
            </label>
            <input
              id="home-booking-form-destination"
              type="text"
              maxLength={255}
              placeholder="Airport, terminal, hotel, or postcode"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="box-border mt-2 block w-full max-w-full min-w-0 rounded-lg border border-[var(--border-strong)] bg-[var(--color-dominant)] px-4 py-2 text-[var(--color-secondary)] placeholder:text-[var(--color-secondary-75)] hover:border-[var(--color-accent)]"
            />
          </div>

          <button
            ref={continueBtnRef}
            type="submit"
            className="ui-btn inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[var(--color-accent)] px-6 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] whitespace-nowrap md:w-auto"
          >
            Continue
          </button>
        </div>
      </form>

      {hasOpened && (
        <div
          hidden={!isOpen}
          className={`fixed inset-0 z-[60] items-stretch justify-center bg-[var(--color-secondary-75)] p-0 md:items-center md:p-6 ${
            isOpen ? 'booking-modal-fade flex' : 'hidden'
          }`}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="home-booking-modal-title"
            className="flex h-[100dvh] w-full max-w-full flex-col overflow-hidden rounded-none bg-[var(--color-dominant)] md:h-auto md:max-h-[90vh] md:w-full md:max-w-[640px] md:rounded-2xl md:border md:border-[var(--border-hairline)]"
          >
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--border-hairline)] bg-[var(--color-dominant)] px-4 py-4 sm:px-6">
              <h2
                id="home-booking-modal-title"
                className="font-bold text-[var(--color-secondary)]"
              >
                Get Your Fixed-Fare Quote
              </h2>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeModal}
                aria-label="Close booking form"
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--color-dominant)] px-3 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--surface-band)]"
              >
                <X className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <BookingForm
                id={MODAL_FORM_ID}
                ctaLabel="Get My Quote"
                compact
                flat
                hideHeading
                pickupLocationValue={pickupLocation}
                destinationValue={destination}
                onPickupLocationChange={setPickupLocation}
                onDestinationChange={setDestination}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
