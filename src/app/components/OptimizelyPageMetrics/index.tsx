import { useContext } from 'react';

import { getPageMetricsExperiments } from '#app/components/Experiment/selectors';
import { useActivatedExperiments } from '#app/lib/optimizelyDecisionStore';
import { RequestContext } from '#contexts/RequestContext';
import PageCompleteTracking from './PageCompleteTracking';
import ScrollDepthTracking from './ScrollDepthTracking';

type Props = {
  trackPageDepth?: boolean;
  trackPageComplete?: boolean;
};

const OptimizelyPageMetrics = ({
  trackPageDepth = false,
  trackPageComplete = false,
}: Props) => {
  const { isAmp, pageType } = useContext(RequestContext);
  const activatedExperiments = useActivatedExperiments();

  const experimentsForPageType = getPageMetricsExperiments(pageType);

  const isInExperiment =
    !isAmp &&
    experimentsForPageType.some(name => activatedExperiments.has(name));

  if (!isInExperiment) {
    return null;
  }

  return (
    <>
      {trackPageComplete && <PageCompleteTracking />}
      {trackPageDepth && <ScrollDepthTracking />}
    </>
  );
};

export default OptimizelyPageMetrics;
