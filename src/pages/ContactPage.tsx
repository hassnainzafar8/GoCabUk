import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { buildBreadcrumbSchema, SeoHead } from '../components/SeoHead';
import { SITE_CONFIG } from '../data/siteConfig';
import { useRouter } from '../router/RouterContext';
import { ApiError, submitContactEnquiry } from '../services/bookingService';
import type { ContactEnquiryType } from '../types/booking';

type FormErrors = Partial<Record<string, string>>;

export default function ContactPage() {
  const { search } = useRouter();
  const submitLockRef = useRef(false);

  const [enquiryType, setEnquiryType] = useState<ContactEnquiryType>('general');

  useEffect(() => {
    const rawType = new URLSearchParams(search).get('type');
    if (rawType === 'corporate' || rawType === 'feedback') {
      setEnquiryType(rawType);
    } else if (rawType === 'general') {
      setEnquiryType('general');
    }
  }, [search]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    } else if (name.trim().length > 120) {
      next.name = 'Name must be 120 characters or fewer.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (phone.trim() !== '') {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        next.phone = 'Please enter a valid phone number (7–15 digits) or leave this blank.';
      }
    }
    if (organisation.trim().length > 150) {
      next.organisation = 'Organisation name must be 150 characters or fewer.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please include a brief message (at least 10 characters).';
    } else if (message.trim().length > 3000) {
      next.message = 'Message must be 3,000 characters or fewer.';
    }
    return next;
  };

  const focusFirstError = (errs: FormErrors) => {
    const map: Record<string, string> = {
      name: 'contact-name',
      email: 'contact-email',
      phone: 'contact-phone',
      organisation: 'contact-org',
      message: 'contact-message',
    };
    const firstKey = Object.keys(errs)[0];
    if (firstKey && map[firstKey]) {
      document.getElementById(map[firstKey])?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current) return;

    setError('');
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      focusFirstError(errs);
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const result = await submitContactEnquiry({
        enquiryType,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        organisation: organisation.trim() || undefined,
        message: message.trim(),
        website,
      });
      setSubmittedRef(result.reference);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) {
        setFieldErrors(err.fields);
        focusFirstError(err.fields);
        setError(err.message);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Could not submit your message right now. Please try again shortly.'
        );
      }
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };

  const handleReset = () => {
    setSubmittedRef('');
    setName('');
    setEmail('');
    setPhone('');
    setOrganisation('');
    setMessage('');
    setFieldErrors({});
    setError('');
  };

  const getInputClass = (hasError: boolean) =>
    `mt-2 block w-full rounded-md border bg-[var(--color-dominant)] px-4 py-2 text-sm text-[var(--color-secondary-92)] focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-[var(--state-error-text)] focus:border-[var(--state-error-text)] focus:ring-[var(--state-error-text)]/20'
        : 'border-[var(--color-secondary-16)] focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/25'
    }`;

  return (
    <>
      <SeoHead
        title="Contact Us – Direct Enquiries & Quotes | GO CAB UK"
        description="Contact GO CAB UK directly with general questions, airport transfer enquiries, corporate travel requests, or passenger feedback."
        canonicalPath="/contact-us"
        jsonLd={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbSchema([
              { name: 'Home', path: '/' },
              { name: 'Contact Us', path: '/contact-us' },
            ]),
          ],
        }}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-12">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]} />

        <h1 className="text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-secondary)] sm:text-4xl lg:text-[2.5rem]">
          Contact GO CAB UK
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--color-secondary-75)]">
          Send a general message, airport transfer question, corporate travel enquiry, or genuine
          customer feedback directly to our team.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-lg bg-[var(--color-secondary-04)] p-6 space-y-4 text-sm">
              <h2 className="text-lg font-semibold text-[var(--color-secondary)]">
                Contact Details
              </h2>
              <div>
                <p className="font-medium text-[var(--color-secondary)]">Booking &amp; General Email</p>
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:underline"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </div>
              <div>
                <p className="font-medium text-[var(--color-secondary)]">Corporate Enquiries</p>
                <a
                  href={`mailto:${SITE_CONFIG.contact.corporateEmail}`}
                  className="text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:underline"
                >
                  {SITE_CONFIG.contact.corporateEmail}
                </a>
              </div>
              {(SITE_CONFIG.contact.phone.trim() !== '' ||
                SITE_CONFIG.contact.address.trim() !== '' ||
                SITE_CONFIG.contact.operatorLicenceNumber.trim() !== '') && (
                <div className="border-t border-[var(--color-secondary-16)] pt-4 text-xs text-[var(--color-secondary-75)] space-y-2">
                  {SITE_CONFIG.contact.phone.trim() !== '' && (
                    <p>
                      <span className="font-medium text-[var(--color-secondary)]">Telephone: </span>
                      <a
                        href={`tel:${SITE_CONFIG.contact.phone.replace(/\s+/g, '')}`}
                        className="text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 hover:underline"
                      >
                        {SITE_CONFIG.contact.phone}
                      </a>
                    </p>
                  )}
                  {SITE_CONFIG.contact.address.trim() !== '' && (
                    <p>
                      <span className="font-medium text-[var(--color-secondary)]">Address: </span>
                      {SITE_CONFIG.contact.address}
                    </p>
                  )}
                  {SITE_CONFIG.contact.operatorLicenceNumber.trim() !== '' && (
                    <p>
                      <span className="font-medium text-[var(--color-secondary)]">
                        Operator licence:{' '}
                      </span>
                      {SITE_CONFIG.contact.operatorLicenceNumber}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6 text-sm text-[var(--color-secondary-75)] space-y-4">
              <h2 className="text-base font-semibold text-[var(--color-secondary)]">
                Helpful Details to Include
              </h2>
              <p className="leading-relaxed">
                Every enquiry is read directly by the GO CAB UK team rather than passed to a broker
                network. Including a few details upfront helps us reply more clearly.
              </p>
              <ul className="list-disc space-y-2 pl-4 leading-relaxed">
                <li>
                  <strong className="text-[var(--color-secondary)]">Airport transfers:</strong> share your travel
                  date, terminal or airport name, pickup postcode, passenger count, and luggage
                  total.
                </li>
                <li>
                  <strong className="text-[var(--color-secondary)]">Corporate travel:</strong> mention your
                  company name, journey frequency, and any booking reference or receipt needs.
                </li>
                <li>
                  <strong className="text-[var(--color-secondary)]">Existing enquiries:</strong> quote the
                  reference shown after submission so our team can locate your details promptly.
                </li>
              </ul>
              <p className="text-xs leading-relaxed">
                No payment is taken when you send a message or request a quote. Journeys are
                confirmed only after you review and accept your written quotation. We respond in
                writing with vehicle suitability, pick-up notes, and any applicable airport charges
                shown clearly before you decide to proceed.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submittedRef ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6 sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <CheckCircle2 className="h-6 w-6 text-[var(--color-secondary)] shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="text-xl font-semibold text-[var(--color-secondary)]">Message Received</h2>
                    <p className="mt-2 text-sm text-[var(--color-secondary-75)]">
                      Your enquiry has been saved with reference{' '}
                      <strong className="text-[var(--color-secondary)] tabular-nums">{submittedRef}</strong>. Our
                      team will review your message and respond directly.
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-6 rounded-md bg-[var(--color-secondary)] px-6 py-2 text-sm font-semibold text-[var(--color-dominant)] hover:bg-[var(--color-secondary-92)]"
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-lg border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] p-6 space-y-4"
              >
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Leave blank</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="contact-type" className="block text-sm font-medium text-[var(--color-secondary)]">
                    Enquiry type
                  </label>
                  <select
                    id="contact-type"
                    value={enquiryType}
                    onChange={(e) => setEnquiryType(e.target.value as ContactEnquiryType)}
                    className={getInputClass(false)}
                  >
                    <option value="general">General enquiry</option>
                    <option value="corporate">Corporate travel</option>
                    <option value="feedback">Customer feedback</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-[var(--color-secondary)]">
                      Full name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={120}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearFieldError('name');
                      }}
                      aria-invalid={!!fieldErrors.name}
                      aria-describedby={fieldErrors.name ? 'contact-name-err' : undefined}
                      className={getInputClass(!!fieldErrors.name)}
                    />
                    {fieldErrors.name && (
                      <p id="contact-name-err" role="alert" className="mt-2 text-xs font-medium text-[var(--state-error-text)]">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-[var(--color-secondary)]">
                      Email address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={191}
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      aria-invalid={!!fieldErrors.email}
                      aria-describedby={fieldErrors.email ? 'contact-email-err' : undefined}
                      className={getInputClass(!!fieldErrors.email)}
                    />
                    {fieldErrors.email && (
                      <p id="contact-email-err" role="alert" className="mt-2 text-xs font-medium text-[var(--state-error-text)]">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-phone" className="block text-sm font-medium text-[var(--color-secondary)]">
                      Phone number (optional)
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      maxLength={40}
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearFieldError('phone');
                      }}
                      aria-invalid={!!fieldErrors.phone}
                      aria-describedby={fieldErrors.phone ? 'contact-phone-err' : undefined}
                      className={getInputClass(!!fieldErrors.phone)}
                    />
                    {fieldErrors.phone && (
                      <p id="contact-phone-err" role="alert" className="mt-2 text-xs font-medium text-[var(--state-error-text)]">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contact-org" className="block text-sm font-medium text-[var(--color-secondary)]">
                      Company / organisation (optional)
                    </label>
                    <input
                      id="contact-org"
                      type="text"
                      maxLength={150}
                      autoComplete="organization"
                      value={organisation}
                      onChange={(e) => {
                        setOrganisation(e.target.value);
                        clearFieldError('organisation');
                      }}
                      aria-invalid={!!fieldErrors.organisation}
                      aria-describedby={fieldErrors.organisation ? 'contact-org-err' : undefined}
                      className={getInputClass(!!fieldErrors.organisation)}
                    />
                    {fieldErrors.organisation && (
                      <p id="contact-org-err" role="alert" className="mt-2 text-xs font-medium text-[var(--state-error-text)]">
                        {fieldErrors.organisation}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-[var(--color-secondary)]">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    maxLength={3000}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      clearFieldError('message');
                    }}
                    aria-invalid={!!fieldErrors.message}
                    aria-describedby={fieldErrors.message ? 'contact-message-err' : undefined}
                    className={getInputClass(!!fieldErrors.message)}
                  />
                  {fieldErrors.message && (
                    <p id="contact-message-err" role="alert" className="mt-2 text-xs font-medium text-[var(--state-error-text)]">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-md border border-[var(--state-error-border)] bg-[var(--state-error-bg)] px-4 py-2 text-sm text-[var(--state-error-text)]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-md bg-[var(--color-accent)] px-6 py-4 text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-accent-88)] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Sending message…' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
