import moment from 'moment';
import { ServiceConfig } from '#app/models/types/serviceConfig';
import getDayAndMonthFormat from '#app/lib/utilities/getDayAndMonthFormat';
import { formatUnixTimestamp } from '#app/lib/utilities/timestamp';
import { serialize } from '#app/pages/ArticlePage/AmpRecommendations/getRemoteDataScript';

const getDateFormattingScript = ({
  locale,
  timezone,
  monthDayFormat,
  altCalendar,
}: {
  locale: string;
  timezone: string;
  monthDayFormat?: string;
  altCalendar?: ServiceConfig['altCalendar'];
}) => {
  const localeData = moment.localeData(locale);
  const fullFormat = localeData.longDateFormat('LL');
  const now = Date.now();
  const relativeTimes = (unit: 'minutes' | 'hours', future: boolean) => {
    const templates: string[] = [];
    const indices = Array.from(
      { length: unit === 'minutes' ? 60 : 11 },
      (_, value) => {
        const count = Math.max(1, value);
        const formatted = formatUnixTimestamp({
          timestamp:
            now +
            count * (unit === 'minutes' ? 60000 : 3600000) * (future ? 1 : -1) +
            (future ? 1000 : 0),
          locale,
          timezone,
          isRelative: true,
        });
        if (typeof formatted !== 'string') {
          throw new Error('Unable to format latest media timestamp');
        }
        const label = formatted.replace(
          localeData.postformat(String(count)),
          '{number}',
        );
        const existing = templates.indexOf(label);
        if (existing >= 0) return existing;
        templates.push(label);
        return templates.length - 1;
      },
    );
    return {
      templates,
      indices: indices.map(index => String.fromCharCode(index + 65)).join(''),
    };
  };
  const config = {
    timezone,
    fullFormat,
    monthDayFormat: monthDayFormat ?? getDayAndMonthFormat(locale),
    months: Array.from({ length: 12 }, (_, month) =>
      localeData.months(moment([2000, month, 1]), fullFormat),
    ),
    shortMonths: Array.from({ length: 12 }, (_, month) =>
      localeData.monthsShort(moment([2000, month, 1]), fullFormat),
    ),
    ordinalDays: Array.from({ length: 31 }, (_, day) =>
      moment([2000, 0, day + 1])
        .locale(locale)
        .format('Do'),
    ),
    numerals: Array.from({ length: 10 }, (_, digit) =>
      localeData.postformat(String(digit)),
    ),
    past: {
      minutes: relativeTimes('minutes', false),
      hours: relativeTimes('hours', false),
    },
    future: {
      minutes: relativeTimes('minutes', true),
      hours: relativeTimes('hours', true),
    },
    alternateMonths: altCalendar
      ? Array.from({ length: 12 }, (_, month) =>
          altCalendar
            .formatDate(
              moment(new Date(Date.UTC(2024, month + 2, 25))).locale(locale),
            )
            ?.split(' ')
            .slice(1, -1)
            .join(' '),
        )
      : null,
  };

  return `
    const dateConfig = ${serialize(config)};
    const localize = value => String(value).replace(/[0-9]/g, digit => dateConfig.numerals[Number(digit)]);
    const getDateParts = (date, calendar = 'gregory') => {
      const parts = new Intl.DateTimeFormat('en-GB', {
        year: 'numeric', month: 'numeric', day: 'numeric',
        timeZone: dateConfig.timezone, calendar, numberingSystem: 'latn'
      }).formatToParts(date);
      return Object.fromEntries(parts.filter(part => part.type !== 'literal')
        .map(part => [part.type, Number(part.value)]));
    };
    const formatDate = timestamp => {
      const date = new Date(timestamp);
      if (Number.isNaN(date.getTime())) return null;
      try {
        const parts = getDateParts(date);
        const current = getDateParts(new Date());
        const iso = String(parts.year).padStart(4, '0') + '-'
          + String(parts.month).padStart(2, '0') + '-' + String(parts.day).padStart(2, '0');
        const difference = Date.now() - date.getTime();
        if (Math.abs(difference) <= 36000000) {
          const minutes = Math.max(1, Math.floor(Math.abs(difference) / 60000));
          const relative = difference >= 0 ? dateConfig.past : dateConfig.future;
          const count = minutes < 60 ? minutes : Math.floor(minutes / 60);
          const table = minutes < 60 ? relative.minutes : relative.hours;
          return { iso, text: table.templates[table.indices.charCodeAt(count) - 65]
            .replace('{number}', localize(count)) };
        }
        const tokens = {
          YYYY: parts.year, YY: String(parts.year).slice(-2),
          MMMM: dateConfig.months[parts.month - 1],
          MMM: dateConfig.shortMonths[parts.month - 1],
          MM: String(parts.month).padStart(2, '0'), M: parts.month,
          DD: String(parts.day).padStart(2, '0'), D: parts.day,
          Do: dateConfig.ordinalDays[parts.day - 1]
        };
        const format = !dateConfig.alternateMonths && parts.year === current.year
          ? dateConfig.monthDayFormat : dateConfig.fullFormat;
        const primary = localize(format.replace(
          /\\[[^\\]]*\\]|YYYY|MMMM|MMM|YY|MM|DD|Do|M|D/g,
          token => token[0] === '[' ? token.slice(1, -1) : tokens[token]
        ));
        if (dateConfig.alternateMonths) {
          const alternate = getDateParts(date, 'persian');
          return { iso, text: localize(alternate.day) + ' '
            + dateConfig.alternateMonths[alternate.month - 1] + ' '
            + localize(alternate.year) + ' - ' + primary };
        }
        return { iso, text: primary };
      } catch { return null; }
    };
  `;
};

export default getDateFormattingScript;
