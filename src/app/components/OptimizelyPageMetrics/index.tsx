import { useContext } from 'react';
import { RequestContext } from '#contexts/RequestContext';
import { useActivatedExperiments } from '#app/lib/optimizelyDecisionStore';
import { getPageMetricsExperiments } from '#app/components/Experiment/selectors';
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
