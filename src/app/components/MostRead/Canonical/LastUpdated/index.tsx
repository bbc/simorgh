import Timestamp from '#app/components/TimestampContainer';
import type { TimestampFormat } from '#app/lib/utilities/timestamp';

interface LastUpdatedProps {
  locale: string;
  prefix: string;
  timestamp: number | string;
  timezone?: string;
  datetimeMonthDayFormat?: TimestampFormat;
}

const LastUpdated = ({
  locale,
  prefix,
  timestamp,
  timezone,
  datetimeMonthDayFormat,
}: LastUpdatedProps) => (
  <Timestamp
    timestamp={timestamp}
    dateTimeFormat="YYYY-MM-DD"
    prefix={prefix}
    format="LL"
    monthDayFormat={datetimeMonthDayFormat}
    omitCurrentYear
    locale={locale}
    timezone={timezone}
    padding={false}
    altCalendar={null}
  />
);

export default LastUpdated;
