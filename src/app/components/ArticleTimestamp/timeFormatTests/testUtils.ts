import moment from 'moment-timezone';
import { ServiceConfig } from '#app/models/types/serviceConfig';
import { timestampGenerator } from '../testHelpers';
import { formatDate, formatDateAndTime } from '../timeFormats';

type DateTimeFormat = (datetimeLocale: string) => string;

interface TimestampFixture {
  time: number;
  isRelative: boolean;
  dateTimeFormat?: DateTimeFormat;
}

export const timestampsFixtures = {
  'one minute ago': {
    time: timestampGenerator({ minutes: 1 }),
    isRelative: true,
  },
  'five minutes ago': {
    time: timestampGenerator({ minutes: 5 }),
    isRelative: true,
  },
  'one hour ago': {
    time: timestampGenerator({ hours: 1 }),
    isRelative: true,
  },
  'five hours ago': {
    time: timestampGenerator({ hours: 5 }),
    isRelative: true,
  },
  'exact date': {
    // 2018-10-10T16:20:25.274Z
    time: 1539188425274,
    isRelative: false,
    dateTimeFormat: formatDate,
  },
  'exact date and time with timezone': {
    // 2019-07-12T12:55:58.365Z
    time: 1562936158365,
    isRelative: false,
    dateTimeFormat: formatDateAndTime,
  },
} satisfies Record<string, TimestampFixture>;

export type Fixture = keyof typeof timestampsFixtures;

type FormatConfig = Pick<
  ServiceConfig,
  'datetimeLocale' | 'timezone' | 'altCalendar'
>;

const withAltCalendar = (
  dateWithTimezone: moment.Moment,
  formatted: string,
  altCalendar: FormatConfig['altCalendar'],
) =>
  altCalendar
    ? `${altCalendar.formatDate(dateWithTimezone)} - ${formatted}`
    : formatted;

export const format = ({
  datetimeLocale,
  timezone,
  fixture,
  altCalendar,
}: FormatConfig & { fixture: Fixture }) => {
  const { time, isRelative, dateTimeFormat } = timestampsFixtures[
    fixture
  ] as TimestampFixture;
  const dateWithTimezone = moment.tz(time, timezone).locale(datetimeLocale);

  if (isRelative || !dateTimeFormat) {
    return dateWithTimezone.fromNow();
  }

  return withAltCalendar(
    dateWithTimezone,
    dateWithTimezone.format(dateTimeFormat(datetimeLocale)),
    altCalendar,
  );
};

// allows precise checks for edge cases without fixture data
export const formatTimestamp = ({
  datetimeLocale,
  timezone,
  time,
  altCalendar,
  dateTimeFormat = formatDateAndTime,
}: FormatConfig & { time: number; dateTimeFormat?: DateTimeFormat }) => {
  const dateWithTimezone = moment.tz(time, timezone).locale(datetimeLocale);

  return withAltCalendar(
    dateWithTimezone,
    dateWithTimezone.format(dateTimeFormat(datetimeLocale)),
    altCalendar,
  );
};
