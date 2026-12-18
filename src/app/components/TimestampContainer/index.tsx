import type { Moment } from 'moment';
import Timestamp from '#app/components/Timestamp';
import getDayAndMonthFormat from '#lib/utilities/getDayAndMonthFormat';
import {
  isValidDateTime,
  formatUnixTimestamp,
  isTimestampInCurrentYear,
  localisedMoment,
} from '#app/lib/utilities/timestamp';
import type { TimestampFormat } from '#app/lib/utilities/timestamp';

export interface TimestampContainerProps {
  timestamp?: number | string;
  dateTimeFormat?: TimestampFormat | '';
  format?: TimestampFormat | '';
  omitCurrentYear?: boolean;
  monthDayFormat?: TimestampFormat | '';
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

  const isPublishedThisYear =
    omitCurrentYear && !altCalendar
      ? isTimestampInCurrentYear({ timestamp, timezone })
      : false;

  if (isPublishedThisYear === undefined) return null;

  const formattedTimezone = timezone ?? 'Europe/London';
  const mainDateTime = formatUnixTimestamp({
    timestamp,
    format: isPublishedThisYear
      ? monthDayFormat || getDayAndMonthFormat(locale)
      : format,
    timezone: formattedTimezone,
    locale,
    isRelative,
  });

  const altDateTime =
    altCalendar && !isRelative
      ? `${altCalendar.formatDate(localisedMoment({ locale, timestamp }))} -`
      : undefined;

  const timestampText = [prefix, altDateTime, mainDateTime, suffix]
    .filter(Boolean)
    .join(' ');

  return (
    <Timestamp
      datetime={formatUnixTimestamp({
        format: dateTimeFormat,
        locale: 'en-gb',
        timestamp,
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
