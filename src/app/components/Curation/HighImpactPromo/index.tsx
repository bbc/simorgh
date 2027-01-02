import { use } from 'react';
import { Summary, RelatedTopic } from '#app/models/types/curationData';
import Promo from '#components/Promo';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { getBrandPath } from '#app/legacy/containers/Brand';
import styles from './index.styles';

export interface HighImpactPromoProps extends Summary {
  relatedTopic?: RelatedTopic | null;
  showRelatedTopic?: boolean;
}

// A component of its own so that tracking is only built for topics that are shown.
const RelatedTopicSubject = ({
  link,
  text,
  eventTrackingData,
}: Pick<HighImpactPromoProps, 'eventTrackingData'> & {
  link?: string;
  text?: string;
}) => {
  const clickTrackerHandler = useClickTrackerHandler({
    ...eventTrackingData,
    itemTracker: {
      ...eventTrackingData?.itemTracker,
      type: 'simple-curation-grid-related-topic',
      text,
    },
  });

  return (
    <Promo.A href={link} css={styles.subject} {...clickTrackerHandler}>
      {text}
    </Promo.A>
  );
};

const HighImpactPromo = ({
  title,
  imageUrl,
  imageAlt,
  lazy,
  link,
  headingLevel = 3,
  eventTrackingData,
  relatedTopic,
  showRelatedTopic,
}: HighImpactPromoProps) => {
  const { isAmp } = use(RequestContext);
  const { dir, service, brandName } = use(ServiceContext) || {};

  const relatedTopicToShow = showRelatedTopic ? relatedTopic : null;
  const subjectLink =
    relatedTopicToShow?.link?.url ||
    (service ? getBrandPath(service) : undefined);
  const subjectText = relatedTopicToShow?.title || brandName;
  const hasSubject = Boolean(subjectLink && subjectText);

  const clickTrackerHandler = useClickTrackerHandler(eventTrackingData);

  return (
    <div data-testid="high-impact-promo" css={styles.promo} dir={dir}>
      {imageUrl && (
        <div css={styles.imageContainer}>
          <Promo.Image
            src={imageUrl}
            alt={imageAlt}
            lazyLoad={lazy}
            isAmp={isAmp}
          />
        </div>
      )}
      <div css={styles.content}>
        <Promo.Heading as={`h${headingLevel}`} css={styles.heading}>
          <Promo.A
            href={link}
            css={styles.headingLink}
            {...clickTrackerHandler}
          >
            {title}
          </Promo.A>
        </Promo.Heading>
        {hasSubject && <div css={styles.divider} />}
        {hasSubject && relatedTopicToShow && (
          <RelatedTopicSubject
            link={subjectLink}
            text={subjectText}
            eventTrackingData={eventTrackingData}
          />
        )}
        {hasSubject && !relatedTopicToShow && (
          <Promo.A
            href={subjectLink}
            css={styles.subject}
            {...clickTrackerHandler}
          >
            {subjectText}
          </Promo.A>
        )}
      </div>
    </div>
  );
};

export default HighImpactPromo;
