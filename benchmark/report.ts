import {
  getUrl,
  MIN_PACKAGE_CHANGE_BYTES,
  MIN_SIZE_CHANGE_BYTES,
  MIN_TIMING_CHANGE,
  MIN_TOTAL_JS_CHANGE_BYTES,
  PAGES,
  REQUESTS_PER_ROUND,
} from './config.ts';
import { compareTimings, getSizeVerdict } from './stats.ts';
import type { Comparison, Verdict } from './stats.ts';
import type { BuildSizes, PageResult, PerVersion, Platform } from './types.ts';

type Summary = {
  verdict: Verdict;
  cell: string;
};

const ICONS: Record<Verdict, string> = {
  regression: '🔴',
  improvement: '🟢',
  'no-regression': '⚪',
  inconclusive: '🟡',
};

const PLATFORM_HEADINGS: Record<Platform, string> = {
  canonical: 'Canonical',
  amp: 'AMP',
  lite: 'Lite',
  app: 'App',
};
const PLATFORMS = Object.keys(PLATFORM_HEADINGS) as Platform[];

const formatThreshold = (bytes: number) => `${bytes / 1024} KB`;

const minTimingChange = `${MIN_TIMING_CHANGE * 100}%`;
const minSizeChange = formatThreshold(MIN_SIZE_CHANGE_BYTES);

const percent = (value: number) =>
  `${value > 0 ? '+' : ''}${(value * 100).toFixed(1)}%`;

const beforeAndAfter = (
  { base, head }: PerVersion<number>,
  unit: 'ms' | 'KB' | 'MB',
) => `${base.toFixed(1)} → ${head.toFixed(1)} ${unit}`;

const formatSizes = ({ base, head }: PerVersion<number>) => {
  const [unit, bytesPerUnit] =
    base < 10 * 1024 ** 2
      ? (['KB', 1024] as const)
      : (['MB', 1024 ** 2] as const);

  return beforeAndAfter(
    { base: base / bytesPerUnit, head: head / bytesPerUnit },
    unit,
  );
};

const describeSizeChange = ({ base, head }: PerVersion<number>) =>
  `${(Math.abs(head - base) / 1024).toFixed(1)} KB ${head > base ? 'larger' : 'smaller'}`;

const createTable = (headings: string[], rows: string[][]) =>
  [headings, headings.map(() => '---'), ...rows]
    .map(cells => `| ${cells.join(' | ')} |`)
    .join('\n');

const createPlatformTable = (summaries: Map<string, Summary>) =>
  createTable(
    ['Page', ...PLATFORMS.map(platform => PLATFORM_HEADINGS[platform])],
    PAGES.map(({ name, path }) => [
      name,
      ...PLATFORMS.map(
        platform => summaries.get(getUrl(path, platform))?.cell ?? '–',
      ),
    ]),
  );

const createOverview = (
  summaries: Map<string, Summary>,
  regressionDescription: string,
) => {
  const verdicts = [...summaries.values()].map(({ verdict }) => verdict);
  const count = (verdict: Verdict) =>
    verdicts.filter(value => value === verdict).length;
  const describeCount = (matching: number) =>
    `${matching} of ${verdicts.length} pages ${matching === 1 ? 'is' : 'are'}`;

  if (count('regression')) {
    return `${ICONS.regression} ${describeCount(count('regression'))} ${regressionDescription}`;
  }
  if (count('inconclusive')) {
    return `${ICONS.inconclusive} No regressions detected, but ${describeCount(count('inconclusive'))} too noisy to be sure`;
  }
  return `${ICONS['no-regression']} No regressions detected`;
};

const summariseTiming = (latency: Comparison): Summary => {
  const change = `${Math.abs(latency.change * 100).toFixed(0)}%`;
  const descriptions: Partial<Record<Verdict, string>> = {
    regression: `<br>**${change} slower**`,
    improvement: `<br>**${change} faster**`,
    inconclusive: '<br>**Too noisy to tell**',
  };

  return {
    verdict: latency.verdict,
    cell: `${ICONS[latency.verdict]} ${beforeAndAfter(latency, 'ms')}${descriptions[latency.verdict] ?? ''}`,
  };
};

const getSizeParts = ({ sizes: { base, head } }: PageResult) =>
  [
    { name: 'JS', base: base.js, head: head.js },
    { name: 'CSS', base: base.css, head: head.css },
    { name: 'HTML', base: base.html, head: head.html },
  ].map(part => ({ ...part, verdict: getSizeVerdict(part) }));

const summariseSizes = (result: PageResult): Summary => {
  const parts = getSizeParts(result);
  const verdicts = parts.map(({ verdict }) => verdict);
  const verdict =
    (['regression', 'improvement'] as const).find(value =>
      verdicts.includes(value),
    ) ?? 'no-regression';

  const totals = {
    base: parts.reduce((total, { base }) => total + base, 0),
    head: parts.reduce((total, { head }) => total + head, 0),
  };
  const changes = parts
    .filter(part => part.verdict !== 'no-regression')
    .map(
      ({ name, base, head }) =>
        `<br>**${name} ${describeSizeChange({ base, head })}**`,
    );

  return {
    verdict,
    cell: `${ICONS[verdict]} ${formatSizes(totals)}${changes.join('')}`,
  };
};

