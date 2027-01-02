import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import { RelatedTopic } from '#app/models/types/curationData';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';

type Props = {
  relatedTopic: RelatedTopic;
  eventTrackingData?: EventTrackingData;
  trackingType: string;
  className?: string;
};

// A component of its own so that tracking is only built for topics that are shown.
const RelatedTopicLink = ({
  relatedTopic,
  eventTrackingData,
  trackingType,
  className,
}: Props) => {
  const clickTrackerHandler = useClickTrackerHandler({
    ...eventTrackingData,
    itemTracker: {
      ...eventTrackingData?.itemTracker,
      type: trackingType,
      text: relatedTopic.title,
    },
  });

  return (
    <a
      href={relatedTopic.link.url}
      className={className}
      {...clickTrackerHandler}
    >
      {relatedTopic.title}
    </a>
  );
};

export default RelatedTopicLink;
