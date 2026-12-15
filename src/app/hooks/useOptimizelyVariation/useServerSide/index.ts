import { useContext, useEffect } from 'react';

import { OptimizelyContext } from '@optimizely/react-sdk';

import { RequestContext } from '#app/contexts/RequestContext';
import activateExperiment, { noteInactivePage } from '../activateExperiment';

export default (
  experimentName: string,
  shouldActivate?: boolean,
  activationKey?: string,
) => {
  const { optimizely } = useContext(OptimizelyContext);
  const { serverSideExperiments } = useContext(RequestContext);

  const experiment = serverSideExperiments?.find(
    ({ experimentName: serverSideExperiment }) =>
      serverSideExperiment === experimentName,
  );
  const { enabled, variation } = experiment || {};
  const activeVariation =
    shouldActivate !== false && enabled && variation && variation !== 'false'
      ? variation
      : null;

  useEffect(() => {
    let active = true;
    if (!activeVariation && activationKey !== undefined) {
      noteInactivePage(experimentName, activationKey);
    }
    if (optimizely && activeVariation) {
      activateExperiment({
        optimizely,
        experimentName,
        experimentVariation: activeVariation,
        shouldActivate: () => active,
        activationKey,
      });
    }

    return () => {
      active = false;
    };
  }, [optimizely, experimentName, activeVariation, activationKey]);

  return optimizely ? activeVariation : null;
};
