import { use } from 'react';
import Promo from '#components/OptimoPromos';
import { TopStoryItem } from '#app/pages/ArticlePage/PagePromoSections/TopStoriesSection/types';
import useViewTracker from '#app/hooks/useViewTracker';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import { ServiceContext } from '#app/contexts/ServiceContext';
import {
  LIVE_PAGE_PROMO_EXPERIMENT_NAME,
  LIVE_PAGE_PROMO_EXPERIMENT_VARIANT,
} from './config';
import getLivePageBlock from './getLivePageBlock';
import styles from './index.module.scss';

interface LivePagePromoExperimentProps {
  blocks: TopStoryItem[];
}

const eventTrackingData: EventTrackingData = {
  componentName: 'top-bar-live-promo',
  experimentName: LIVE_PAGE_PROMO_EXPERIMENT_NAME,
  experimentVariant: LIVE_PAGE_PROMO_EXPERIMENT_VARIANT,
  sendOptimizelyEvents: true,
  optimizelyViewEventName: 'live-promo-view',
  optimizelyClickEventName: 'live-promo-click',
};

const ariaLabelledBy = 'live-page-promo-experiment';

const LivePagePromoExperiment = ({ blocks }: LivePagePromoExperimentProps) => {
  const { service } = use(ServiceContext);
  const viewTracker = useViewTracker(eventTrackingData);

  const livePageBlock = getLivePageBlock(blocks, service);

  if (!livePageBlock) {
    return null;
  }

  return (
    <div
      className={styles.wrapper}
      data-testid="top-bar-live-promo"
      {...viewTracker}
    >
      <Promo
        className={styles.promo}
        to={livePageBlock.destinationUrl}
        ariaLabelledBy={ariaLabelledBy}
        eventTrackingData={{ block: eventTrackingData }}
      >
        <Promo.Link>
          <Promo.LiveLabel id={ariaLabelledBy}>
            <Promo.Content headline={livePageBlock.headline} isLive />
          </Promo.LiveLabel>
        </Promo.Link>
      </Promo>
    </div>
  );
};

export default LivePagePromoExperiment;
