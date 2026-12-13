import { OptimizelyContext } from '@optimizely/react-sdk';
import { useContext, useEffect } from 'react';
import { RequestContext } from '#app/contexts/RequestContext';
import activateExperiment, { noteInactivePage } from '../activateExperiment';

export default (
  experimentName: string,
  isEnabled?: boolean,
  activationKey?: string,
) => {
  const { optimizely } = useContext(OptimizelyContext);
  const { serverSideExperiments } = useContext(RequestContext);

  const experiment =
    isEnabled !== false
      ? serverSideExperiments?.find(
          ({ experimentName: serverSideExperiment }) =>
            serverSideExperiment === experimentName,
        )
      : undefined;
  const { enabled, variation } = experiment || {};
  const activeVariation =
    enabled && variation && variation !== 'false' ? variation : null;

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
