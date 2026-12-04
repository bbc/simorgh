import { use } from 'react';

import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import useViewTracker from '#app/hooks/useViewTracker';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import getTopicPageUrl from '#app/lib/utilities/getTopicPageUrl';
import { ComponentExperimentProps } from '#app/models/types/global';
import { TopicTag } from '#app/models/types/metadata';
import styles from './index.module.scss';

interface TopicTagsProps {
  tags: Pick<TopicTag, 'topicName' | 'topicId'>[];
  experimentProps?: ComponentExperimentProps;
  trackingSource?: string;
}

type TopicTagLinkProps = {
  tag: Pick<TopicTag, 'topicName' | 'topicId'>;
  href: string;
  position: number;
  eventTrackingData: EventTrackingData;
};

const TopicTagLink = ({
  tag,
  href,
  position,
  eventTrackingData,
}: TopicTagLinkProps) => {
  const clickTrackerHandler = useClickTrackerHandler({
    ...eventTrackingData,
    itemTracker: {
      type: 'topics-link',
      text: tag.topicName,
      position,
      resourceId: tag.topicId,
    },
  });

  return (
    <a href={href} {...clickTrackerHandler}>
      {tag.topicName}
    </a>
  );
};

export const TopicTags = ({
  tags,
  experimentProps,
  trackingSource,
}: TopicTagsProps) => {
  const componentName = trackingSource ? `${trackingSource}-topics` : 'topics';
  const { service, translations } = use(ServiceContext);
  const { variant } = use(RequestContext);
  const heading = translations?.relatedTopics ?? 'Related Topics';
  const eventTrackingData = {
    componentName,
    groupTracker: {
      name: trackingSource || heading,
      type: componentName,
      itemCount: tags.length,
    },
    ...(experimentProps && experimentProps),
  };

  const viewTracker = useViewTracker(eventTrackingData);

  if (tags?.length === 0) return null;

  const buildTopicPageUrl = (topicId: string) =>
    getTopicPageUrl({
      service,
      topicId,
      variant,
      topicsPath: translations?.topicsPath,
      absolute: true,
    });

  const hasMultiple = tags.length > 1;

  return hasMultiple ? (
    <ul
      role="list"
      className={styles.topicsContainer}
      data-testid="topic-tags-multiple"
      {...viewTracker}
    >
      {tags.map((tag, index) => (
        <li key={tag.topicId} className={styles.topicTagItem}>
          <TopicTagLink
            tag={tag}
            href={buildTopicPageUrl(tag.topicId)}
            position={index + 1}
            eventTrackingData={eventTrackingData}
          />
        </li>
      ))}
    </ul>
  ) : (
    <div
      className={styles.topicsContainer}
      data-testid="topic-tags-single"
      {...viewTracker}
    >
      <div className={styles.topicTagItem}>
        <TopicTagLink
          tag={tags[0]}
          href={buildTopicPageUrl(tags[0].topicId)}
          position={1}
          eventTrackingData={eventTrackingData}
        />
      </div>
    </div>
  );
};

export default TopicTags;
