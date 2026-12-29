import { Fragment, use } from 'react';
import clsx from 'clsx';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { formatUnixTimestamp } from '#app/lib/utilities/timestamp';
import Heading from '../Heading';
import VisuallyHiddenText from '../VisuallyHiddenText';
import legacyHeadingStyles from '../Heading/legacy.module.scss';
import styles from './index.module.scss';

interface Props {
  idAttr?: string;
  brandTitle?: string;
  releaseDateTimeStamp: number;
  episodeTitle?: string;
  ariaHidden?: boolean;
  className?: string;
  headingVariant: 'radio' | 'tv';
  isLite?: boolean;
}

const OnDemandHeading = ({
  idAttr = '',
  brandTitle,
  releaseDateTimeStamp,
  episodeTitle = '',
  ariaHidden = false,
  className = '',
  headingVariant,
  isLite = false,
}: Props) => {
  const { timezone, datetimeLocale } = use(ServiceContext);

  const formattedTimestamp = formatUnixTimestamp({
    timestamp: releaseDateTimeStamp,
    format: 'LL',
    timezone,
    locale: datetimeLocale,
    isRelative: false,
  });

  const TextWrapper = ariaHidden ? Fragment : 'span';

  return (
    <Heading
      level={1}
      fontVariant="serifMedium"
      size="canon"
      {...(idAttr && { id: idAttr })}
      className={clsx(
        legacyHeadingStyles.headline,
        headingVariant === 'radio' && legacyHeadingStyles.onDemandRadio,
        headingVariant === 'tv' && legacyHeadingStyles.onDemandTv,
        headingVariant === 'tv' && isLite && legacyHeadingStyles.onDemandTvLite,
        className,
      )}
      {...(idAttr === 'content' && { tabIndex: -1 })}
      {...(ariaHidden && { as: 'strong', 'aria-hidden': 'true' })}
    >
      <TextWrapper {...(ariaHidden ? {} : { role: 'text' })}>
        <span className={styles.brandTitle} data-testid="brand-title">
          {brandTitle}
        </span>
        <VisuallyHiddenText>, </VisuallyHiddenText>
        <span className={styles.subheading} data-testid="sub-heading">
          {episodeTitle || formattedTimestamp}
        </span>
      </TextWrapper>
    </Heading>
  );
};

export default OnDemandHeading;
