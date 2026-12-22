/**
 * Europe/London (GMT/BST) date & time helpers plus safe follow-up link builders.
 * Zero external dependencies — relies on standard Intl.DateTimeFormat IANA timezone support.
 */

const LONDON_PARTS_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export interface LondonDateTime {
  /** YYYY-MM-DD in Europe/London */
  date: string;
  /** HH:MM (24-hour, 00..23) in Europe/London */
  time: string;
}

/**
 * Returns the current (or supplied) instant expressed as local YYYY-MM-DD and HH:MM in Europe/London.
 */
export function getLondonNow(now: Date = new Date()): LondonDateTime {
  const parts = LONDON_PARTS_FORMATTER.formatToParts(now);
  const lookup = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? '';

  const year = lookup('year');
  const month = lookup('month');
  const day = lookup('day');
  let hour = lookup('hour');
  const minute = lookup('minute');

  // Defensive normalization in case an older runtime emits "24" for midnight
  if (hour === '24') hour = '00';

  return {
    date: `${year}-${month}-${day}`,
    time: `${hour}:${minute}`,
  };
}

/**
 * Returns true if the supplied YYYY-MM-DD calendar date is strictly before today in Europe/London.
 */
export function isLondonDateInPast(date: string, now: Date = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  return date < getLondonNow(now).date;
}

/**
 * Returns true if the supplied YYYY-MM-DD and HH:MM (interpreted as UK local time)
 * is strictly earlier than the current UK local date/time.
 */
export function isLondonDateTimeInPast(
  date: string,
  time: string,
  now: Date = new Date()
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const current = getLondonNow(now);
  if (date < current.date) return true;
  if (date > current.date) return false;
  if (!/^\d{2}:\d{2}$/.test(time)) return false;
  return time < current.time;
}

/**
 * Returns a strict `tel:` URI for staff click-to-call links, or null if the phone number is invalid.
 */
export function formatTelUrl(phone: string): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  const hasLeadingPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 16) return null;
  return `tel:${hasLeadingPlus ? '+' : ''}${digits}`;
}

/**
 * Returns a strict `https://wa.me/...` link for WhatsApp follow-up, normalizing UK local numbers
 * starting with `0` to country code `44`. Returns null for invalid numbers.
 */
export function formatWhatsAppUrl(phone: string, text?: string): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  let digits = trimmed.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && !trimmed.startsWith('+')) {
    digits = `44${digits.slice(1)}`;
  }
  if (digits.length < 10 || digits.length > 15) return null;
  const base = `https://wa.me/${digits}`;
  if (text && text.trim().length > 0) {
    return `${base}?text=${encodeURIComponent(text.trim())}`;
  }
  return base;
}
