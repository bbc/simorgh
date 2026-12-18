import { getTimestampLocaleRules } from '#lib/locales/timestamp/registry';
import {
  sanitiseLocale,
  translateDigits,
  withArabicComma,
} from '../temporalHelpers';
import {
  ARABIC_COMMA_LOCALES,
  INTL_LOCALE_ALIASES,
  LONG_DATE_FORMATS,
  LONG_DATE_TIME_FORMATS,
  MERIDIEMS,
  ORDINALS,
  TIMEZONE_LABELS,
} from './localeOverrides';

type FormatAbsoluteTimestampProps = {
  timestamp: number;
  format: string;
  locale: string;
  timezone: string;
};

type ZonedDateParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

const DEFAULT_LONG_DATE_FORMAT = 'D MMMM YYYY';
const DEFAULT_LONG_DATE_TIME_FORMAT = 'D MMMM YYYY HH:mm';
const TIME_FORMAT = 'HH:mm';

const TOKEN_PATTERN =
  /\[[^\]]*\]|LLL|LL|LT|YYYY|MMMM|MM|M|DD|Do|D|HH|H|h|mm|A|z/g;

const getPartValue = (
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
) => parts.find(part => part.type === type)?.value ?? '';

const getZonedDateParts = (
  timestamp: number,
  timezone: string,
): ZonedDateParts => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    calendar: 'gregory',
    numberingSystem: 'latn',
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(timestamp);

  return {
    year: Number(getPartValue(parts, 'year')),
    month: Number(getPartValue(parts, 'month')),
    day: Number(getPartValue(parts, 'day')),
    hour: Number(getPartValue(parts, 'hour')),
    minute: Number(getPartValue(parts, 'minute')),
  };
};

const getIntlMonthName = (
  timestamp: number,
  timezone: string,
  intlLocale: string,
) =>
  getPartValue(
    new Intl.DateTimeFormat(intlLocale, {
      timeZone: timezone,
      calendar: 'gregory',
      day: 'numeric',
      month: 'long',
    }).formatToParts(timestamp),
    'month',
  );

const getIntlDayPeriod = (
  timestamp: number,
  timezone: string,
  intlLocale: string,
) =>
  getPartValue(
    new Intl.DateTimeFormat(intlLocale, {
      timeZone: timezone,
      hour: 'numeric',
      hourCycle: 'h12',
    }).formatToParts(timestamp),
    'dayPeriod',
  );

const getTimezoneLabel = (
  timestamp: number,
  timezone: string,
  sanitisedLocale: string,
) => {
  const label = TIMEZONE_LABELS[timezone];

  if (!label) {
    return getPartValue(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        timeZoneName: 'short',
      }).formatToParts(timestamp),
      'timeZoneName',
    );
  }

  return label.replace(/\d+/g, digits =>
    translateDigits(Number(digits), digits.length, sanitisedLocale),
  );
};

const expandLongFormats = (format: string, locale: string) =>
  format
    .replace(
      'LLL',
      LONG_DATE_TIME_FORMATS[locale] ?? DEFAULT_LONG_DATE_TIME_FORMAT,
    )
    .replace('LL', LONG_DATE_FORMATS[locale] ?? DEFAULT_LONG_DATE_FORMAT)
    .replace('LT', TIME_FORMAT);

const formatAbsoluteTimestamp = ({
  timestamp,
  format,
  locale,
  timezone,
}: FormatAbsoluteTimestampProps) => {
  const overrideLocale = locale.toLowerCase();
  const sanitisedLocale = sanitiseLocale(locale);
  const intlLocale = INTL_LOCALE_ALIASES[overrideLocale] ?? sanitisedLocale;
  const { year, month, day, hour, minute } = getZonedDateParts(
    timestamp,
    timezone,
  );
  const hour12 = hour % 12 || 12;
  const toDigits = (value: number, minDigits = 1) =>
    translateDigits(value, minDigits, sanitisedLocale);

  const formatToken = (token: string) => {
    switch (token) {
      case 'YYYY':
        return toDigits(year, 4);
      case 'MMMM':
        return (
          getTimestampLocaleRules(overrideLocale)?.months[month - 1] ??
          getIntlMonthName(timestamp, timezone, intlLocale)
        );
      case 'MM':
        return toDigits(month, 2);
      case 'M':
        return toDigits(month);
      case 'DD':
        return toDigits(day, 2);
      case 'Do':
        return ORDINALS[overrideLocale]?.(day) ?? toDigits(day);
      case 'D':
        return toDigits(day);
      case 'HH':
        return toDigits(hour, 2);
      case 'H':
        return toDigits(hour);
      case 'h':
        return toDigits(hour12);
      case 'mm':
        return toDigits(minute, 2);
      case 'A':
        return (
          MERIDIEMS[overrideLocale]?.(hour, minute) ??
          getIntlDayPeriod(timestamp, timezone, intlLocale)
        );
      case 'z':
        return getTimezoneLabel(timestamp, timezone, sanitisedLocale);
      default:
        return token.slice(1, -1);
    }
  };

  const formattedTimestamp = expandLongFormats(format, overrideLocale).replace(
    TOKEN_PATTERN,
    formatToken,
  );

  return ARABIC_COMMA_LOCALES.includes(overrideLocale)
    ? withArabicComma(formattedTimestamp)
    : formattedTimestamp;
};

export default formatAbsoluteTimestamp;
