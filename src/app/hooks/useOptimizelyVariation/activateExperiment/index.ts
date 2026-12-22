import { ReactSDKClient } from '@optimizely/react-sdk';

import onClient from '#lib/utilities/onClient';

// Module-level (not per hook-instance) so concurrent renders of the same
// experiment can't each independently pass the guard and call activate().
const activatedExperiments = new Map<string, string>();

const resetActivatedExperiments = () => activatedExperiments.clear();
const noteInactivePage = (experimentName: string, activationKey: string) => {
  const previousKey = activatedExperiments.get(experimentName);
  if (previousKey !== undefined && previousKey !== activationKey) {
    activatedExperiments.delete(experimentName);
  }
};

type Props = {
  optimizely: ReactSDKClient;
  experimentName: string;
  experimentVariation: string;
  shouldActivate?: () => boolean;
  activationKey?: string;
};

const activateExperiment = async ({
  optimizely,
  experimentName,
  experimentVariation,
  shouldActivate = () => true,
  activationKey = '',
}: Props) => {
  if (onClient() && optimizely) {
    const { success } = await optimizely.onReady();
    if (
      success &&
      shouldActivate() &&
      activatedExperiments.get(experimentName) !== activationKey
    ) {
      activatedExperiments.set(experimentName, activationKey);

      // The routing layer provides the server-side experiment's rule key as
      // experimentName, while decide() requires the flag key. Our
      // Experimentation handbook requires server-side experiments to use the
      // same value for both keys, so experimentName is passed to both APIs.
      // Supporting distinct keys would require the routing data to expose the
      // flag key as well.
      optimizely.setForcedDecision(
        {
          ruleKey: experimentName,
          flagKey: experimentName,
        },
        { variationKey: experimentVariation },
      );
      optimizely.decide(experimentName);
    }
  }
};

export default activateExperiment;
export { noteInactivePage, resetActivatedExperiments };
