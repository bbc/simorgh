import moment, { MomentInput } from 'moment-timezone';

const magnitudes = {
  days: 24 * 60 * 60 * 1000,
  hours: 60 * 60 * 1000,
  minutes: 60 * 1000,
  seconds: 1000,
  milliseconds: 1,
};

export type TimeDifference = Partial<Record<keyof typeof magnitudes, number>>;

const toMilliseconds = (timeDifference: TimeDifference) =>
  Object.entries(timeDifference).reduce(
    (total, [unit, amount]) =>
      total + (amount ?? 0) * magnitudes[unit as keyof typeof magnitudes],
    0,
  );

export const subtractTimeDifference = (
  timestamp: number,
  timeDifference: TimeDifference,
) => timestamp - toMilliseconds(timeDifference);

const addTimeDifference = (timestamp: number, timeDifference: TimeDifference) =>
  timestamp + toMilliseconds(timeDifference);

export const timestampGenerator = (timeDifference: TimeDifference): number =>
  subtractTimeDifference(Date.now(), timeDifference);

/**
 * Returns timestamps that are each `interval` before a mock "current" time,
 * followed by that mock current time. The mock current time is midnight local
 * time on `date` (or today) plus the first interval, so as long as every
 * interval is under 24 hours all timestamps fall on the same local day.
 *
 * For example, `sameDayTimestampsGenerator({ intervals: [{ hours: 23 }, { minutes: 30 }] })`
 * returns timestamps for 00:00, 22:30 and 23:00.
 *
 * Intervals should be provided in descending order.
 */
export const sameDayTimestampsGenerator = ({
  intervals,
  date,
}: {
  intervals: TimeDifference[];
  date?: MomentInput;
}): number[] => {
  if (!Array.isArray(intervals)) {
    throw new Error(
      'Invalid intervals argument passed to sameDayTimestampsGenerator',
    );
  }

  const startOfDayTimestamp = moment(date).startOf('day').valueOf();
  const mockCurrentTimestamp = addTimeDifference(
    startOfDayTimestamp,
    intervals[0],
  );

  return [
    ...intervals.map(interval =>
      subtractTimeDifference(mockCurrentTimestamp, interval),
    ),
    mockCurrentTimestamp,
  ];
};

export const isBritishSummerTime = (timestamp: MomentInput): boolean =>
  moment.tz(timestamp, 'Europe/London').isDST();
