import type {
  AdminBookingDetail,
  AdminBookingSummary,
  AdminContactRecord,
  AdminOverview,
  AdminUser,
  BookingEnquiryInput,
  BookingStatus,
  BookingSubmissionResult,
  ContactEnquiryInput,
  ContactEnquiryType,
  ContactStatus,
  ContactSubmissionResult,
} from '../types/booking';

const API_BASE = '/api/v1';

/** In-memory CSRF token for cookie-authenticated staff mutations. Never stored in localStorage. */
let csrfToken: string | null = null;

export function getCsrfToken(): string | null {
  return csrfToken;
}

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  enquiry_received: 'New Enquiry',
  quote_prepared: 'Quote Prepared',
  quote_sent: 'Quoted',
  customer_accepted: 'Customer Accepted',
  quote_rejected: 'Quote Declined',
  booking_confirmed: 'Confirmed',
  journey_allocated: 'Driver Allocated',
  journey_completed: 'Completed',
  cancelled: 'Cancelled',
};

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  spam: 'Spam',
};

export const ALL_BOOKING_STATUSES: BookingStatus[] = [
  'enquiry_received',
  'quote_prepared',
  'quote_sent',
  'customer_accepted',
  'quote_rejected',
  'booking_confirmed',
  'journey_allocated',
  'journey_completed',
  'cancelled',
];

export const ALL_CONTACT_STATUSES: ContactStatus[] = ['new', 'in_progress', 'resolved', 'spam'];

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(
    message: string,
    status: number,
    code: string,
    fields: Record<string, string> = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

interface ApiSuccessEnvelope<T> {
  ok: true;
  data: T;
}

interface ApiErrorEnvelope {
  ok: false;
  error?: {
    code?: string;
    message?: string;
    fields?: Record<string, string>;
  };
}

type ApiEnvelope<T> = ApiSuccessEnvelope<T> | ApiErrorEnvelope;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  includeCsrf?: boolean;
}

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, includeCsrf = false } = options;
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (includeCsrf && csrfToken) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the booking service. Please check your connection or try again shortly.',
      0,
      'network_error'
    );
  }

  let payload: ApiEnvelope<T> | null = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      payload = (await response.json()) as ApiEnvelope<T>;
    } catch {
      payload = null;
    }
  }

  if (response.status === 401 && path !== '/auth/login') {
    csrfToken = null;
  }

  if (!response.ok || !payload || !payload.ok) {
    const errObj = payload && !payload.ok ? payload.error : undefined;
    const defaultMessage =
      response.status === 404 || response.status === 502 || response.status === 503
        ? 'The booking service is temporarily unavailable. Your enquiry has not been submitted — please try again later.'
        : response.status === 429
          ? 'Too many requests. Please wait a few minutes and try again.'
          : response.status === 401
            ? 'Authentication required. Please sign in to continue.'
            : response.status === 403
              ? 'You do not have permission to perform this action.'
              : 'Request could not be completed. Please try again.';

    throw new ApiError(
      errObj?.message || defaultMessage,
      response.status,
      errObj?.code || `http_${response.status}`,
      errObj?.fields && typeof errObj.fields === 'object' ? errObj.fields : {}
    );
  }

  return payload.data;
}

/* ---------------- Public Website Endpoints ---------------- */

export async function submitBookingEnquiry(
  input: BookingEnquiryInput
): Promise<BookingSubmissionResult> {
  return apiRequest<BookingSubmissionResult>('/public/bookings', {
    method: 'POST',
    body: input,
  });
}

export async function submitContactEnquiry(
  input: ContactEnquiryInput
): Promise<ContactSubmissionResult> {
  return apiRequest<ContactSubmissionResult>('/public/contact', {
    method: 'POST',
    body: input,
  });
}

/* ---------------- Staff Authentication Endpoints ---------------- */

interface SessionResponse {
  user: AdminUser;
  auth_mode: string;
  csrf_token?: string | null;
}

export async function getSession(): Promise<AdminUser | null> {
  try {
    const data = await apiRequest<SessionResponse>('/auth/me');
    csrfToken = data.csrf_token ?? null;
    return data.user;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      csrfToken = null;
      return null;
    }
    throw err;
  }
}

export async function loginAdmin(email: string, password: string): Promise<AdminUser> {
  const data = await apiRequest<SessionResponse>('/auth/login', {
    method: 'POST',
    body: {
      email,
      password,
      auth_mode: 'cookie',
    },
  });
  csrfToken = data.csrf_token ?? null;
  return data.user;
}

