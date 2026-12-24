/* eslint-disable jsx-a11y/aria-role */
import { use } from 'react';
import moment from 'moment';
import formatDuration from '#app/lib/utilities/formatDuration';
import Promo from '#components/Promo';
import { Summary } from '#app/models/types/curationData';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import isMediaType from '#app/lib/utilities/isMedia';
import { MY_NEWS_PAGE } from '#app/routes/utils/pageTypes';
import VisuallyHiddenText from '../../VisuallyHiddenText';
import { ServiceContext } from '../../../contexts/ServiceContext';
import { RequestContext } from '../../../contexts/RequestContext';
import LiveLabel from '../../LiveLabel';
import ReadTime from '../../ReadTime';
import styles from './index.styles';

type CurationPromoProps = Summary & {
  showRelatedTopic?: boolean;
  showReadTime?: boolean;
  isVideoCollection?: boolean;
};

const CurationPromo = ({
  id,
  title,
  lastPublished,
  imageUrl,
  imageAlt,
  lazy,
  link,
  type,
  duration: mediaDuration,
  headingLevel = 2,
  isLive,
  eventTrackingData,
  isPortraitImage,
  relatedTopic,
  isVideoCollection = false,
  showRelatedTopic,
  showReadTime = false,
  readTime,
}: CurationPromoProps) => {
  const { isAmp, isLite, pageType } = use(RequestContext);
  const { translations } = use(ServiceContext);

  const shouldShowFallbackPlaceholder = !imageUrl && pageType === MY_NEWS_PAGE;

  const audioTranslation = translations?.media?.audio;
  const videoTranslation = translations?.media?.video;
  const photoGalleryTranslation = translations?.media?.photogallery;
  const durationTranslation = translations?.media?.duration;
  const showDuration = mediaDuration && ['video', 'audio'].includes(type);
  const durationString = showDuration
    ? `, ${durationTranslation} ${formatDuration({
        duration: moment.duration(mediaDuration, 'seconds'),
        separator: ',',
      })}`
    : '';
  const isMedia = isMediaType(type);
  const typeTranslated =
    (type === 'audio' && `${audioTranslation}, `) ||
    (type === 'video' && `${videoTranslation}, `) ||
    (type === 'photogallery' && `${photoGalleryTranslation}, `);

  const clickTrackerHandler = useClickTrackerHandler(eventTrackingData);

  const relatedTopicToShow =
    showRelatedTopic &&
    type === 'article' &&
    relatedTopic?.title?.trim() &&
    relatedTopic.link?.url
      ? relatedTopic
      : null;

  const relatedTopicEventTrackingData = {
    ...eventTrackingData,
    itemTracker: {
      ...eventTrackingData?.itemTracker,
      type: 'simple-curation-grid-related-topic',
      text: relatedTopic?.title,
    },
  };

  const relatedTopicClickTrackerHandler = useClickTrackerHandler(
    relatedTopicEventTrackingData,
  );

  return (
    <Promo css={styles.promo} className="">
      {(imageUrl || shouldShowFallbackPlaceholder) && (
        <Promo.Image
          src={imageUrl}
          alt={imageAlt}
          lazyLoad={lazy}
          isAmp={isAmp}
          isPortraitImage={isPortraitImage}
          {...(isLite && { css: styles.image })}
          {...(isVideoCollection && { mobileSize: '100vw' })}
        >
          {isMedia && (
            <Promo.MediaIcon css={styles.icon} type={type}>
              {showDuration ? mediaDuration : ''}
            </Promo.MediaIcon>
          )}
        </Promo.Image>
      )}
      <Promo.Heading as={`h${headingLevel}`}>
        {isMedia ? (
          <Promo.A href={link} aria-labelledby={id} {...clickTrackerHandler}>
            <span id={id} role="text">
              <VisuallyHiddenText data-testid="visually-hidden-text">
                {typeTranslated}
              </VisuallyHiddenText>
              {title}
              {showDuration && (
                <VisuallyHiddenText>{durationString}</VisuallyHiddenText>
              )}
            </span>
          </Promo.A>
        ) : (
          <Promo.A href={link} {...clickTrackerHandler}>
            {isLive ? (
              <span css={styles.liveLabel}>
                <LiveLabel>{title}</LiveLabel>
              </span>
            ) : (
              title
            )}
          </Promo.A>
        )}
      </Promo.Heading>
      {!isLive ? (
        <div
          css={styles.metadataAndTopicData}
          className="metadata-and-topic-data"
        >
          {relatedTopicToShow && (
            <a
              href={relatedTopicToShow.link.url}
              css={styles.relatedTopicLink}
              className="related-topic-link"
              {...relatedTopicClickTrackerHandler}
            >
              {relatedTopicToShow.title}
            </a>
          )}
          <Promo.Timestamp className="promo-timestamp">
            {lastPublished}
          </Promo.Timestamp>
        </div>
      ) : null}
      {showReadTime && Number.isFinite(readTime) && Number(readTime) > 0 && (
        <ReadTime readTimeValue={Number(readTime)} />
      )}
    </Promo>
  );
};

export default CurationPromo;
