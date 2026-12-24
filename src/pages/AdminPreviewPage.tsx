import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { getVehicleLabel } from '../data/fleet';
import {
  ALL_BOOKING_STATUSES,
  ALL_CONTACT_STATUSES,
  ApiError,
  BOOKING_STATUS_LABELS,
  CONTACT_STATUS_LABELS,
  createAdminQuote,
  fetchAdminBookingDetail,
  fetchAdminBookings,
  fetchAdminContacts,
  fetchAdminOverview,
  getSession,
  loginAdmin,
  logoutAdmin,
  requestPasswordReset,
  updateAdminBooking,
  updateAdminContactStatus,
} from '../services/bookingService';
import { formatTelUrl, formatWhatsAppUrl } from '../utils/londonTime';
import type {
  AdminBookingDetail,
  AdminBookingSummary,
  AdminContactRecord,
  AdminOverview,
  AdminUser,
  BookingStatus,
  ContactEnquiryType,
  ContactStatus,
} from '../types/booking';
import type { AdminSectionId } from '../types/cms';
import { AdminLayout } from '../components/admin/AdminLayout';
import { DashboardHome } from '../components/admin/DashboardHome';
import { FleetContentManager } from '../components/admin/FleetContentManager';
import { MediaLibraryPanel } from '../components/admin/MediaLibraryPanel';
import { MenusManager } from '../components/admin/MenusManager';
import { PagesManager } from '../components/admin/PagesManager';
import { PatternsManager } from '../components/admin/PatternsManager';
import { RedirectsManager } from '../components/admin/RedirectsManager';
import { SeoSettingsPanel } from '../components/admin/SeoSettingsPanel';
import { SiteSettingsPanel } from '../components/admin/SiteSettingsPanel';
import { ToastBanner, type ToastNotice } from '../components/admin/ToastBanner';
import { UsersRolesManager } from '../components/admin/UsersRolesManager';

const PAGE_SIZE = 25;

const STATUS_BADGE_CLASS: Record<BookingStatus, string> = {
  enquiry_received: 'bg-[#E6F4F1] text-[#0F5E4F] border-[#B6E0D6]',
  quote_prepared: 'bg-[#F3F6F8] text-[#10243A] border-[#DCE3EA]',
  quote_sent: 'bg-[#EEF4FA] text-[#1A4B7A] border-[#C5D8EA]',
  customer_accepted: 'bg-[#E6F4F1] text-[#0F5E4F] border-[#9AD3C5]',
  quote_rejected: 'bg-[#FEF3F2] text-[#9A281F] border-[#F2C6C2]',
  booking_confirmed: 'bg-[#0F7E69] text-white border-[#0F7E69]',
  journey_allocated: 'bg-[#10243A] text-white border-[#10243A]',
  journey_completed: 'bg-[#E8F5E9] text-[#1E5631] border-[#B8DEC0]',
  cancelled: 'bg-[#F4F5F7] text-[#506072] border-[#DCE3EA]',
};

const CONTACT_BADGE_CLASS: Record<ContactStatus, string> = {
  new: 'bg-[#E6F4F1] text-[#0F5E4F] border-[#B6E0D6]',
  in_progress: 'bg-[#EEF4FA] text-[#1A4B7A] border-[#C5D8EA]',
  resolved: 'bg-[#F3F6F8] text-[#344252] border-[#DCE3EA]',
  spam: 'bg-[#FEF3F2] text-[#9A281F] border-[#F2C6C2]',
};

function formatGbp(amount: number): string {
  return `£${amount.toFixed(2)}`;
}

function formatTimestampUtc(raw: string): string {
  if (!raw) return '—';
  return `${raw.replace('T', ' ').slice(0, 16)} UTC`;
}

