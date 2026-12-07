import { use } from 'react';
import Timestamp from '#app/components/TimestampContainer';
import isTenHoursAgo from '#lib/utilities/isTenHoursAgo';
import { ServiceContext } from '../../../contexts/ServiceContext';

const PromoTimestamp = ({
  children,
  serviceDatetimeLocale = '',
  className = '',
}) => {
  const { altCalendar, datetimeLocale, datetimeMonthDayFormat, timezone } =
    use(ServiceContext);

  const locale = serviceDatetimeLocale || datetimeLocale;
  const isRelative = isTenHoursAgo(new Date(children).getTime());

  return (
    <Timestamp
      timestamp={children}
      altCalendar={altCalendar}
      locale={locale}
      dateTimeFormat="YYYY-MM-DD"
      format="LL"
      monthDayFormat={datetimeMonthDayFormat}
      omitCurrentYear={!altCalendar}
      padding={false}
      timezone={timezone}
      isRelative={isRelative}
      className={className}
    />
  );
};

export default PromoTimestamp;
