import { OptimizelyContext } from '@optimizely/react-sdk';
import { useContext, useEffect } from 'react';
import { RequestContext } from '#app/contexts/RequestContext';
import activateExperiment from '../activateExperiment';

export default (experimentName: string, isEnabled = true) => {
  const { optimizely } = useContext(OptimizelyContext);
  const { serverSideExperiments } = useContext(RequestContext);

  const experiment = isEnabled
    ? serverSideExperiments?.find(
        ({ experimentName: serverSideExperiment }) =>
          serverSideExperiment === experimentName,
      )
    : undefined;
  const { enabled, variation } = experiment || {};
  const activeVariation =
    enabled && variation && variation !== 'false' ? variation : null;

  useEffect(() => {
    if (optimizely && activeVariation) {
      activateExperiment({
        optimizely,
        experimentName,
        experimentVariation: activeVariation,
      });
    }
  }, [optimizely, experimentName, activeVariation]);

  return optimizely ? activeVariation : null;
};
