// Small helpers that turn raw values into display text: numbers, dates, initials and the
// colours of status "pills" (e.g. a green "Paid" tag). Used by the admin pages and components.

/** Withdrawal gas fee shown in the admin: 6% (as in the prototype). */
export const GAS_RATE = 0.06;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;
const DAYS_PER_MONTH = 30;

const padTwoDigits = (value: number): string => String(value).padStart(2, '0');

/** Number with thousands separators and fixed decimals, e.g. fmt(1234.5) -> "1,234.50". */
export const fmt = (value: number | null | undefined, decimals = 2): string =>
  Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/** Dial code for a country code, e.g. "in" -> "+91", from the country list the app loads (window.HALO_DATA); "" when unknown. */
export const dialCodeOf = (countryIso: string): string => {
  const data = (window as unknown as { HALO_DATA?: { countries: { iso: string; dial: string }[] } }).HALO_DATA;
  return data?.countries.find((country) => country.iso === countryIso.toLowerCase())?.dial ?? '';
};

/** Digits "8688520261" -> "868****261": the first 3 digits, ****, the last 3 digits (as the prototype masks phones). */
export const maskPhone = (digits: string): string =>
  digits.length > 6 ? digits.slice(0, 3) + '****' + digits.slice(-3) : digits;

/** Country code "in" and phone "8688520261" -> "+91 868****261" (dial code, then the masked number). */
export const maskedPhoneWithDial = (countryIso: string, phone: string): string =>
  [dialCodeOf(countryIso), maskPhone(phone.replace(/\D/g, ''))].filter(Boolean).join(' ');

/** "Aarav Mehta" -> "AM" (used in avatar circles). */
export const initials = (name = ''): string =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('');

/** "2026-11-05T09:12:03Z" -> "2026-11-05". */
export const dateOnly = (date: string | Date): string => new Date(date).toISOString().slice(0, 10);

/** "2026-11-05T09:12:03Z" -> "Nov 05, 09:12" (UTC). */
export const shortDateTime = (date: string | Date): string => {
  const parsed = new Date(date);
  const month = MONTHS[parsed.getUTCMonth()];
  const day = padTwoDigits(parsed.getUTCDate());
  const hours = padTwoDigits(parsed.getUTCHours());
  const minutes = padTwoDigits(parsed.getUTCMinutes());
  return `${month} ${day}, ${hours}:${minutes}`;
};

/**
 * How long ago a date was, in the largest whole unit that fits:
 * under 1 hour "45 min ago", under 1 day "2 hr ago", up to 30 days "2 days ago", then "2 months ago".
 */
export const timeAgo = (date: string | Date): string => {
  const elapsedMs = Math.max(0, Date.now() - new Date(date).getTime());
  const minutes = Math.floor(elapsedMs / MS_PER_MINUTE);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(elapsedMs / MS_PER_HOUR);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(elapsedMs / MS_PER_DAY);
  if (days <= DAYS_PER_MONTH) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  const months = Math.floor(days / DAYS_PER_MONTH);
  return `${months} ${months === 1 ? 'month' : 'months'} ago`;
};

// Status pill colours: [background, text].
const TAG_COLORS: Record<string, [string, string]> = {
  green: ['rgba(22,199,132,.15)', '#16C784'],
  amber: ['rgba(245,165,36,.15)', '#F5A524'],
  red: ['rgba(234,57,67,.15)', '#EA3943'],
  neutral: ['#1E1F23', 'rgba(255,255,255,.6)'],
  white: ['#1E1F23', '#fff'],
  blue: ['rgba(10,99,241,.18)', '#8DB6FF'],
};

/** Inline style for a status pill of the given colour name (defaults to "white"). */
export const tagStyle = (key?: string): { background: string; color: string } => {
  const [background, color] = (key && TAG_COLORS[key]) || TAG_COLORS['white'];
  return { background, color };
};

/** Which pill colour each transaction status uses. */
export const TX_TAG: Record<string, string> = { Credited: 'green', Paid: 'green', Pending: 'amber', Rejected: 'red' };

/** Which pill colour and label each KYC status uses. */
export const KYC_TAG: Record<string, string> = { verified: 'green', pending: 'amber', none: 'neutral' };
export const KYC_LABEL: Record<string, string> = { verified: 'Verified', pending: 'Pending', none: 'Not started' };
