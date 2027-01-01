import {
  MIN_AVERAGE_TIMING_CHANGE,
  MIN_SIZE_CHANGE_BYTES,
  MIN_TIMING_CHANGE,
  SESSIONS,
} from './config.ts';
import type { PageResult, PerVersion, Round } from './types.ts';

const BOOTSTRAP_SAMPLES = 2000;
const CONFIDENCE = 0.95;

export type Verdict =
  | 'regression'
  | 'improvement'
  | 'no-regression'
  | 'slightly-slower'
  | 'inconclusive';

export type Comparison = {
  base: number;
  head: number;
  change: number;
  low: number;
  high: number;
  verdict: Verdict;
};

const mean = (values: number[]) =>
  values.reduce((total, value) => total + value, 0) / values.length;

export const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
};

// A fixed seed (mulberry32) means the same measurements always give the same report
const createRandom = () => {
  let state = 1;

  return () => {
    /* eslint-disable no-bitwise */
    state = (state + 0x6d2b79f5) | 0;
    let hash = Math.imul(state ^ (state >>> 15), 1 | state);
    hash ^= hash + Math.imul(hash ^ (hash >>> 7), 61 | hash);
    return ((hash ^ (hash >>> 14)) >>> 0) / 4294967296;
    /* eslint-enable no-bitwise */
  };
};

const getTimingVerdict = (
  { change, low, high }: Pick<Comparison, 'change' | 'low' | 'high'>,
  minChange: number,
): Verdict => {
  if (low > 0 && change > minChange) return 'regression';
  if (high < 0 && change < -minChange) return 'improvement';
  // A wide interval alone isn't worth raising if the typical change is small
  if (change < minChange / 2) return 'no-regression';
  if (low > 0) return 'slightly-slower';
  return high < minChange ? 'no-regression' : 'inconclusive';
};

type Sample = PerVersion<number> & { session: number };

export const compareTimings = (
  samples: Sample[],
  minChange = MIN_TIMING_CHANGE,
): Comparison => {
  const sessions = new Map<number, number[]>();

  samples.forEach(({ session, base, head }) => {
    const ratios = sessions.get(session) ?? [];
    ratios.push(head / base);
    sessions.set(session, ratios);
  });

  const sessionRatios = [...sessions.values()];
  const random = createRandom();
  const resample = <T>(values: T[]) =>
    values.map(() => values[Math.floor(random() * values.length)]);

  // Rounds in a session share the same processes, so they aren't independent.
  // Resampling sessions first stops the interval from being misleadingly narrow.
  const estimates = Array.from({ length: BOOTSTRAP_SAMPLES }, () =>
    median(resample(sessionRatios).flatMap(resample)),
  ).sort((a, b) => a - b);

  const tail = (1 - CONFIDENCE) / 2;
  const interval = {
    change: median(sessionRatios.flat()) - 1,
    low: estimates[Math.floor(tail * BOOTSTRAP_SAMPLES)] - 1,
    high: estimates[Math.ceil((1 - tail) * BOOTSTRAP_SAMPLES) - 1] - 1,
  };

  return {
    base: median(samples.map(({ base }) => base)),
    head: median(samples.map(({ head }) => head)),
    ...interval,
    verdict: getTimingVerdict(interval, minChange),
  };
};

export const compareRounds = (rounds: Round[], metric: 'cpu' | 'latency') =>
  compareTimings(
    rounds.map(({ session, ...metrics }) => ({ session, ...metrics[metric] })),
  );

// Every page has the same rounds in the same order, apart from any rechecks, so
// each one can be averaged. Averaging the ratios directly would make identical
// versions look slightly slower, as a doubling outweighs a halving.
export const compareAverages = (results: PageResult[]) =>
  compareTimings(
    results[0].rounds
      .filter(({ session }) => session < SESSIONS)
      .map(({ session }, index) => ({
        session,
        base: 1,
        head: Math.exp(
          mean(
            results.map(({ rounds }) => {
              const { base, head } = rounds[index].latency;
              return Math.log(head / base);
            }),
          ),
        ),
      })),
    MIN_AVERAGE_TIMING_CHANGE,
  );

export const getChangeVerdict = (
  { base, head }: PerVersion<number>,
  minChange = MIN_SIZE_CHANGE_BYTES,
): Verdict => {
  const change = head - base;

  if (change >= minChange) return 'regression';
  if (change <= -minChange) return 'improvement';
  return 'no-regression';
};
