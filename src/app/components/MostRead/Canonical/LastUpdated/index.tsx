import getDayAndMonthFormat from '#lib/utilities/getDayAndMonthFormat';
import { isTimestampInCurrentYear } from '#lib/utilities/timestamp';
import Timestamp from '#app/components/TimestampContainer';

interface LastUpdatedProps {
  locale: string;
  prefix: string;
  timestamp: number | string;
  timezone: string;
  datetimeMonthDayFormat?: string;
}

const LastUpdated = ({
  locale,
  prefix,
  timestamp,
  timezone,
  datetimeMonthDayFormat,
}: LastUpdatedProps) => {
  const isPublishedThisYear = isTimestampInCurrentYear({
    timestamp,
    timezone,
    locale,
  });

  if (isPublishedThisYear === undefined) return null;

  return (
    <Timestamp
      timestamp={timestamp}
      dateTimeFormat="YYYY-MM-DD"
      prefix={prefix}
      format={
        isPublishedThisYear
          ? datetimeMonthDayFormat || getDayAndMonthFormat(locale)
          : 'LL'
      }
      locale={locale}
      timezone={timezone}
      isPublishedThisYear={isPublishedThisYear}
      padding={false}
      altCalendar={null}
    />
  );
};

export default LastUpdated;
