import { ReactSDKClient } from '@optimizely/react-sdk';

// decide() records an impression on every call, so share one decision per name.
const decisions = new WeakMap<
  ReactSDKClient,
  Map<string, Promise<string | null>>
>();

// Wrappers still waiting for each experiment's decision.
const waiting = new Map<string, Set<symbol>>();

const isWaitedFor = (name: string) => (waiting.get(name)?.size ?? 0) > 0;

/** Registers a wrapper as waiting, and returns a function to stop waiting. */
export const waitForDecision = (name: string) => {
  const subscriber = Symbol(name);
  const subscribers = waiting.get(name) ?? new Set<symbol>();
  subscribers.add(subscriber);
  waiting.set(name, subscribers);

  return () => {
    subscribers.delete(subscriber);
  };
};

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
        // With nobody waiting, no impression is recorded for UI that was never
        // shown.
        if (!success || !isWaitedFor(name)) {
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
