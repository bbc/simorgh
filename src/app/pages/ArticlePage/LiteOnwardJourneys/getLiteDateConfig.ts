import moment from 'moment-timezone';
import jalaaliJs from 'jalaali-js';
import getDateConfig from '#app/pages/ArticlePage/AmpSecondaryColumn/dateConfig';

type AltCalendar = {
  formatDate: (date: moment.Moment) => string | null;
};

type RelativeTable = { templates: string[]; indices: string };

type ZoneData = { offsets: number[]; untils: Array<number | null> };

export type LiteDateConfig = {
  isSupported: boolean;
  zone: ZoneData | null;
  altZone: ZoneData | null;
  omitCurrentYear: boolean;
  fullFormat: string;
  shortFormat: string;
  fullMonths: string[];
  shortMonths: string[];
  ordinals: string[];
  digits: string[];
  comma: string;
  relativeMinutes: RelativeTable;
  relativeHours: RelativeTable;
  futureMinutes: RelativeTable;
  futureHours: RelativeTable;
  futureDays: RelativeTable;
  futureMonths: RelativeTable;
  futureYears: RelativeTable;
  altMonths: string[];
};

const SUPPORTED_TOKENS = /YYYY|MMMM|MM|M|DD|Do|D/g;
const BRACKETED_LITERALS = /\[[^\]]*\]/g;
const LETTERS = /[A-Za-z]/;

const hasOnlySupportedTokens = (format: string) =>
  !LETTERS.test(
    format.replace(BRACKETED_LITERALS, '').replace(SUPPORTED_TOKENS, ''),
  );

const getZone = (timezone: string) => {
  const zone = moment.tz.zone(timezone);
  if (!zone) return null;
  return {
    offsets: Array.from(zone.offsets),
    untils: Array.from(zone.untils, until =>
      Number.isFinite(until) ? until : null,
    ),
  };
};

const getAltMonths = (altCalendar: AltCalendar, actualLocale: string) => {
  const altMonths: string[] = [];
  Array.from({ length: 25 }, (_, index) => {
    const date = moment
      .utc([2020, 0, 1])
      .add(index * 15, 'days')
      .locale(actualLocale);
    const { jm } = jalaaliJs.toJalaali(
      date.year(),
      date.month() + 1,
      date.date(),
    );
    if (!altMonths[jm - 1]) {
      altMonths[jm - 1] = (altCalendar.formatDate(date) || '')
        .replace(/[0-9۰-۹٠-٩]/g, '')
        .trim();
    }
    return null;
  });
  return altMonths;
};

// Server-rendered alternative calendars format dates in the server's timezone.
const getServerTimezone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

const cache = new Map<string, LiteDateConfig>();

const getLiteDateConfig = ({
  locale,
  timezone,
  monthDayFormat,
  altCalendar,
}: {
  locale: string;
  timezone: string;
  monthDayFormat?: string;
  altCalendar?: AltCalendar | null;
}): LiteDateConfig => {
  const serverTimezone = getServerTimezone();
  const key = [
    locale,
    timezone,
    monthDayFormat,
    Boolean(altCalendar),
    serverTimezone,
    Boolean(globalThis.Temporal?.Instant && globalThis.Temporal?.Now),
  ].join('|');
  const cached = cache.get(key);
  if (cached) return cached;

  const base = getDateConfig({
    locale,
    timezone,
    monthDayFormat,
    altCalendar: null,
  });
  const actualLocale = moment().locale(locale).locale();
  const zone = getZone(timezone);
  const altZone = altCalendar ? getZone(serverTimezone) : null;
  const altMonths = altCalendar ? getAltMonths(altCalendar, actualLocale) : [];

  const config: LiteDateConfig = {
    isSupported:
      Boolean(zone) &&
      (!altCalendar || Boolean(altZone)) &&
      Array.from(base.digits).length === 10 &&
      hasOnlySupportedTokens(base.fullFormat) &&
      hasOnlySupportedTokens(base.shortFormat) &&
      (!altCalendar || altMonths.filter(Boolean).length === 12),
    zone,
    altZone,
    omitCurrentYear: base.omitCurrentYear,
    fullFormat: base.fullFormat,
    shortFormat: base.shortFormat,
    fullMonths: base.fullMonths,
    shortMonths: base.shortMonths,
    ordinals: base.ordinals,
    digits: Array.from(base.digits),
    comma: moment.localeData(actualLocale).postformat(','),
    relativeMinutes: base.relativeMinutes,
    relativeHours: base.relativeHours,
    futureMinutes: base.futureMinutes,
    futureHours: base.futureHours,
    futureDays: base.futureDays,
    futureMonths: base.futureMonths,
    futureYears: base.futureYears,
    altMonths,
  };
  cache.set(key, config);
  return config;
};

export default getLiteDateConfig;
