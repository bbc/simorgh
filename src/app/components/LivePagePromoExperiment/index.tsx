import Promo from '#components/OptimoPromos';
import useViewTracker from '#app/hooks/useViewTracker';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import {
  LIVE_PAGE_PROMO_EXPERIMENT_NAME,
  LIVE_PAGE_PROMO_EXPERIMENT_VARIANT,
} from './config';
import { LivePagePromo } from './getLivePageBlock';
import styles from './index.module.scss';

interface LivePagePromoExperimentProps {
  livePage: LivePagePromo | null;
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

const LivePagePromoExperiment = ({
  livePage,
}: LivePagePromoExperimentProps) => {
  const viewTracker = useViewTracker(eventTrackingData);

  if (!livePage) {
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
        to={livePage.destinationUrl}
        ariaLabelledBy={ariaLabelledBy}
        eventTrackingData={{ block: eventTrackingData }}
      >
        <Promo.Link className={styles.link}>
          <Promo.LiveLabel id={ariaLabelledBy}>
            <Promo.Content headline={livePage.headline} isLive />
          </Promo.LiveLabel>
        </Promo.Link>
      </Promo>
    </div>
  );
};

export default LivePagePromoExperiment;
