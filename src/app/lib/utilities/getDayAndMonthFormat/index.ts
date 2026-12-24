import { LONG_DATE_FORMATS } from '#lib/utilities/timestamp/formatAbsoluteTimestamp/localeOverrides';

// Derives a "day and month" format (no year) from the locale's own full-date
// (LL) format, so locale-specific conventions - such as Pidgin's ordinal day
// suffix ("Do MMMM YYYY") - are preserved when the year is omitted.
const getDayAndMonthFormat = (locale: string): string => {
  const longDateFormatLL = LONG_DATE_FORMATS[locale.toLowerCase()] ?? '';
  const dayToken = longDateFormatLL.includes('Do') ? 'Do' : 'D';

  return `${dayToken} MMMM`;
};

export default getDayAndMonthFormat;
