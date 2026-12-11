import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import { Summary } from '#app/models/types/curationData';

export interface CurationGridProps {
  summaries: Summary[];
  headingLevel?: number;
  isFirstCuration?: boolean;
  eventTrackingData: EventTrackingData;
  isVideoCollection?: boolean;
  showRelatedTopic?: boolean;
}
