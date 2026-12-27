export type JourneyType = 'one-way' | 'return';

export type VehicleCategoryId =
  | 'saloon'
  | 'executive'
  | 'estate'
  | 'mpv-6'
  | 'mpv-7'
  | 'mpv-8'
  | 'recommend';

/** Exact status ENUM matching MySQL `bookings.status` */
export type BookingStatus =
  | 'enquiry_received'
  | 'quote_prepared'
  | 'quote_sent'
  | 'customer_accepted'
  | 'quote_rejected'
  | 'booking_confirmed'
  | 'journey_allocated'
  | 'journey_completed'
  | 'cancelled';

export type ContactEnquiryType = 'general' | 'corporate' | 'feedback';

/** Exact status ENUM matching MySQL `contact_enquiries.status` */
export type ContactStatus = 'new' | 'in_progress' | 'resolved' | 'spam';

export interface BookingEnquiryInput {
  pickupLocation: string;
  destination: string;
  journeyType: JourneyType;
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  returnTime?: string;
  passengers: number;
  suitcases: number;
  handLuggage: number;
  vehiclePreference: VehicleCategoryId;
  flightNumber?: string;
  customerName: string;
  email: string;
  phone: string;
  additionalRequirements?: string;
  sourcePath?: string;
  /** Honeypot field — must stay empty for legitimate submissions */
  website?: string;
}

export interface BookingSubmissionResult {
  reference: string;
  status: BookingStatus;
  message: string;
}

export interface ContactEnquiryInput {
  enquiryType: ContactEnquiryType;
  name: string;
  email: string;
  phone?: string;
  organisation?: string;
  message: string;
  /** Honeypot field — must stay empty for legitimate submissions */
  website?: string;
}

export interface ContactSubmissionResult {
  reference: string;
  message: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export interface AdminOverview {
  total_bookings: number;
  today_enquiries_utc: number;
  by_status: Record<BookingStatus, number>;
  contact_new: number;
  contact_total: number;
}

export interface AdminBookingSummary {
  id: number;
  reference: string;
  status: BookingStatus;
  journey_type: JourneyType;
  pickup_location: string;
  destination: string;
  pickup_date: string;
  pickup_time: string;
  return_date: string | null;
  return_time: string | null;
  passengers: number;
  suitcases: number;
  hand_luggage: number;
  vehicle_preference: VehicleCategoryId;
  vehicle_category_name: string | null;
  flight_number: string | null;
  source_path: string | null;
  created_at: string;
  updated_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  latest_quote_total: number | null;
  latest_quote_status: string | null;
}

export interface AdminQuote {
  id: number;
  version_number: number;
  fare_amount: number;
  parking_fees: number;
  dropoff_fees: number;
  congestion_or_tolls: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
  terms_note: string | null;
  status: string;
  created_at: string;
  created_by_name: string | null;
}

export interface AdminBookingStatusHistoryItem {
  id: number;
  from_status: BookingStatus | null;
  to_status: BookingStatus;
  note: string | null;
  created_at: string;
  changed_by_name: string | null;
}

export interface AdminJourneyLeg {
  id: number;
  leg_type: 'outbound' | 'return';
  scheduled_at: string;
  status: string;
  driver_id: number | null;
  vehicle_id: number | null;
}

export interface AdminBookingDetailRecord extends AdminBookingSummary {
  customer_id: number;
  customer_notes: string | null;
  internal_notes: string | null;
  master_customer_name: string;
  master_customer_email: string;
  master_customer_phone: string;
}

export interface AdminBookingDetail {
  booking: AdminBookingDetailRecord;
  quotes: AdminQuote[];
  status_history: AdminBookingStatusHistoryItem[];
  journeys: AdminJourneyLeg[];
}

export interface AdminContactRecord {
  id: number;
  reference: string;
  enquiry_type: ContactEnquiryType;
  name: string;
  email: string;
  phone: string | null;
  organisation: string | null;
  message: string;
  status: ContactStatus;
  created_at: string;
  updated_at: string;
}

export interface VehicleCategory {
  id: Exclude<VehicleCategoryId, 'recommend'>;
  name: string;
  shortLabel: string;
  maxPassengers: number;
  maxSuitcases: number;
  maxHandLuggage: number;
  capacityNote?: string;
  idealFor: string;
  description: string;
  exampleModels: string;
  imageSrc: string;
  imageAvifSrc?: string;
  imageWebpSrc: string;
  imageAlt: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface AirportTerminalInfo {
  name: string;
  pickupNote: string;
  dropoffNote: string;
}

export interface AirportTransferHighlight {
  title: string;
  distanceNote: string;
  corridor: string;
  description: string;
  destinationPrefill: string;
  routeSlug?: string;
}

export interface AirportPageData {
  slug: string;
  /** Exact canonical SEO path with trailing slash, e.g. /heathrow-airport-transfers/ */
  routePath: string;
  name: string;
  iata: string;
  region: 'London & South East' | 'Midlands & North' | 'South West & Wales' | 'Scotland';
  h1: string;
  seoTitle: string;
  metaDescription: string;
  cardExcerpt: string;
  intro: string;
  pickupInfo: string;
  dropoffInfo: string;
  roadAccess: string;
  terminals: AirportTerminalInfo[];
  keyTransfers: AirportTransferHighlight[];
  popularDestinations: { name: string; approximateNote: string; slug?: string }[];
  relatedRouteSlugs?: string[];
  relatedServiceSlugs?: string[];
  guideSections?: RouteGuideSection[];
  faqs: FaqItem[];
}

export interface DestinationPageData {
  slug: string;
  city: string;
  region: string;
  h1: string;
  seoTitle: string;
  metaDescription: string;
  intro: string;
  travelContext: string;
  nearbyAirportSlugs: string[];
  commonJourneyTypes: string[];
  guideSections?: RouteGuideSection[];
  relatedServiceSlugs?: string[];
  relatedRouteSlugs?: string[];
  includeCorporateLink?: boolean;
  officialReferences?: RouteExternalLink[];
  faqs: FaqItem[];
}

export interface RouteGuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface RouteExternalLink {
  label: string;
  url: string;
  description: string;
}

export interface RoutePageData {
  slug: string;
  from: string;
  to: string;
  h1: string;
  seoTitle: string;
  metaDescription: string;
  approximateDistance: string;
  roadCorridor: string;
  intro: string;
  planningNotes: string[];
  sections?: RouteGuideSection[];
  reverseRouteSlug?: string;
  relatedAirportSlug?: string;
  relatedAirportSlugs?: string[];
  relatedDestinationSlugs?: string[];
  relatedServiceSlugs?: string[];
  relatedRouteSlugs?: string[];
  includeDestinationsHubLink?: boolean;
  officialReferences?: RouteExternalLink[];
  faqs: FaqItem[];
}

export interface ServicePageData {
  slug: string;
  title: string;
  shortDescription: string;
  h1: string;
  seoTitle: string;
  metaDescription: string;
  intro: string;
  whoItSuits: string[];
  includedHighlights: string[];
  suggestedVehicles: Exclude<VehicleCategoryId, 'recommend'>[];
  processSteps?: Array<{ step: string; title: string; description: string }>;
  hubLink?: { label: string; to: string; heading?: string; description?: string };
  faqs: FaqItem[];
}

export interface SeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}
