import { ReactSDKClient } from '@optimizely/react-sdk';

// decide() records an impression on every call, so share one decision per name.
const decisions = new WeakMap<
  ReactSDKClient,
  Map<string, Promise<string | null>>
>();

const decideOnce = (
  optimizely: ReactSDKClient,
  name: string,
  timeout?: number,
) => {
  let clientDecisions = decisions.get(optimizely);
  if (!clientDecisions) {
    clientDecisions = new Map();
    decisions.set(optimizely, clientDecisions);
  }

  let decision = clientDecisions.get(name);
  if (!decision) {
    const cache = clientDecisions;
    decision = optimizely
      .onReady({ timeout })
      .then(({ success }) => {
        if (!success) {
          // Not cached, so a later call can try again.
          cache.delete(name);
          return null;
        }
        return optimizely.decide(name).variationKey;
      })
      .catch(error => {
        cache.delete(name);
        throw error;
      });
    clientDecisions.set(name, decision);
  }

  return decision;
};

export default decideOnce;
