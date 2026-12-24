import { use } from 'react';
import clsx from 'clsx';
import TimestampContainer from '#app/components/TimestampContainer';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { isValidDateTime } from '#app/lib/utilities/timestamp';
import { formatDateNumeric } from './timeFormats';
import { isFirstRelative, isLastRelative, formatType } from './helpers';
import shouldDisplayLastUpdatedTimestamp from './shouldDisplayLastUpdatedTimestamp';
import styles from './index.module.scss';

export interface ArticleTimestampProps {
  firstPublished?: number;
  lastPublished?: number;
  // Every current consumer passes `popOut={false}`; the pop-out layout is kept
  // for parity with the legacy component. Consider whether it is still needed.
  popOut?: boolean;
  minutesTolerance?: number;
  className?: string;
  hasReadTime?: boolean;
}

const ArticleTimestamp = ({
  firstPublished,
  lastPublished,
  popOut = true,
  minutesTolerance = 0,
  className,
  hasReadTime = false,
}: ArticleTimestampProps) => {
  const {
    articleTimestampPrefix,
    articleTimestampSuffix,
    datetimeLocale,
    timezone,
    altCalendar,
    translations,
    dir,
  } = use(ServiceContext);

  if (
    firstPublished === undefined ||
    lastPublished === undefined ||
    !isValidDateTime(firstPublished) ||
    !isValidDateTime(lastPublished)
  ) {
    return null;
  }

  const publishedLabel = translations?.byline?.published || 'Published';

  const sharedTimestampProps = {
    dateTimeFormat: formatDateNumeric,
    locale: datetimeLocale,
    timezone,
    altCalendar,
    ...(hasReadTime && { padding: false }),
  };

  const displayLastUpdatedTimestamp = shouldDisplayLastUpdatedTimestamp({
    minutesTolerance,
    firstPublished,
    lastPublished,
  });

  return (
    <div
      dir={dir}
      className={clsx(
        styles.articleTimestamp,
        popOut && styles.popOut,
        className,
      )}
    >
      <VisuallyHiddenText>{`${publishedLabel} `}</VisuallyHiddenText>
      <TimestampContainer
        {...sharedTimestampProps}
        timestamp={firstPublished}
        format={formatType({ firstPublished, datetimeLocale })}
        isRelative={isFirstRelative(firstPublished, lastPublished)}
      />
      {displayLastUpdatedTimestamp && (
        // A div keeps the updated timestamp on its own line without CSS (#5554)
        <div>
          <TimestampContainer
            {...sharedTimestampProps}
            timestamp={lastPublished}
            format={formatType({
              lastPublished,
              firstPublished,
              datetimeLocale,
            })}
            isRelative={isLastRelative(lastPublished)}
            prefix={articleTimestampPrefix}
            suffix={articleTimestampSuffix}
          />
        </div>
      )}
    </div>
  );
};

export default ArticleTimestamp;
