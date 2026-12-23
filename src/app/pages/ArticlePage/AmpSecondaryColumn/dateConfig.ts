import moment from 'moment-timezone';
import '#app/lib/utilities/timestamp';
import getDayAndMonthFormat from '#app/lib/utilities/getDayAndMonthFormat';

const getDateConfig = ({
  locale,
  timezone,
  monthDayFormat,
  altCalendar,
}: {
  locale: string;
  timezone: string;
  monthDayFormat?: string;
  altCalendar?: { formatDate: (date: moment.Moment) => string | null } | null;
}) => {
  const localeData = moment.localeData(locale);
  const actualLocale = moment().locale(locale).locale();
  const fullFormat = localeData.longDateFormat('LL');
  const shortFormat = monthDayFormat || getDayAndMonthFormat(locale);
  const months = (format: string) =>
    Array.from({ length: 12 }, (_, index) => {
      const date = moment.utc([2020, index, 1]).locale(actualLocale);
      return localeData.months(date, format);
    });
  const fullMonths = months(fullFormat);
  const shortMonths = months(shortFormat);
  const relative = (
    unit: 'minutes' | 'hours' | 'days' | 'months' | 'years',
    count: number,
    sign: number,
  ) => {
    const templates: string[] = [];
    const indices = Array.from({ length: count }, (_, index) => {
      const label = moment
        .duration(sign * (index + 1), unit)
        .locale(actualLocale)
        .humanize(true)
        .replace(localeData.postformat(String(index + 1)), '{number}');
      const found = templates.indexOf(label);
      if (found >= 0) return found;
      templates.push(label);
      return templates.length - 1;
    });
    return {
      templates,
      indices: indices.map(index => String.fromCharCode(index + 65)).join(''),
    };
  };
  const altMonths: string[] = [];
  if (altCalendar) {
    const calendar = new Intl.DateTimeFormat('en-US-u-ca-persian', {
      month: 'numeric',
      timeZone: 'UTC',
    });
    Array.from({ length: 25 }, (_, index) => {
      const date = moment
        .utc([2020, 0, 1])
        .add(index * 15, 'days')
        .locale(actualLocale);
      const month = Number(calendar.format(date.toDate())) - 1;
      if (!altMonths[month]) {
        altMonths[month] = (altCalendar.formatDate(date) || '')
          .replace(/[0-9۰-۹٠-٩]/g, '')
          .trim();
      }
      return null;
    });
  }
  return {
    timezone,
    ...(altCalendar && {
      altTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    }),
    omitCurrentYear: Boolean(
      globalThis.Temporal?.Instant && globalThis.Temporal?.Now,
    ),
    fullFormat,
    shortFormat,
    fullMonths,
    shortMonths:
      JSON.stringify(shortMonths) === JSON.stringify(fullMonths)
        ? []
        : shortMonths,
    ordinals:
      fullFormat.includes('Do') || shortFormat.includes('Do')
        ? Array.from({ length: 31 }, (_, index) =>
            moment
              .utc([2020, 0, index + 1])
              .locale(actualLocale)
              .format('Do'),
          )
        : [],
    digits: localeData.postformat('0123456789'),
    relativeMinutes: relative('minutes', 59, -1),
    relativeHours: relative('hours', 10, -1),
    futureMinutes: relative('minutes', 59, 1),
    futureHours: relative('hours', 23, 1),
    futureDays: relative('days', 29, 1),
    futureMonths: relative('months', 11, 1),
    futureYears: relative('years', 200, 1),
    altMonths,
  };
};

export default getDateConfig;
