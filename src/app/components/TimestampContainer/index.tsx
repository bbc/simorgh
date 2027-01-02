import type { Moment } from 'moment';
import Timestamp from '#app/components/Timestamp';
import getDayAndMonthFormat from '#lib/utilities/getDayAndMonthFormat';
import {
  isValidDateTime,
  formatUnixTimestamp,
  isTimestampInCurrentYear,
  localisedMoment,
  parseTimestamp,
} from '#app/lib/utilities/timestamp';

export interface TimestampContainerProps {
  timestamp?: number | string;
  dateTimeFormat?: string;
  format?: string;
  omitCurrentYear?: boolean;
  monthDayFormat?: string;
  isRelative?: boolean;
  padding?: boolean;
  prefix?: string;
  suffix?: string;
  timezone?: string;
  locale?: string;
  altCalendar?: {
    formatDate: (date: Moment) => string | null;
  } | null;
  className?: string;
}

const TimestampContainer = ({
  timestamp,
  dateTimeFormat,
  format = '',
  omitCurrentYear = false,
  monthDayFormat,
  isRelative = false,
  padding = true,
  prefix = '',
  suffix = '',
  timezone,
  locale = 'en-gb',
  altCalendar,
  className = '',
}: TimestampContainerProps) => {
  if (timestamp === undefined) {
    return null;
  }

  if (!isValidDateTime(new Date(timestamp))) {
    return null;
  }

  // The text, the datetime attribute and the year check all need the parsed date.
  const date = timestamp && parseTimestamp(timestamp);

  const isPublishedThisYear =
    omitCurrentYear && !altCalendar
      ? isTimestampInCurrentYear({ timestamp: date, timezone })
      : false;

  if (isPublishedThisYear === undefined) return null;

  const formattedTimezone = timezone ?? 'Europe/London';
  const mainDateTime = formatUnixTimestamp({
    timestamp: date,
    format: isPublishedThisYear
      ? monthDayFormat || getDayAndMonthFormat(locale)
      : format,
    timezone: formattedTimezone,
    locale,
    isRelative,
  });

  const altDateTime =
    altCalendar && !isRelative
      ? `${altCalendar.formatDate(localisedMoment({ locale, timestamp: date }))} -`
      : undefined;

  const timestampText = [prefix, altDateTime, mainDateTime, suffix]
    .filter(Boolean)
    .join(' ');

  return (
    <Timestamp
      datetime={formatUnixTimestamp({
        format: dateTimeFormat,
        locale: 'en-gb',
        timestamp: date,
        timezone: formattedTimezone,
      })}
      padding={padding}
      className={className}
    >
      {timestampText}
    </Timestamp>
  );
};

export default TimestampContainer;
