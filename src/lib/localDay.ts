/**
 * The calendar day a timestamp belongs to in Eric's time zone.
 *
 * Mirrors mcp-server/workoutDay.ts: America/Regina is UTC-6 all year. Reading
 * the first ten characters of a UTC timestamp (or toISOString()) puts any
 * workout after 18:00 local on the next day, so every day key in the browser
 * app goes through here. Stored data and file-name timestamps are untouched.
 */
export const LOCAL_TIME_ZONE = 'America/Regina';
/** Fixed offset of LOCAL_TIME_ZONE, for turning a day key back into a range bound. */
export const LOCAL_UTC_OFFSET = '-06:00';

export function localDay(value: string | Date | null | undefined): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return typeof value === 'string' ? value.slice(0, 10) : '';
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: LOCAL_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export const localToday = (): string => localDay(new Date());

/** Start and end instants (ISO, UTC) of a local day key, for range filters. */
export const localDayStart = (day: string): string =>
  new Date(`${day}T00:00:00${LOCAL_UTC_OFFSET}`).toISOString();
export const localDayEnd = (day: string): string =>
  new Date(`${day}T23:59:59.999${LOCAL_UTC_OFFSET}`).toISOString();

/**
 * A Date to print a day key with toLocaleDateString. new Date('2026-12-14') is
 * UTC midnight, which a browser west of UTC prints as the 13th; noon in the
 * local zone prints as the 14th anywhere from UTC-12 to UTC+5.
 */
export const dayLabelDate = (day: string): Date => new Date(`${day}T12:00:00${LOCAL_UTC_OFFSET}`);
