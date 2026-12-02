import { use } from 'react';
import Timestamp from '#app/components/TimestampContainer';
import isTenHoursAgo from '#lib/utilities/isTenHoursAgo';
import getDayAndMonthFormat from '#lib/utilities/getDayAndMonthFormat';
import { isTimestampInCurrentYear } from '#lib/utilities/timestamp';
import { ServiceContext } from '../../../contexts/ServiceContext';

const PromoTimestamp = ({
  children,
  serviceDatetimeLocale = '',
  className = '',
}) => {
  const { altCalendar, datetimeLocale, datetimeMonthDayFormat, timezone } =
    use(ServiceContext);

  const locale = serviceDatetimeLocale || datetimeLocale;
  const isPublishedThisYear = isTimestampInCurrentYear({
    timestamp: children,
    timezone,
    locale,
  });

  if (isPublishedThisYear === undefined) return null;

  const isRelative = isTenHoursAgo(new Date(children).getTime());

  return (
    <Timestamp
      timestamp={children}
      altCalendar={altCalendar}
      locale={locale}
      dateTimeFormat="YYYY-MM-DD"
      format={
        isPublishedThisYear
          ? datetimeMonthDayFormat || getDayAndMonthFormat(locale)
          : 'LL'
      }
      isPublishedThisYear={isPublishedThisYear}
      padding={false}
      timezone={timezone}
      isRelative={isRelative}
      className={className}
    />
  );
};

export default PromoTimestamp;
