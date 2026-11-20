import { getTimestampLocaleRules } from '#app/lib/locales/timestamp/registry';

type Locale = string;
type ISODuration = string;

// the only substrings applyFormat replaces - anything else in a format string is left as literal text
type DurationFormatToken = 'h' | 'mm' | 'm' | 'ss';
type DurationFormatSeparator = ':' | ',';
export type DurationFormat =
  | DurationFormatToken
  | `${DurationFormatToken}${DurationFormatSeparator}${DurationFormatToken}`
  | `${DurationFormatToken}${DurationFormatSeparator}${DurationFormatToken}${DurationFormatSeparator}${DurationFormatToken}`;

export const withArabicComma = (string: string) => {
  return string.replace(/,/g, '،');
};

const ISO_DURATION_PATTERN =
  /^\+?P(?:(0+)Y)?(?:(0+)M)?(?:(0+)W)?(?:(\d+)D)?(?:T(?:(\d+(?:[.,]\d{1,9})?)H)?(?:(\d+(?:[.,]\d{1,9})?)M)?(?:(\d+(?:[.,]\d{1,9})?)S)?)?$/i;

const durationPartToSeconds = (
  value: string | undefined,
  secondsPerUnit: number,
) => {
  if (!value) return 0;

  const [integer, fraction = ''] = value.replace(',', '.').split('.');
  const integerSeconds = Number(integer) * secondsPerUnit;
  const fractionalSeconds =
    (Number(fraction) * secondsPerUnit) / 10 ** fraction.length;

  return integerSeconds + fractionalSeconds;
};

export const getDurationInSeconds = (duration: ISODuration) => {
  const match = ISO_DURATION_PATTERN.exec(duration);
  const [, years, months, weeks, days, hours, minutes, seconds] = match ?? [];
  const hasDuration = [
    years,
    months,
    weeks,
    days,
    hours,
    minutes,
    seconds,
  ].some(Boolean);
  const hasInvalidFraction =
    (Boolean(hours?.match(/[.,]/)) && [minutes, seconds].some(Boolean)) ||
    (Boolean(minutes?.match(/[.,]/)) && Boolean(seconds));

  const totalSeconds =
    hasDuration && !hasInvalidFraction
      ? durationPartToSeconds(days, 86400) +
        durationPartToSeconds(hours, 3600) +
        durationPartToSeconds(minutes, 60) +
        durationPartToSeconds(seconds, 1)
      : 0;

  return Number.isFinite(totalSeconds) ? totalSeconds : 0;
};

export const sanitiseLocale = (locale: Locale): string => {
  const transformed = locale.replace(/_/g, '-');
  try {
    return new Intl.Locale(transformed).baseName;
  } catch {
    return 'en-GB';
  }
};

export const translateDigits = (
  value: number,
  minDigits: number,
  sanitisedLocale: Locale,
) => {
  const localeOverride = getTimestampLocaleRules(sanitisedLocale)?.numbering;
  const formatter = new Intl.NumberFormat(
    localeOverride?.locale ?? sanitisedLocale,
    {
      minimumIntegerDigits: minDigits,
      useGrouping: false,
    },
  );
  const formattedDigits = formatter.format(value);

  if (!localeOverride?.fallback) return formattedDigits;

  const matchesExpectedSystem =
    formatter.resolvedOptions().numberingSystem ===
    localeOverride.numberingSystem;

  return matchesExpectedSystem
    ? formattedDigits
    : localeOverride.fallback(formattedDigits);
};

export const applyFormat = ({
  format,
  hours,
  minutes,
  seconds,
  sanitisedLocale,
}: {
  format?: DurationFormat;
  hours: number;
  minutes: number;
  seconds: number;
  sanitisedLocale: Locale;
}) => {
  const values = {
    h: translateDigits(hours, 1, sanitisedLocale),
    mm: translateDigits(minutes, 2, sanitisedLocale),
    m: translateDigits(minutes, 1, sanitisedLocale),
    ss: translateDigits(seconds, 2, sanitisedLocale),
  };

  if (format) {
    return format.replace(
      /mm|ss|h|m/g,
      token => values[token as DurationFormatToken],
    );
  }

  return hours > 0
    ? `${values.h}:${values.mm}:${values.ss}`
    : `${values.mm}:${values.ss}`;
};
