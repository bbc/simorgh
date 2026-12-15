import { use } from 'react';

import { ServiceContext } from '#app/contexts/ServiceContext';
import { formatUnixTimestamp } from '#app/lib/utilities/timestamp';
import styles from './index.module.scss';

export interface OnDemandFooterTimestampProps {
  releaseDateTimeStamp: number | string;
}

const OnDemandFooterTimestamp = ({
  releaseDateTimeStamp,
}: OnDemandFooterTimestampProps) => {
  const { timezone, datetimeLocale } = use(ServiceContext);
  const formattedTimestamp = formatUnixTimestamp({
    timestamp: releaseDateTimeStamp,
    format: 'LL',
    timezone,
    locale: datetimeLocale,
    isRelative: false,
  });
  const dateTime = formatUnixTimestamp({
    timestamp: releaseDateTimeStamp,
    format: 'YYYY-MM-DD',
    timezone,
    locale: datetimeLocale,
    isRelative: false,
  });

  return (
    <time
      className={styles.timestamp}
      dateTime={dateTime}
      suppressHydrationWarning
    >
      {formattedTimestamp}
    </time>
  );
};

export default OnDemandFooterTimestamp;