const summariseBuildSizes = ({ base, head }: PerVersion<BuildSizes>) =>
  [
    {
      name: 'All JS',
      sizes: { base: base.js, head: head.js },
      minChange: MIN_TOTAL_JS_CHANGE_BYTES,
    },
    {
      name: 'Lambda package',
      sizes: { base: base.lambdaPackage, head: head.lambdaPackage },
      minChange: MIN_PACKAGE_CHANGE_BYTES,
    },
  ].map(({ name, sizes, minChange }) => {
    const verdict = getSizeVerdict(sizes, minChange);

    return {
      name,
      sizes,
      minChange,
      verdict,
      result:
        verdict === 'no-regression'
          ? `Under the ${formatThreshold(minChange)} limit`
          : `**${describeSizeChange(sizes)}**`,
    };
  });

const formatDetailedTiming = (timing: Comparison) =>
  `${beforeAndAfter(timing, 'ms')}, ${percent(timing.change)} (${percent(timing.low)} to ${percent(timing.high)})`;

export default (results: PageResult[], buildSizes: PerVersion<BuildSizes>) => {
  const timings = results.map(({ url, rounds }) => ({
    url,
    latency: compareTimings(rounds, 'latency'),
    cpu: compareTimings(rounds, 'cpu'),
  }));
  const timingSummaries = new Map(
    timings.map(({ url, latency }) => [url, summariseTiming(latency)]),
  );
  const sizeSummaries = new Map(
    results.map(result => [result.url, summariseSizes(result)]),
  );
  const buildSummaries = summariseBuildSizes(buildSizes);
  const largerBuilds = buildSummaries.filter(
    ({ verdict }) => verdict === 'regression',
  );
  const buildOverview = largerBuilds.length
    ? `${ICONS.regression} ${largerBuilds.map(({ name, sizes }) => `${name} ${describeSizeChange(sizes)}`).join(', ')}`
    : `${ICONS['no-regression']} No regressions detected`;
  const requests = results[0].rounds.length * REQUESTS_PER_ROUND;

  return `# Benchmark results

- **Server rendering:** ${createOverview(timingSummaries, 'slower')}
- **Page weight:** ${createOverview(sizeSummaries, 'heavier')}
- **Build output:** ${buildOverview}

## Server rendering

Typical response time, before → after the PR.

${createPlatformTable(timingSummaries)}

<details>
<summary>Detailed timings</summary>

Medians from ${requests} requests per page to each version. The range in brackets is where the real change is likely to be (95% confidence interval).

The percentage is the median change across pairs of back-to-back measurements, so it can differ slightly from the change between the two medians.

CPU time is only for information, as it's too noisy to flag regressions reliably.

${createTable(
  ['URL', 'Response time', 'CPU time'],
  timings.map(({ url, latency, cpu }) => [
    `\`${url}\``,
    `${ICONS[latency.verdict]} ${formatDetailedTiming(latency)}`,
    formatDetailedTiming(cpu),
  ]),
)}

</details>

## Page weight

Total gzipped HTML, JS and CSS, before → after the PR. JS and CSS files that are only loaded later by JS aren't included, but that JS is counted in the build output below.

${createPlatformTable(sizeSummaries)}

<details>
<summary>JS, CSS and HTML breakdown</summary>

${createTable(
  ['URL', 'JS', 'CSS', 'HTML'],
  results.map(result => [
    `\`${result.url}\``,
    ...getSizeParts(result).map(
      part => `${ICONS[part.verdict]} ${formatSizes(part)}`,
    ),
  ]),
)}

</details>

## Build output

Gzipped size of everything we build, before → after the PR. **All JS** covers every page and service, including code that's only loaded later. **Lambda package** is close to the size of the release zip.

${createTable(
  ['Output', 'Before → after', 'Result'],
  buildSummaries.map(({ name, sizes, verdict, result }) => [
    `**${name}**`,
    formatSizes(sizes),
    `${ICONS[verdict]} ${result}`,
  ]),
)}

## Key

- ${ICONS.regression} Regression: more than ${minTimingChange} slower and unlikely to be noise, or at least ${minSizeChange} larger
- ${ICONS.improvement} Improvement: the same limits in the other direction
- ${ICONS['no-regression']} Within normal range: no regression above ${minTimingChange}, or a size change under ${minSizeChange}
- ${ICONS.inconclusive} Too noisy to tell: a regression above ${minTimingChange} can't be ruled out, so try running it again
- – Not benchmarked

These are local measurements using fixture data, so use them to compare the two versions, not to predict production timings.
`;
};
