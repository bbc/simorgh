import roundTo2Decimals from './helpers/roundTo2Decimals';
import { LiteSiteMeasurement } from './measurementResults';

export type AggregatedMeasurement = LiteSiteMeasurement & {
  runs: number;
  localMinimumWeight: number;
  localMaximumWeight: number;
};

export const getMedian = (values: number[]) => {
  const sortedValues = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sortedValues.length / 2);

  return sortedValues.length % 2 === 0
    ? (sortedValues[middle - 1] + sortedValues[middle]) / 2
    : sortedValues[middle];
};

const medianOf = (
  runs: LiteSiteMeasurement[],
  key: keyof Omit<LiteSiteMeasurement, 'path' | 'pageType'>,
) => getMedian(runs.map(run => run[key]));

const groupRunsByPath = (measurements: LiteSiteMeasurement[]) =>
  Object.values(
    measurements.reduce<Record<string, LiteSiteMeasurement[]>>(
      (groups, measurement) => ({
        ...groups,
        [measurement.path]: [...(groups[measurement.path] ?? []), measurement],
      }),
      {},
    ),
  );

// Collapses repeated runs of the same page into one measurement using medians
export const aggregateRunsByPath = (
  measurements: LiteSiteMeasurement[],
): AggregatedMeasurement[] =>
  groupRunsByPath(measurements).map(runs => {
    const localWeights = runs.map(({ localPageWeight }) => localPageWeight);

    return {
      path: runs[0].path,
      pageType: runs[0].pageType,
      runs: runs.length,
      localPageWeight: medianOf(runs, 'localPageWeight'),
      livePageWeight: medianOf(runs, 'livePageWeight'),
      localRequestCount: medianOf(runs, 'localRequestCount'),
      liveRequestCount: medianOf(runs, 'liveRequestCount'),
      localBeaconCount: medianOf(runs, 'localBeaconCount'),
      localBeaconSize: medianOf(runs, 'localBeaconSize'),
      localMinimumWeight: Math.min(...localWeights),
      localMaximumWeight: Math.max(...localWeights),
    };
  });

export const getPageRows = (pages: AggregatedMeasurement[]) =>
  pages.map(
    ({
      path,
      pageType,
      runs,
      localPageWeight,
      livePageWeight,
      localMinimumWeight,
      localMaximumWeight,
      localRequestCount,
      liveRequestCount,
      localBeaconCount,
      localBeaconSize,
    }) => ({
      URL: path,
      'Page Type': pageType,
      Runs: runs,
      'Local Median (KB)': roundTo2Decimals(localPageWeight),
      'Local Min (KB)': roundTo2Decimals(localMinimumWeight),
      'Local Max (KB)': roundTo2Decimals(localMaximumWeight),
      'Local Spread (KB)': roundTo2Decimals(
        localMaximumWeight - localMinimumWeight,
      ),
      'Live Median (KB)': roundTo2Decimals(livePageWeight),
      'Delta (KB)': roundTo2Decimals(localPageWeight - livePageWeight),
      'Increase (%)': roundTo2Decimals(
        ((localPageWeight - livePageWeight) / livePageWeight) * 100,
      ),
      'Local Requests': localRequestCount,
      'Live Requests': liveRequestCount,
      'Beacons (median)': localBeaconCount,
      'Beacon Size (KB, median)': roundTo2Decimals(localBeaconSize),
    }),
  );