export async function logoutAdmin(): Promise<void> {
  try {
    await apiRequest<{ logged_out: boolean }>('/auth/logout', {
      method: 'POST',
      includeCsrf: true,
    });
  } finally {
    csrfToken = null;
  }
}

export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/auth/forgot-password', {
    method: 'POST',
    body: { email },
  });
}

export async function confirmPasswordReset(
  token: string,
  newPassword: string,
  confirmPassword: string
): Promise<{ reset: boolean }> {
  return apiRequest<{ reset: boolean }>('/auth/reset-password', {
    method: 'POST',
    body: {
      token,
      new_password: newPassword,
      confirm_password: confirmPassword,
    },
  });
}

/* ---------------- Protected Admin Endpoints ---------------- */

export async function fetchAdminOverview(): Promise<AdminOverview> {
  return apiRequest<AdminOverview>('/admin/overview');
}

export interface BookingListParams {
  q?: string;
  status?: BookingStatus | '';
  date_from?: string;
  date_to?: string;
  limit?: number;
  offset?: number;
}

export interface BookingListResponse {
  bookings: AdminBookingSummary[];
  total: number;
  limit: number;
  offset: number;
}

export async function fetchAdminBookings(
  params: BookingListParams = {}
): Promise<BookingListResponse> {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.status) qs.set('status', params.status);
  if (params.date_from) qs.set('date_from', params.date_from);
  if (params.date_to) qs.set('date_to', params.date_to);
  if (params.limit !== undefined) qs.set('limit', String(params.limit));
  if (params.offset !== undefined) qs.set('offset', String(params.offset));
  const query = qs.toString();
  return apiRequest<BookingListResponse>(`/admin/bookings${query ? `?${query}` : ''}`);
}

export async function fetchAdminBookingDetail(id: number): Promise<AdminBookingDetail> {
  return apiRequest<AdminBookingDetail>(`/admin/bookings/${encodeURIComponent(String(id))}`);
}

export interface UpdateBookingPayload {
  status?: BookingStatus;
  internal_notes?: string;
  status_note?: string;
}

export async function updateAdminBooking(
  id: number,
  payload: UpdateBookingPayload
): Promise<{ id: number; status: BookingStatus; internal_notes: string | null }> {
  return apiRequest(`/admin/bookings/${encodeURIComponent(String(id))}`, {
    method: 'PATCH',
    body: payload,
    includeCsrf: true,
  });
}

export interface CreateQuotePayload {
  fare_amount: number;
  parking_fees?: number;
  dropoff_fees?: number;
  congestion_or_tolls?: number;
  discount_amount?: number;
  terms_note?: string;
  quote_status: 'draft' | 'sent';
}

export interface CreateQuoteResponse {
  quote_id: number;
  version_number: number;
  total_amount: number;
  currency: string;
  status: string;
  booking_status: BookingStatus;
}

export async function createAdminQuote(
  bookingId: number,
  payload: CreateQuotePayload
): Promise<CreateQuoteResponse> {
  return apiRequest<CreateQuoteResponse>(
    `/admin/bookings/${encodeURIComponent(String(bookingId))}/quotes`,
    {
      method: 'POST',
      body: payload,
      includeCsrf: true,
    }
  );
}

export interface ContactListParams {
  q?: string;
  status?: ContactStatus | '';
  enquiry_type?: ContactEnquiryType | '';
  limit?: number;
  offset?: number;
}

export interface ContactListResponse {
  contacts: AdminContactRecord[];
  total: number;
  limit: number;
  offset: number;
}

export async function fetchAdminContacts(
  params: ContactListParams = {}
): Promise<ContactListResponse> {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.status) qs.set('status', params.status);
  if (params.enquiry_type) qs.set('enquiry_type', params.enquiry_type);
  if (params.limit !== undefined) qs.set('limit', String(params.limit));
  if (params.offset !== undefined) qs.set('offset', String(params.offset));
  const query = qs.toString();
  return apiRequest<ContactListResponse>(`/admin/contacts${query ? `?${query}` : ''}`);
}

export async function updateAdminContactStatus(
  id: number,
  status: ContactStatus
): Promise<{ id: number; status: ContactStatus }> {
  return apiRequest(`/admin/contacts/${encodeURIComponent(String(id))}`, {
    method: 'PATCH',
    body: { status },
    includeCsrf: true,
  });
}
