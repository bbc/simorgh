import {
  getUrl,
  MIN_SIZE_CHANGE_BYTES,
  MIN_TIMING_CHANGE,
  PAGES,
  REQUESTS_PER_ROUND,
} from './config.ts';
import { compareTimings, getSizeVerdict } from './stats.ts';
import type { Comparison, Verdict } from './stats.ts';
import type { PageResult, PerVersion, Platform } from './types.ts';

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

const minTimingChange = `${MIN_TIMING_CHANGE * 100}%`;
const minSizeChange = `${MIN_SIZE_CHANGE_BYTES / 1024} KB`;

const percent = (value: number) =>
  `${value > 0 ? '+' : ''}${(value * 100).toFixed(1)}%`;

const wholePercent = (value: number) => `${Math.abs(value * 100).toFixed(0)}%`;

const beforeAndAfter = (
  { base, head }: PerVersion<number>,
  unit: 'ms' | 'KB',
) => `${base.toFixed(1)} → ${head.toFixed(1)} ${unit}`;

const formatSizes = ({ base, head }: PerVersion<number>) =>
  beforeAndAfter({ base: base / 1024, head: head / 1024 }, 'KB');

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

const summariseTimings = (latency: Comparison, cpu: Comparison): Summary => {
  const descriptions: Partial<Record<Verdict, string>> = {
    regression: `<br>**${wholePercent(latency.change)} slower**`,
    improvement: `<br>**${wholePercent(latency.change)} faster**`,
    inconclusive: '<br>**Too noisy to tell**',
  };
  const cell = `${ICONS[latency.verdict]} ${beforeAndAfter(latency, 'ms')}${descriptions[latency.verdict] ?? ''}`;
  const hasOnlyCpuRegressed =
    cpu.verdict === 'regression' && latency.verdict !== 'regression';

  return hasOnlyCpuRegressed
    ? {
        verdict: 'regression',
        cell: `${cell}<br>${ICONS.regression} **${wholePercent(cpu.change)} more CPU time**`,
      }
    : { verdict: latency.verdict, cell };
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
        `<br>**${name} ${(Math.abs(head - base) / 1024).toFixed(1)} KB ${head > base ? 'larger' : 'smaller'}**`,
    );

  return {
    verdict,
    cell: `${ICONS[verdict]} ${formatSizes(totals)}${changes.join('')}`,
  };
};

const formatDetailedTiming = (timing: Comparison) =>
  `${ICONS[timing.verdict]} ${beforeAndAfter(timing, 'ms')}, ${percent(timing.change)} (${percent(timing.low)} to ${percent(timing.high)})`;

export default (results: PageResult[]) => {
  const timings = results.map(({ url, rounds }) => ({
    url,
    latency: compareTimings(rounds, 'latency'),
    cpu: compareTimings(rounds, 'cpu'),
  }));
  const timingSummaries = new Map(
    timings.map(({ url, latency, cpu }) => [
      url,
      summariseTimings(latency, cpu),
    ]),
  );
  const sizeSummaries = new Map(
    results.map(result => [result.url, summariseSizes(result)]),
  );
  const requests = results[0].rounds.length * REQUESTS_PER_ROUND;

  return `# Benchmark results

- **Server rendering:** ${createOverview(timingSummaries, 'slower')}
- **Page weight:** ${createOverview(sizeSummaries, 'heavier')}

## Server rendering

Typical response time, before → after the PR.

${createPlatformTable(timingSummaries)}

<details>
<summary>Detailed timings</summary>

Medians from ${requests} requests per page to each version. The range in brackets is where the real change is likely to be (95% confidence interval).

The percentage is the median change across pairs of back-to-back measurements, so it can differ slightly from the change between the two medians.

${createTable(
  ['URL', 'Response time', 'CPU time'],
  timings.map(({ url, latency, cpu }) => [
    `\`${url}\``,
    formatDetailedTiming(latency),
    formatDetailedTiming(cpu),
  ]),
)}

</details>

## Page weight

Total gzipped HTML, JS and CSS, before → after the PR. JS and CSS files that are only loaded later by JS aren't included.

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

## Key

- ${ICONS.regression} Regression: more than ${minTimingChange} slower and unlikely to be noise, or at least ${minSizeChange} larger
- ${ICONS.improvement} Improvement: the same limits in the other direction
- ${ICONS['no-regression']} Within normal range: no regression above ${minTimingChange}, or a size change under ${minSizeChange}
- ${ICONS.inconclusive} Too noisy to tell: a regression above ${minTimingChange} can't be ruled out, so try running it again
- – Not benchmarked

These are local measurements using fixture data, so use them to compare the two versions, not to predict production timings.
`;
};
