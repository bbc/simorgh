import { compareTimings, getSizeVerdict, getTimingVerdict } from './stats.ts';
import type { Round } from './types.ts';

const createRounds = (getRatio: (session: number, round: number) => number) =>
  Array.from({ length: 4 }, (_, session) =>
    Array.from({ length: 10 }, (__, round): Round => {
      const base = 20 + round;
      const timing = { base, head: base * getRatio(session, round) };
      return { session, cpu: timing, latency: timing };
    }),
  ).flat();

describe('compareTimings', () => {
  it('should detect a consistent slowdown', () => {
    const result = compareTimings(
      createRounds((_, round) => 1.1 + (round % 3) / 100),
      'cpu',
    );

    expect(result.verdict).toBe('regression');
    expect(result.change).toBeCloseTo(0.11);
    expect(result.low).toBeGreaterThan(0.09);
    expect(result.high).toBeLessThan(0.13);
  });

  it('should detect a consistent speed-up', () => {
    const rounds = createRounds(() => 0.8);

    expect(compareTimings(rounds, 'latency').verdict).toBe('improvement');
  });

  it('should not report a regression when the versions perform the same', () => {
    const rounds = createRounds((_, round) => (round % 2 ? 1.01 : 0.99));

    expect(compareTimings(rounds, 'cpu').verdict).toBe('no-regression');
  });

  it('should be inconclusive when only one session is slower', () => {
    const rounds = createRounds(session => (session === 0 ? 1.3 : 1));

    expect(compareTimings(rounds, 'cpu').verdict).toBe('inconclusive');
  });

  it('should give the same result for the same measurements', () => {
    const rounds = createRounds((session, round) => 1 + (session * round) / 99);

    expect(compareTimings(rounds, 'cpu')).toEqual(
      compareTimings(rounds, 'cpu'),
    );
  });
});

describe('getTimingVerdict', () => {
  it.each([
    ['regression', { change: 0.06, low: 0.01, high: 0.11 }],
    ['improvement', { change: -0.06, low: -0.11, high: -0.01 }],
    ['no-regression', { change: 0.02, low: 0.01, high: 0.04 }],
    ['inconclusive', { change: 0.03, low: 0.01, high: 0.06 }],
    ['inconclusive', { change: 0.06, low: -0.01, high: 0.12 }],
  ])('should return %s for %o', (verdict, interval) => {
    expect(getTimingVerdict(interval)).toBe(verdict);
  });
});

describe('getSizeVerdict', () => {
  it.each([
    ['regression', 1024],
    ['no-regression', 1023],
    ['no-regression', -1023],
    ['improvement', -1024],
  ])('should return %s for a change of %i bytes', (verdict, change) => {
    expect(getSizeVerdict({ base: 5000, head: 5000 + change })).toBe(verdict);
  });
});