function parseAmount(raw: string): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export default function AdminPreviewPage() {
  const [authChecking, setAuthChecking] = useState(true);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [apiNotice, setApiNotice] = useState('');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Forgot password form state
  const [showForgotForm, setShowForgotForm] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitting, setForgotSubmitting] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  // Dashboard & WordPress-style CMS navigation state
  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard');
  const [openCreatePage, setOpenCreatePage] = useState(false);
  const [breadcrumbExtra, setBreadcrumbExtra] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [dashboardError, setDashboardError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const notify = useCallback((tone: ToastNotice['tone'], message: string) => {
    setToast({ id: Date.now(), tone, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selectSection = useCallback((section: AdminSectionId) => {
    setActiveSection(section);
    setBreadcrumbExtra(undefined);
  }, []);

  // Bookings list & filters
  const [bookings, setBookings] = useState<AdminBookingSummary[]>([]);
  const [bookingsTotal, setBookingsTotal] = useState(0);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingOffset, setBookingOffset] = useState(0);
  const [bookingSearchInput, setBookingSearchInput] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<BookingStatus | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Booking detail drawer
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null);
  const [detail, setDetail] = useState<AdminBookingDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [detailFeedback, setDetailFeedback] = useState('');

  const [editStatus, setEditStatus] = useState<BookingStatus>('enquiry_received');
  const [editStatusNote, setEditStatusNote] = useState('');
  const [editInternalNotes, setEditInternalNotes] = useState('');
  const [savingBooking, setSavingBooking] = useState(false);

  // Quote builder
  const [fareAmount, setFareAmount] = useState('');
  const [parkingFees, setParkingFees] = useState('0');
  const [dropoffFees, setDropoffFees] = useState('0');
  const [tollsFees, setTollsFees] = useState('0');
  const [discountAmount, setDiscountAmount] = useState('0');
  const [quoteTerms, setQuoteTerms] = useState('');
  const [quoteSaveStatus, setQuoteSaveStatus] = useState<'draft' | 'sent'>('draft');
  const [savingQuote, setSavingQuote] = useState(false);

  // Contacts list & filters
  const [contacts, setContacts] = useState<AdminContactRecord[]>([]);
  const [contactsTotal, setContactsTotal] = useState(0);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactOffset, setContactOffset] = useState(0);
  const [contactSearchInput, setContactSearchInput] = useState('');
  const [contactSearch, setContactSearch] = useState('');
  const [contactStatusFilter, setContactStatusFilter] = useState<ContactStatus | ''>('');
  const [contactTypeFilter, setContactTypeFilter] = useState<ContactEnquiryType | ''>('');
  const [contactUpdatingId, setContactUpdatingId] = useState<number | null>(null);

  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);

  const canManageBookings = !!user?.permissions.includes('bookings.manage');
  const canManageQuotes = !!user?.permissions.includes('quotes.manage');

  const handleAuthFailure = useCallback((err: unknown): boolean => {
    if (err instanceof ApiError && err.status === 401) {
      setUser(null);
      setOverview(null);
      setBookings([]);
      setContacts([]);
      setSelectedBookingId(null);
      setDetail(null);
      setLoginError('Your session expired. Please sign in again.');
      return true;
    }
    return false;
  }, []);

  // Check active session on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const sessionUser = await getSession();
        if (mounted) {
          setUser(sessionUser);
          setApiNotice('');
        }
      } catch (err) {
        if (mounted) {
          setUser(null);
          setApiNotice(
            err instanceof Error
              ? err.message
              : 'The staff API is currently unavailable.'
          );
        }
      } finally {
        if (mounted) setAuthChecking(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const loadOverview = useCallback(async () => {
    try {
      const data = await fetchAdminOverview();
      setOverview(data);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        setDashboardError(err instanceof Error ? err.message : 'Unable to load summary counts.');
      }
    }
  }, [handleAuthFailure]);

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    setDashboardError('');
    try {
      const res = await fetchAdminBookings({
        q: bookingSearch || undefined,
        status: bookingStatusFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        limit: PAGE_SIZE,
        offset: bookingOffset,
      });
      setBookings(res.bookings);
      setBookingsTotal(res.total);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        setDashboardError(err instanceof Error ? err.message : 'Could not load booking enquiries.');
      }
    } finally {
      setBookingsLoading(false);
    }
  }, [bookingSearch, bookingStatusFilter, dateFrom, dateTo, bookingOffset, handleAuthFailure]);

  const loadContacts = useCallback(async () => {
    setContactsLoading(true);
    setDashboardError('');
    try {
      const res = await fetchAdminContacts({
        q: contactSearch || undefined,
        status: contactStatusFilter || undefined,
        enquiry_type: contactTypeFilter || undefined,
        limit: PAGE_SIZE,
        offset: contactOffset,
      });
      setContacts(res.contacts);
      setContactsTotal(res.total);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        setDashboardError(err instanceof Error ? err.message : 'Could not load contact enquiries.');
      }
    } finally {
      setContactsLoading(false);
    }
  }, [contactSearch, contactStatusFilter, contactTypeFilter, contactOffset, handleAuthFailure]);

  useEffect(() => {
    if (!user) return;
    void loadOverview();
  }, [user, loadOverview]);

  useEffect(() => {
    if (!user || activeSection !== 'bookings') return;
    void loadBookings();
  }, [user, activeSection, loadBookings]);

  useEffect(() => {
    if (!user || activeSection !== 'contacts') return;
    void loadContacts();
  }, [user, activeSection, loadContacts]);

  const drawerTriggerRef = useRef<HTMLButtonElement | null>(null);

  const closeDetailDrawer = useCallback(() => {
    setSelectedBookingId(null);
    setDetail(null);
    const trigger = drawerTriggerRef.current;
    drawerTriggerRef.current = null;
    if (trigger) {
      requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  // Close drawer with Escape
  useEffect(() => {
    if (selectedBookingId === null) return;
    drawerCloseRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDetailDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedBookingId, closeDetailDrawer]);

  const openBookingDetail = async (
    bookingId: number,
    triggerEl?: HTMLButtonElement | null
  ) => {
    drawerTriggerRef.current = triggerEl ?? null;
    setSelectedBookingId(bookingId);
    setDetail(null);
    setDetailError('');
    setDetailFeedback('');
    setDetailLoading(true);
    setEditStatusNote('');
    setFareAmount('');
    setParkingFees('0');
    setDropoffFees('0');
    setTollsFees('0');
    setDiscountAmount('0');
    setQuoteTerms('');
    setQuoteSaveStatus('draft');

    try {
      const res = await fetchAdminBookingDetail(bookingId);
      setDetail(res);
      setEditStatus(res.booking.status);
      setEditInternalNotes(res.booking.internal_notes ?? '');
      if (res.quotes.length > 0) {
        const latest = res.quotes[0];
        setFareAmount(latest.fare_amount.toFixed(2));
        setParkingFees(latest.parking_fees.toFixed(2));
        setDropoffFees(latest.dropoff_fees.toFixed(2));
        setTollsFees(latest.congestion_or_tolls.toFixed(2));
        setDiscountAmount(latest.discount_amount.toFixed(2));
        setQuoteTerms(latest.terms_note ?? '');
      }
    } catch (err) {
      if (!handleAuthFailure(err)) {
        setDetailError(err instanceof Error ? err.message : 'Unable to load booking details.');
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Enter both your staff email address and password.');
      return;
    }
    setLoggingIn(true);
    try {
      const loggedInUser = await loginAdmin(loginEmail.trim(), loginPassword);
      setUser(loggedInUser);
      setLoginPassword('');
      setApiNotice('');
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : 'Unable to sign in right now. Please try again.'
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const handleOpenForgotPassword = () => {
    setForgotEmail(loginEmail.trim());
    setForgotError('');
    setForgotSuccess('');
    setLoginError('');
    setShowForgotForm(true);
  };

  const handleBackToLogin = () => {
    setShowForgotForm(false);
    setForgotError('');
    setForgotSuccess('');
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');
    const trimmed = forgotEmail.trim();
    if (!trimmed) {
      setForgotError('Enter your registered staff email address.');
      return;
    }
    setForgotSubmitting(true);
    try {
      const res = await requestPasswordReset(trimmed);
      setForgotSuccess(
        res.message ||
          'If an active account matches that email address, a password reset link will be sent shortly.'
      );
    } catch (err) {
      setForgotError(
        err instanceof Error
          ? err.message
          : 'Unable to process your request right now. Please try again.'
      );
    } finally {
      setForgotSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } finally {
      setUser(null);
      setOverview(null);
      setBookings([]);
      setContacts([]);
      setSelectedBookingId(null);
      setDetail(null);
      setLoginError('');
    }
  };

  const handleRefreshAll = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        loadOverview(),
        activeSection === 'bookings' ? loadBookings() : loadContacts(),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSaveBookingUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail || !canManageBookings) return;
    setDetailError('');
    setDetailFeedback('');
    setSavingBooking(true);
    try {
      await updateAdminBooking(detail.booking.id, {
        status: editStatus,
        internal_notes: editInternalNotes,
        status_note: editStatusNote.trim() || undefined,
      });
      setEditStatusNote('');
      setDetailFeedback('Booking status and internal notes saved.');
      const refreshed = await fetchAdminBookingDetail(detail.booking.id);
      setDetail(refreshed);
      setEditStatus(refreshed.booking.status);
      setEditInternalNotes(refreshed.booking.internal_notes ?? '');
      await Promise.all([loadOverview(), loadBookings()]);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        setDetailError(err instanceof Error ? err.message : 'Could not update booking.');
      }
    } finally {
      setSavingBooking(false);
    }
  };

  const quoteTotalPreview = useMemo(() => {
    const total =
      parseAmount(fareAmount) +
      parseAmount(parkingFees) +
      parseAmount(dropoffFees) +
      parseAmount(tollsFees) -
      parseAmount(discountAmount);
    return Math.round(total * 100) / 100;
  }, [fareAmount, parkingFees, dropoffFees, tollsFees, discountAmount]);

  const handleSaveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail || !canManageQuotes) return;
    setDetailError('');
    setDetailFeedback('');

    const fare = Number(fareAmount);
    if (!Number.isFinite(fare) || fare <= 0) {
      setDetailError('Enter a base fare greater than £0.00.');
      return;
    }
    if (quoteTotalPreview < 0) {
      setDetailError('Discount cannot exceed the total quote amount.');
      return;
    }

    setSavingQuote(true);
    try {
      const res = await createAdminQuote(detail.booking.id, {
        fare_amount: fare,
        parking_fees: parseAmount(parkingFees),
        dropoff_fees: parseAmount(dropoffFees),
        congestion_or_tolls: parseAmount(tollsFees),
        discount_amount: parseAmount(discountAmount),
        terms_note: quoteTerms.trim() || undefined,
        quote_status: quoteSaveStatus,
      });
      setDetailFeedback(
        quoteSaveStatus === 'sent'
          ? `Quote v${res.version_number} (${formatGbp(res.total_amount)}) recorded as quoted. No email was sent automatically — follow up with the customer directly.`
          : `Quote draft v${res.version_number} (${formatGbp(res.total_amount)}) saved.`
      );
      const refreshed = await fetchAdminBookingDetail(detail.booking.id);
      setDetail(refreshed);
      setEditStatus(refreshed.booking.status);
      await Promise.all([loadOverview(), loadBookings()]);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        setDetailError(err instanceof Error ? err.message : 'Could not save quotation.');
      }
    } finally {
      setSavingQuote(false);
    }
  };

  const handleContactStatusChange = async (contactId: number, status: ContactStatus) => {
    if (!canManageBookings) return;
    setDashboardError('');
    setContactUpdatingId(contactId);
    try {
      await updateAdminContactStatus(contactId, status);
      setContacts((prev) => prev.map((c) => (c.id === contactId ? { ...c, status } : c)));
      await loadOverview();
    } catch (err) {
      if (!handleAuthFailure(err)) {
        setDashboardError(
          err instanceof Error ? err.message : 'Could not update contact enquiry status.'
        );
      }
    } finally {
      setContactUpdatingId(null);
    }
  };

  const inputClass =
    'mt-1 block h-10 w-full rounded-md border border-[#DCE3EA] bg-white px-3 text-sm text-[#202B38] placeholder:text-[#78889A] focus:border-[#0F7E69] focus:outline-none focus:ring-2 focus:ring-[#16A58A]/25';

  if (authChecking) {
    return (
      <>
        <SeoHead
          title="Staff Admin | GO CAB UK"
          description="Restricted GO CAB UK staff booking management dashboard."
          canonicalPath="/admin"
          noindex
        />
        <div className="mx-auto max-w-md px-4 py-20 text-center" aria-busy="true">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F6F8] text-[#10243A]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm text-[#506072]">Checking staff session…</p>
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <SeoHead
          title="Staff Sign In | GO CAB UK"
          description="Restricted GO CAB UK staff sign-in."
          canonicalPath="/admin"
          noindex
        />
        <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
          <div className="rounded-lg border border-[#DCE3EA] bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#10243A] text-white shrink-0">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#10243A]">GO CAB UK Staff Sign In</h1>
                <p className="text-xs text-[#506072]">
                  Authorised personnel only · Protected by server session &amp; CSRF
                </p>
              </div>
            </div>

            {apiNotice && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2 rounded-md border border-[#DCE3EA] bg-[#F3F6F8] px-3.5 py-2.5 text-xs text-[#344252]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-[#506072] mt-0.5" aria-hidden="true" />
                <span>{apiNotice}</span>
              </div>
            )}

            {showForgotForm ? (
              <div className="mt-6 space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-[#10243A]">Forgot your password?</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#506072]">
                    Enter your registered staff email address. If an active account matches, we will
                    send a single-use password reset link valid for 30 minutes.
                  </p>
                </div>

                {forgotSuccess ? (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-md border border-[#B6E0D6] bg-[#E6F4F1] px-3.5 py-3 text-sm text-[#0F5E4F]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{forgotSuccess}</span>
                  </div>
                ) : (
                  <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
                    <div>
                      <label
                        htmlFor="forgot-email"
                        className="block text-xs font-semibold text-[#10243A]"
                      >
                        Registered email address
                      </label>
                      <input
                        id="forgot-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className={inputClass}
                        placeholder="staff@gocabuk.co.uk"
                      />
                    </div>

                    {forgotError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-md border border-[#F2C6C2] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{forgotError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={forgotSubmitting}
                      className="h-11 w-full rounded-md bg-[#0F7E69] px-5 text-sm font-semibold text-white hover:bg-[#0D6B59] disabled:opacity-60 transition-colors"
                    >
                      {forgotSubmitting ? 'Sending reset link…' : 'Send Reset Link'}
                    </button>
                  </form>
                )}

                <button
                  type="button"
                  onClick={handleBackToLogin}
                  className="w-full text-center text-xs font-semibold text-[#10243A] hover:text-[#0F7E69] transition-colors"
                >
                  Back to Sign In
                </button>
              </div>
            ) : (
              <>
                <form onSubmit={handleLoginSubmit} noValidate className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="admin-email" className="block text-xs font-semibold text-[#10243A]">
                      Email address
                    </label>
                    <input
                      id="admin-email"
                      type="email"
                      required
                      autoComplete="username"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className={inputClass}
                      placeholder="staff@gocabuk.co.uk"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="admin-password"
                        className="block text-xs font-semibold text-[#10243A]"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={handleOpenForgotPassword}
                        className="text-xs font-semibold text-[#0F7E69] hover:text-[#0D6B59] hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <input
                      id="admin-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  {loginError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-md border border-[#F2C6C2] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loggingIn}
                    className="h-11 w-full rounded-md bg-[#10243A] px-5 text-sm font-semibold text-white hover:bg-[#1A3654] disabled:opacity-60 transition-colors"
                  >
                    {loggingIn ? 'Signing in…' : 'Sign In'}
                  </button>
                </form>

                <p className="mt-5 text-xs leading-relaxed text-[#506072]">
                  Need help signing in? Use{' '}
                  <button
                    type="button"
                    onClick={handleOpenForgotPassword}
                    className="font-semibold text-[#0F7E69] hover:underline"
                  >
                    Forgot password
                  </button>{' '}
                  to request a secure reset link, or contact a super administrator.
                </p>
              </>
            )}
          </div>
        </div>
      </>
    );
  }

  const bookingPageCount = Math.max(1, Math.ceil(bookingsTotal / PAGE_SIZE));
  const bookingCurrentPage = Math.floor(bookingOffset / PAGE_SIZE) + 1;
  const contactPageCount = Math.max(1, Math.ceil(contactsTotal / PAGE_SIZE));
  const contactCurrentPage = Math.floor(contactOffset / PAGE_SIZE) + 1;

  const canManageCms = user.permissions.includes('cms.manage');
  const canManageMedia = user.permissions.includes('media.manage');
  const canManageSeo = user.permissions.includes('seo.manage');
  const canManageFleet = user.permissions.includes('fleet.manage');

  return (
    <>
      <SeoHead
        title="Website CMS & Staff Dashboard | GO CAB UK"
        description="Restricted GO CAB UK CMS and staff administration portal."
        canonicalPath="/admin"
        noindex
      />

      <AdminLayout
        user={user}
        activeSection={activeSection}
        onSelectSection={selectSection}
        onLogout={handleLogout}
        breadcrumbExtra={breadcrumbExtra}
      >
        {activeSection === 'dashboard' && (
          <DashboardHome
            user={user}
            onNavigate={selectSection}
            onCreatePage={() => {
              setOpenCreatePage(true);
              setActiveSection('pages');
            }}
            onAuthFailure={handleAuthFailure}
          />
        )}

        {activeSection === 'pages' && (
          <PagesManager
            user={user}
            openCreateOnMount={openCreatePage}
            onCreateConsumed={() => setOpenCreatePage(false)}
            onBreadcrumbChange={setBreadcrumbExtra}
            onNotify={notify}
            onAuthFailure={handleAuthFailure}
          />
        )}

        {activeSection === 'patterns' && (
          <PatternsManager
            canManage={canManageCms}
            canManageMedia={canManageMedia}
            onNotify={notify}
            onAuthFailure={handleAuthFailure}
          />
        )}

        {activeSection === 'media' && (
          <MediaLibraryPanel
            canManage={canManageMedia}
            onNotify={notify}
            onAuthFailure={handleAuthFailure}
          />
        )}

        {activeSection === 'menus' && (
          <MenusManager
            canManage={canManageCms}
            onNotify={notify}
            onAuthFailure={handleAuthFailure}
          />
        )}

        {activeSection === 'fleet' && (
          <FleetContentManager
            canManage={canManageFleet}
            canManageMedia={canManageMedia}
            onNotify={notify}
            onAuthFailure={handleAuthFailure}
          />
        )}

        {activeSection === 'redirects' && (
          <RedirectsManager
            canManage={canManageSeo}
            onNotify={notify}
            onAuthFailure={handleAuthFailure}
          />
        )}

        {activeSection === 'seo' && (
          <SeoSettingsPanel
            canManage={canManageSeo}
            onNotify={notify}
            onAuthFailure={handleAuthFailure}
          />
        )}

        {activeSection === 'users' && (
          <UsersRolesManager
            currentUser={user}
            onNotify={notify}
            onAuthFailure={handleAuthFailure}
          />
        )}

        {activeSection === 'settings' && (
          <SiteSettingsPanel
            user={user}
            onNotify={notify}
            onAuthFailure={handleAuthFailure}
          />
        )}

        {(activeSection === 'bookings' || activeSection === 'contacts') && (
          <div>
            {/* Enquiries Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#DCE3EA] pb-5">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">
                  {activeSection === 'bookings' ? 'Booking Enquiries' : 'Contact Enquiries'}
                </h1>
                <p className="mt-1 text-sm text-[#506072]">
                  Manage customer quotes, booking statuses, and website messages.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRefreshAll}
                disabled={refreshing}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#DCE3EA] bg-white px-3.5 text-sm font-medium text-[#10243A] hover:bg-[#F3F6F8] disabled:opacity-60 self-start sm:self-auto"
              >
                <RefreshCw
                  className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                Refresh
              </button>
            </div>

            {/* Overview counters */}
            {overview && (
              <section aria-label="Enquiry summary counters" className="mt-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {[
                    { label: 'Total Bookings', value: overview.total_bookings },
                    { label: 'Today (UTC)', value: overview.today_enquiries_utc },
                    { label: 'New Enquiries', value: overview.by_status.enquiry_received },
                    { label: 'Quote Prepared', value: overview.by_status.quote_prepared },
                    { label: 'Quoted', value: overview.by_status.quote_sent },
                    { label: 'Confirmed', value: overview.by_status.booking_confirmed },
                    { label: 'Completed', value: overview.by_status.journey_completed },
                    { label: 'Cancelled', value: overview.by_status.cancelled },
                    { label: 'New Messages', value: overview.contact_new },
                    { label: 'Total Messages', value: overview.contact_total },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-lg border border-[#DCE3EA] bg-white p-3.5"
                    >
                      <p className="text-xs font-medium text-[#506072]">{stat.label}</p>
                      <p className="mt-1 text-2xl font-bold text-[#10243A] tabular-nums">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {dashboardError && (
              <div
                role="alert"
                className="mt-5 flex items-center gap-2 rounded-md border border-[#F2C6C2] bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{dashboardError}</span>
              </div>
            )}

        {/* BOOKINGS TAB */}
        {activeSection === 'bookings' && (
          <section className="mt-5 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setBookingOffset(0);
                setBookingSearch(bookingSearchInput.trim());
              }}
              className="grid grid-cols-1 gap-3 rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-4">
                <label
                  htmlFor="bk-search"
                  className="block text-xs font-semibold text-[#10243A]"
                >
                  Search ref, name, email, phone, or location
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#78889A]"
                    aria-hidden="true"
                  />
                  <input
                    id="bk-search"
                    type="text"
                    value={bookingSearchInput}
                    onChange={(e) => setBookingSearchInput(e.target.value)}
                    placeholder="e.g. GCU- or Heathrow"
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="bk-status"
                  className="block text-xs font-semibold text-[#10243A]"
                >
                  Status
                </label>
                <select
                  id="bk-status"
                  value={bookingStatusFilter}
                  onChange={(e) => {
                    setBookingOffset(0);
                    setBookingStatusFilter(e.target.value as BookingStatus | '');
                  }}
                  className={inputClass}
                >
                  <option value="">All statuses</option>
                  {ALL_BOOKING_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {BOOKING_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="bk-from"
                  className="block text-xs font-semibold text-[#10243A]"
                >
                  Pickup from
                </label>
                <input
                  id="bk-from"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setBookingOffset(0);
                    setDateFrom(e.target.value);
                  }}
                  className={inputClass}
                />
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="bk-to" className="block text-xs font-semibold text-[#10243A]">
                  Pickup to
                </label>
                <input
                  id="bk-to"
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setBookingOffset(0);
                    setDateTo(e.target.value);
                  }}
                  className={inputClass}
                />
              </div>

              <div className="flex gap-2 lg:col-span-1">
                <button
                  type="submit"
                  className="h-10 w-full rounded-md bg-[#0F7E69] px-3 text-sm font-semibold text-white hover:bg-[#0C6957]"
                >
                  Apply
                </button>
              </div>
            </form>

            {(bookingSearch || bookingStatusFilter || dateFrom || dateTo) && (
              <div className="flex items-center gap-3 text-xs">
                <span className="text-[#506072]">
                  Showing {bookingsTotal} matching enquir{bookingsTotal === 1 ? 'y' : 'ies'}.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setBookingSearchInput('');
                    setBookingSearch('');
                    setBookingStatusFilter('');
                    setDateFrom('');
                    setDateTo('');
                    setBookingOffset(0);
                  }}
                  className="font-semibold text-[#0F7E69] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            )}

            {bookingsLoading ? (
              <p className="rounded-lg border border-[#DCE3EA] bg-white p-8 text-center text-sm text-[#506072]">
                Loading booking enquiries…
              </p>
            ) : bookings.length === 0 ? (
              <div className="rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-8 text-center text-sm text-[#506072]">
                No booking enquiries found for the current filters.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-[#DCE3EA] bg-white">
                <table className="min-w-full divide-y divide-[#DCE3EA] text-left text-sm">
                  <thead className="bg-[#F3F6F8] text-xs uppercase tracking-wide text-[#506072]">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Reference
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Journey
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Pickup (UK)
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Customer
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Group / Vehicle
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Latest Quote
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Status
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE3EA]">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-4 py-3 font-semibold text-[#10243A] tabular-nums whitespace-nowrap">
                          {b.reference}
                          <span className="block text-[11px] font-normal text-[#506072]">
                            {b.journey_type === 'return' ? 'Return' : 'One-way'}
                          </span>
                        </td>
                        <td className="px-4 py-3 min-w-[200px] text-[#202B38]">
                          <p className="font-medium break-words">{b.pickup_location}</p>
                          <p className="text-xs text-[#506072] break-words">
                            &rarr; {b.destination}
                          </p>
                        </td>
                        <td className="px-4 py-3 tabular-nums whitespace-nowrap text-[#202B38]">
                          {b.pickup_date} {b.pickup_time}
                          {b.journey_type === 'return' && b.return_date && (
                            <span className="block text-xs text-[#506072]">
                              Ret: {b.return_date} {b.return_time ?? ''}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[#202B38]">
                          <p className="font-medium">{b.customer_name}</p>
                          <p className="text-xs text-[#506072]">{b.customer_email}</p>
                          <p className="text-xs text-[#506072] tabular-nums">{b.customer_phone}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-[#202B38]">
                          <p>{b.vehicle_category_name ?? getVehicleLabel(b.vehicle_preference)}</p>
                          <p className="text-xs text-[#506072] tabular-nums">
                            {b.passengers} pax · {b.suitcases} bags · {b.hand_luggage} hand
                          </p>
                        </td>
                        <td className="px-4 py-3 tabular-nums whitespace-nowrap text-[#10243A]">
                          {b.latest_quote_total !== null ? (
                            <>
                              <span className="font-semibold">
                                {formatGbp(b.latest_quote_total)}
                              </span>
                              <span className="block text-[11px] uppercase text-[#506072]">
                                {b.latest_quote_status ?? 'draft'}
                              </span>
                            </>
                          ) : (
                            <span className="text-xs text-[#78889A]">Not quoted</span>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${STATUS_BADGE_CLASS[b.status]}`}
                          >
                            {BOOKING_STATUS_LABELS[b.status]}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => openBookingDetail(b.id, e.currentTarget)}
                            className="rounded-md border border-[#DCE3EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#10243A] hover:border-[#0F7E69] hover:text-[#0F7E69]"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {bookingsTotal > PAGE_SIZE && (
              <div className="flex items-center justify-between text-sm text-[#506072]">
                <span className="tabular-nums">
                  Page {bookingCurrentPage} of {bookingPageCount} ({bookingsTotal} total)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={bookingOffset === 0}
                    onClick={() => setBookingOffset((prev) => Math.max(0, prev - PAGE_SIZE))}
                    className="rounded-md border border-[#DCE3EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#10243A] disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={bookingOffset + PAGE_SIZE >= bookingsTotal}
                    onClick={() => setBookingOffset((prev) => prev + PAGE_SIZE)}
                    className="rounded-md border border-[#DCE3EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#10243A] disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* CONTACTS TAB */}
        {activeSection === 'contacts' && (
          <section className="mt-5 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setContactOffset(0);
                setContactSearch(contactSearchInput.trim());
              }}
              className="grid grid-cols-1 gap-3 rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-5">
                <label
                  htmlFor="ct-search"
                  className="block text-xs font-semibold text-[#10243A]"
                >
                  Search reference, name, email, organisation, or message
                </label>
                <input
                  id="ct-search"
                  type="text"
                  value={contactSearchInput}
                  onChange={(e) => setContactSearchInput(e.target.value)}
                  placeholder="e.g. MSG- or corporate"
                  className={inputClass}
                />
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="ct-status"
                  className="block text-xs font-semibold text-[#10243A]"
                >
                  Status
                </label>
                <select
                  id="ct-status"
                  value={contactStatusFilter}
                  onChange={(e) => {
                    setContactOffset(0);
                    setContactStatusFilter(e.target.value as ContactStatus | '');
                  }}
                  className={inputClass}
                >
                  <option value="">All statuses</option>
                  {ALL_CONTACT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {CONTACT_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="ct-type" className="block text-xs font-semibold text-[#10243A]">
                  Enquiry type
                </label>
                <select
                  id="ct-type"
                  value={contactTypeFilter}
                  onChange={(e) => {
                    setContactOffset(0);
                    setContactTypeFilter(e.target.value as ContactEnquiryType | '');
                  }}
                  className={inputClass}
                >
                  <option value="">All types</option>
                  <option value="general">General</option>
                  <option value="corporate">Corporate</option>
                  <option value="feedback">Feedback</option>
                </select>
              </div>

              <div className="lg:col-span-1">
                <button
                  type="submit"
                  className="h-10 w-full rounded-md bg-[#0F7E69] px-3 text-sm font-semibold text-white hover:bg-[#0C6957]"
                >
                  Apply
                </button>
              </div>
            </form>

            {(contactSearch || contactStatusFilter || contactTypeFilter) && (
              <div className="flex items-center gap-3 text-xs">
                <span className="text-[#506072]">
                  Showing {contactsTotal} matching message{contactsTotal === 1 ? '' : 's'}.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setContactSearchInput('');
                    setContactSearch('');
                    setContactStatusFilter('');
                    setContactTypeFilter('');
                    setContactOffset(0);
                  }}
                  className="font-semibold text-[#0F7E69] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            )}

            {contactsLoading ? (
              <p className="rounded-lg border border-[#DCE3EA] bg-white p-8 text-center text-sm text-[#506072]">
                Loading contact enquiries…
              </p>
            ) : contacts.length === 0 ? (
              <div className="rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-8 text-center text-sm text-[#506072]">
                No contact enquiries found for the current filters.
              </div>
            ) : (
              <div className="divide-y divide-[#DCE3EA] rounded-lg border border-[#DCE3EA] bg-white">
                {contacts.map((c) => {
                  const telHref = c.phone ? formatTelUrl(c.phone) : null;
                  const waHref = c.phone
                    ? formatWhatsAppUrl(
                        c.phone,
                        `Hello ${c.name}, thank you for contacting GO CAB UK (Ref: ${c.reference}).`
                      )
                    : null;
                  return (
                    <article key={c.id} className="p-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-sm font-semibold text-[#10243A]">{c.name}</h2>
                            <span className="rounded bg-[#F3F6F8] px-2 py-0.5 text-[11px] font-medium uppercase text-[#506072]">
                              {c.enquiry_type}
                            </span>
                            <span
                              className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${CONTACT_BADGE_CLASS[c.status]}`}
                            >
                              {CONTACT_STATUS_LABELS[c.status]}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#506072]">
                            <span className="tabular-nums font-medium text-[#10243A]">
                              {c.reference}
                            </span>{' '}
                            · Received {formatTimestampUtc(c.created_at)}
                            {c.organisation ? ` · ${c.organisation}` : ''}
                          </p>
                        </div>

                        {canManageBookings && (
                          <div className="shrink-0">
                            <label htmlFor={`contact-status-${c.id}`} className="sr-only">
                              Status for {c.reference}
                            </label>
                            <select
                              id={`contact-status-${c.id}`}
                              disabled={contactUpdatingId === c.id}
                              value={c.status}
                              onChange={(e) =>
                                handleContactStatusChange(c.id, e.target.value as ContactStatus)
                              }
                              className="h-9 rounded-md border border-[#DCE3EA] bg-white px-2.5 text-xs font-medium text-[#10243A] disabled:opacity-60"
                            >
                              {ALL_CONTACT_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {CONTACT_STATUS_LABELS[st]}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>

                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#202B38]">
                        {c.message}
                      </p>

                      <div className="flex flex-wrap gap-3 text-xs">
                        <a
                          href={`mailto:${encodeURIComponent(c.email)}`}
                          className="inline-flex items-center gap-1 font-semibold text-[#0F7E69] hover:underline"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          {c.email}
                        </a>
                        {telHref && c.phone && (
                          <a
                            href={telHref}
                            className="inline-flex items-center gap-1 font-semibold text-[#10243A] hover:underline tabular-nums"
                          >
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            {c.phone}
                          </a>
                        )}
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#0F7E69] hover:underline"
                          >
                            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            WhatsApp
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {contactsTotal > PAGE_SIZE && (
              <div className="flex items-center justify-between text-sm text-[#506072]">
                <span className="tabular-nums">
                  Page {contactCurrentPage} of {contactPageCount} ({contactsTotal} total)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={contactOffset === 0}
                    onClick={() => setContactOffset((prev) => Math.max(0, prev - PAGE_SIZE))}
                    className="rounded-md border border-[#DCE3EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#10243A] disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={contactOffset + PAGE_SIZE >= contactsTotal}
                    onClick={() => setContactOffset((prev) => prev + PAGE_SIZE)}
                    className="rounded-md border border-[#DCE3EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#10243A] disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
          </div>
        )}
      </AdminLayout>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      {/* BOOKING DETAIL DRAWER */}
      {selectedBookingId !== null && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#10243A]/40"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-detail-heading"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeDetailDrawer();
            }
          }}
        >
          <div className="relative h-full w-full max-w-2xl overflow-y-auto bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#DCE3EA] bg-white px-5 py-4">
              <div>
                <h2
                  id="booking-detail-heading"
                  className="text-lg font-bold text-[#10243A] tabular-nums"
                >
                  {detail ? detail.booking.reference : 'Booking Detail'}
                </h2>
                {detail && (
                  <p className="text-xs text-[#506072]">
                    Submitted {formatTimestampUtc(detail.booking.created_at)}
                  </p>
                )}
              </div>
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={closeDetailDrawer}
                aria-label="Close booking detail drawer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCE3EA] text-[#10243A] hover:bg-[#F3F6F8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-6">
              {detailLoading && (
                <p className="py-10 text-center text-sm text-[#506072]">Loading booking details…</p>
              )}

              {detailError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-[#F2C6C2] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{detailError}</span>
                </div>
              )}

              {detailFeedback && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-md border border-[#B6E0D6] bg-[#E6F4F1] px-3.5 py-2.5 text-sm text-[#0F5E4F]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{detailFeedback}</span>
                </div>
              )}

              {detail && (() => {
                const b = detail.booking;
                const telHref = formatTelUrl(b.customer_phone);
                const waHref = formatWhatsAppUrl(
                  b.customer_phone,
                  `Hello ${b.customer_name}, regarding your GO CAB UK enquiry ${b.reference} (${b.pickup_location} to ${b.destination} on ${b.pickup_date} at ${b.pickup_time}).`
                );
                return (
                  <>
                    {/* Quick contact links */}
                    <section className="rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#10243A]">{b.customer_name}</p>
                          <p className="text-xs text-[#506072]">{b.customer_email}</p>
                          <p className="text-xs text-[#506072] tabular-nums">{b.customer_phone}</p>
                          {(b.customer_name !== b.master_customer_name ||
                            b.customer_phone !== b.master_customer_phone) && (
                            <p className="mt-1.5 rounded bg-white px-2 py-1 text-[11px] text-[#344252] border border-[#DCE3EA]">
                              Master record on file: <strong>{b.master_customer_name}</strong> ·{' '}
                              <span className="tabular-nums">{b.master_customer_phone}</span>
                            </p>
                          )}
                        </div>
                        <span
                          className={`rounded border px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE_CLASS[b.status]}`}
                        >
                          {BOOKING_STATUS_LABELS[b.status]}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {telHref && (
                          <a
                            href={telHref}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DCE3EA] bg-white px-3 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8]"
                          >
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            Call Customer
                          </a>
                        )}
                        <a
                          href={`mailto:${encodeURIComponent(b.customer_email)}?subject=${encodeURIComponent(`GO CAB UK Enquiry ${b.reference}`)}`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DCE3EA] bg-white px-3 text-xs font-semibold text-[#10243A] hover:bg-[#F3F6F8]"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          Email Customer
                        </a>
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0F7E69] px-3 text-xs font-semibold text-white hover:bg-[#0C6957]"
                          >
                            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            WhatsApp Follow-up
                          </a>
                        )}
                      </div>
                    </section>

                    {/* Journey details */}
                    <section>
                      <h3 className="text-sm font-semibold text-[#10243A]">Journey Details</h3>
                      <dl className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm border-t border-[#DCE3EA] pt-3">
                        <div>
                          <dt className="text-xs text-[#506072]">Pickup</dt>
                          <dd className="font-medium text-[#10243A] break-words">
                            {b.pickup_location}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#506072]">Destination</dt>
                          <dd className="font-medium text-[#10243A] break-words">
                            {b.destination}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#506072]">Outbound (UK time)</dt>
                          <dd className="font-medium text-[#10243A] tabular-nums">
                            {b.pickup_date} at {b.pickup_time}
                          </dd>
                        </div>
                        {b.journey_type === 'return' && b.return_date && (
                          <div>
                            <dt className="text-xs text-[#506072]">Return (UK time)</dt>
                            <dd className="font-medium text-[#10243A] tabular-nums">
                              {b.return_date} at {b.return_time ?? '—'}
                            </dd>
                          </div>
                        )}
                        <div>
                          <dt className="text-xs text-[#506072]">Passengers &amp; Luggage</dt>
                          <dd className="font-medium text-[#10243A] tabular-nums">
                            {b.passengers} pax · {b.suitcases} suitcases · {b.hand_luggage} hand
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#506072]">Vehicle Preference</dt>
                          <dd className="font-medium text-[#10243A]">
                            {b.vehicle_category_name ?? getVehicleLabel(b.vehicle_preference)}
                          </dd>
                        </div>
                        {b.flight_number && (
                          <div>
                            <dt className="text-xs text-[#506072]">Flight Number</dt>
                            <dd className="font-medium text-[#10243A]">{b.flight_number}</dd>
                          </div>
                        )}
                        {b.source_path && (
                          <div>
                            <dt className="text-xs text-[#506072]">Source Page</dt>
                            <dd className="font-medium text-[#10243A] break-all">
                              {b.source_path}
                            </dd>
                          </div>
                        )}
                        {b.customer_notes && (
                          <div className="sm:col-span-2">
                            <dt className="text-xs text-[#506072]">Customer Notes</dt>
                            <dd className="mt-0.5 whitespace-pre-wrap text-[#202B38]">
                              {b.customer_notes}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </section>

                    {detail.journeys.length > 0 && (
                      <section className="border-t border-[#DCE3EA] pt-5">
                        <h3 className="text-sm font-semibold text-[#10243A]">Journey Legs</h3>
                        <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                          {detail.journeys.map((leg) => (
                            <li
                              key={leg.id}
                              className="rounded-md border border-[#DCE3EA] bg-[#F8FAFC] p-3 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold uppercase text-[#10243A]">
                                  {leg.leg_type}
                                </span>
                                <span className="rounded bg-white border border-[#DCE3EA] px-2 py-0.5 text-[11px] font-medium text-[#506072]">
                                  {leg.status.replace(/_/g, ' ')}
                                </span>
                              </div>
                              <p className="text-[#202B38] tabular-nums">
                                Scheduled (UK time): {leg.scheduled_at.slice(0, 16)}
                              </p>
                              <p className="text-[11px] text-[#506072]">
                                {leg.driver_id !== null
                                  ? `Driver ID #${leg.driver_id}`
                                  : 'No driver allocated'}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}

                    {/* Status & Internal Notes */}
                    <section className="border-t border-[#DCE3EA] pt-5">
                      <h3 className="text-sm font-semibold text-[#10243A]">
                        Status &amp; Internal Notes
                      </h3>
                      {canManageBookings ? (
                        <form onSubmit={handleSaveBookingUpdate} className="mt-3 space-y-3">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor="detail-status"
                                className="block text-xs font-semibold text-[#10243A]"
                              >
                                Booking status
                              </label>
                              <select
                                id="detail-status"
                                value={editStatus}
                                onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                                className={inputClass}
                              >
                                {ALL_BOOKING_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {BOOKING_STATUS_LABELS[st]}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label
                                htmlFor="detail-status-note"
                                className="block text-xs font-semibold text-[#10243A]"
                              >
                                Status change note (optional)
                              </label>
                              <input
                                id="detail-status-note"
                                type="text"
                                maxLength={500}
                                value={editStatusNote}
                                onChange={(e) => setEditStatusNote(e.target.value)}
                                placeholder="e.g. Checked Heathrow availability"
                                className={inputClass}
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="detail-internal-notes"
                              className="block text-xs font-semibold text-[#10243A]"
                            >
                              Internal staff notes (never shown to customer)
                            </label>
                            <textarea
                              id="detail-internal-notes"
                              rows={3}
                              maxLength={5000}
                              value={editInternalNotes}
                              onChange={(e) => setEditInternalNotes(e.target.value)}
                              className="mt-1 block w-full rounded-md border border-[#DCE3EA] bg-white px-3 py-2 text-sm text-[#202B38] focus:border-[#0F7E69] focus:outline-none focus:ring-2 focus:ring-[#16A58A]/25"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={savingBooking}
                            className="h-10 rounded-md bg-[#10243A] px-4 text-sm font-semibold text-white hover:bg-[#1A3654] disabled:opacity-60"
                          >
                            {savingBooking ? 'Saving…' : 'Save Status & Notes'}
                          </button>
                        </form>
                      ) : (
                        <p className="mt-2 text-xs text-[#506072]">
                          Your account has read-only booking access (requires{' '}
                          <code className="rounded bg-[#F3F6F8] px-1 py-0.5 text-[11px]">
                            bookings.manage
                          </code>
                          ).
                        </p>
                      )}
                    </section>

                    {/* Manual Quotation Entry */}
                    <section className="border-t border-[#DCE3EA] pt-5">
                      <h3 className="text-sm font-semibold text-[#10243A]">
                        Record Written Quotation (GBP)
                      </h3>
                      <p className="mt-1 text-xs text-[#506072]">
                        Creates a new versioned quote record in MySQL. Saving as &ldquo;Quoted
                        (sent)&rdquo; updates the status only — automated email sending is scheduled
                        for Phase 6 SMTP.
                      </p>

                      {canManageQuotes ? (
                        <form onSubmit={handleSaveQuote} className="mt-3 space-y-3">
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <div>
                              <label
                                htmlFor="q-fare"
                                className="block text-xs font-semibold text-[#10243A]"
                              >
                                Base fare (£) *
                              </label>
                              <input
                                id="q-fare"
                                type="number"
                                min="0.01"
                                max="25000"
                                step="0.01"
                                required
                                value={fareAmount}
                                onChange={(e) => setFareAmount(e.target.value)}
                                className={`${inputClass} tabular-nums`}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="q-parking"
                                className="block text-xs font-semibold text-[#10243A]"
                              >
                                Parking (£)
                              </label>
                              <input
                                id="q-parking"
                                type="number"
                                min="0"
                                max="5000"
                                step="0.01"
                                value={parkingFees}
                                onChange={(e) => setParkingFees(e.target.value)}
                                className={`${inputClass} tabular-nums`}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="q-dropoff"
                                className="block text-xs font-semibold text-[#10243A]"
                              >
                                Drop-off (£)
                              </label>
                              <input
                                id="q-dropoff"
                                type="number"
                                min="0"
                                max="5000"
                                step="0.01"
                                value={dropoffFees}
                                onChange={(e) => setDropoffFees(e.target.value)}
                                className={`${inputClass} tabular-nums`}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="q-tolls"
                                className="block text-xs font-semibold text-[#10243A]"
                              >
                                Tolls / ULEZ (£)
                              </label>
                              <input
                                id="q-tolls"
                                type="number"
                                min="0"
                                max="5000"
                                step="0.01"
                                value={tollsFees}
                                onChange={(e) => setTollsFees(e.target.value)}
                                className={`${inputClass} tabular-nums`}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="q-discount"
                                className="block text-xs font-semibold text-[#10243A]"
                              >
                                Discount (£)
                              </label>
                              <input
                                id="q-discount"
                                type="number"
                                min="0"
                                max="25000"
                                step="0.01"
                                value={discountAmount}
                                onChange={(e) => setDiscountAmount(e.target.value)}
                                className={`${inputClass} tabular-nums`}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="q-state"
                                className="block text-xs font-semibold text-[#10243A]"
                              >
                                Record as
                              </label>
                              <select
                                id="q-state"
                                value={quoteSaveStatus}
                                onChange={(e) =>
                                  setQuoteSaveStatus(e.target.value as 'draft' | 'sent')
                                }
                                className={inputClass}
                              >
                                <option value="draft">Draft</option>
                                <option value="sent">Quoted (sent manually)</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="q-terms"
                              className="block text-xs font-semibold text-[#10243A]"
                            >
                              Quote terms / note (optional)
                            </label>
                            <textarea
                              id="q-terms"
                              rows={2}
                              maxLength={2000}
                              value={quoteTerms}
                              onChange={(e) => setQuoteTerms(e.target.value)}
                              placeholder="e.g. Includes 60 minutes waiting time after landing."
                              className="mt-1 block w-full rounded-md border border-[#DCE3EA] bg-white px-3 py-2 text-sm text-[#202B38] focus:border-[#0F7E69] focus:outline-none focus:ring-2 focus:ring-[#16A58A]/25"
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-[#F3F6F8] px-3.5 py-2.5">
                            <span className="text-sm font-semibold text-[#10243A] tabular-nums">
                              Calculated Total: {formatGbp(quoteTotalPreview)}
                            </span>
                            <button
                              type="submit"
                              disabled={savingQuote}
                              className="h-9 rounded-md bg-[#0F7E69] px-4 text-xs font-semibold text-white hover:bg-[#0C6957] disabled:opacity-60"
                            >
                              {savingQuote ? 'Saving quote…' : 'Save Quotation'}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <p className="mt-2 text-xs text-[#506072]">
                          Your account does not have permission to create quotes (requires{' '}
                          <code className="rounded bg-[#F3F6F8] px-1 py-0.5 text-[11px]">
                            quotes.manage
                          </code>
                          ).
                        </p>
                      )}

                      {detail.quotes.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xs font-semibold uppercase tracking-wide text-[#506072]">
                            Quote History
                          </h4>
                          <ul className="mt-2 divide-y divide-[#DCE3EA] rounded-md border border-[#DCE3EA] text-xs">
                            {detail.quotes.map((q) => (
                              <li key={q.id} className="p-3 space-y-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-semibold text-[#10243A] tabular-nums">
                                    v{q.version_number} · {formatGbp(q.total_amount)} {q.currency}
                                  </span>
                                  <span className="uppercase text-[#506072]">{q.status}</span>
                                </div>
                                <p className="text-[#506072] tabular-nums">
                                  Fare {formatGbp(q.fare_amount)} · Parking{' '}
                                  {formatGbp(q.parking_fees)} · Drop-off {formatGbp(q.dropoff_fees)}{' '}
                                  · Tolls {formatGbp(q.congestion_or_tolls)} · Discount{' '}
                                  {formatGbp(q.discount_amount)}
                                </p>
                                {q.terms_note && (
                                  <p className="text-[#202B38]">{q.terms_note}</p>
                                )}
                                <p className="text-[11px] text-[#78889A]">
                                  {formatTimestampUtc(q.created_at)}
                                  {q.created_by_name ? ` · ${q.created_by_name}` : ''}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </section>

                    {/* Status History */}
                    {detail.status_history.length > 0 && (
                      <section className="border-t border-[#DCE3EA] pt-5">
                        <h3 className="text-sm font-semibold text-[#10243A]">Status History</h3>
                        <ul className="mt-2 space-y-2 text-xs">
                          {detail.status_history.map((h) => (
                            <li
                              key={h.id}
                              className="rounded-md border border-[#DCE3EA] bg-[#F8FAFC] p-2.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-[#10243A]">
                                  {h.from_status
                                    ? `${BOOKING_STATUS_LABELS[h.from_status] ?? h.from_status} → `
                                    : ''}
                                  {BOOKING_STATUS_LABELS[h.to_status] ?? h.to_status}
                                </span>
                                <span className="text-[#506072] tabular-nums">
                                  {formatTimestampUtc(h.created_at)}
                                </span>
                              </div>
                              {h.note && <p className="mt-1 text-[#202B38]">{h.note}</p>}
                              {h.changed_by_name && (
                                <p className="mt-0.5 text-[11px] text-[#78889A]">
                                  By {h.changed_by_name}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
