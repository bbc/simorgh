import {
  MIN_SIZE_CHANGE_BYTES,
  MIN_TIMING_CHANGE,
  REQUESTS_PER_ROUND,
} from './config.ts';
import { compareTimings, getSizeVerdict } from './stats.ts';
import type { Comparison, Verdict } from './stats.ts';
import type { PageResult, PageSizes, PerVersion } from './types.ts';

const ICONS: Record<Verdict, string> = {
  regression: '🔴',
  improvement: '🟢',
  'no-regression': '⚪',
  inconclusive: '🟡',
};

const minTimingChange = `${MIN_TIMING_CHANGE * 100}%`;
const minSizeChange = `${MIN_SIZE_CHANGE_BYTES / 1024} KB`;

const signed = (value: number, digits: number) =>
  `${value > 0 ? '+' : ''}${value.toFixed(digits)}`;

const percent = (value: number) => `${signed(value * 100, 1)}%`;

const beforeAndAfter = (
  { base, head }: PerVersion<number>,
  unit: 'ms' | 'KB',
) => `${base.toFixed(1)} → ${head.toFixed(1)} ${unit}`;

const describeTiming = (
  { change, verdict }: Comparison,
  { increase, decrease }: { increase: string; decrease: string },
) => {
  const size = `${Math.abs(change * 100).toFixed(0)}%`;
  const descriptions: Record<Verdict, string> = {
    regression: `${size} ${increase}`,
    improvement: `${size} ${decrease}`,
    'no-regression': 'Within normal range',
    inconclusive: 'Too noisy to tell',
  };

  return `${ICONS[verdict]} ${descriptions[verdict]}`;
};

const describePage = (latency: Comparison, cpu: Comparison) => {
  const result = describeTiming(latency, {
    increase: 'slower',
    decrease: 'faster',
  });
  const hasOnlyCpuRegressed =
    cpu.verdict === 'regression' && latency.verdict !== 'regression';

  return hasOnlyCpuRegressed
    ? `${result}<br>${describeTiming(cpu, { increase: 'more CPU time', decrease: 'less CPU time' })}`
    : result;
};

const formatDetailedTiming = (timing: Comparison) =>
  `${ICONS[timing.verdict]} ${beforeAndAfter(timing, 'ms')}, ${percent(timing.change)} (${percent(timing.low)} to ${percent(timing.high)})`;

const formatSize = ({ base, head }: PerVersion<number>) => {
  const verdict = getSizeVerdict({ base, head });
  const change = `${(Math.abs(head - base) / 1024).toFixed(1)} KB`;
  const descriptions: Partial<Record<Verdict, string>> = {
    regression: `<br>**${change} larger**`,
    improvement: `<br>**${change} smaller**`,
  };
  const sizes = beforeAndAfter({ base: base / 1024, head: head / 1024 }, 'KB');

  return `${ICONS[verdict]} ${sizes}${descriptions[verdict] ?? ''}`;
};

const table = (headings: string[], rows: string[][]) =>
  [headings, headings.map(() => '---'), ...rows]
    .map(cells => `| ${cells.join(' | ')} |`)
    .join('\n');

const describeChanges = (verdicts: Verdict[]) => {
  const count = (verdict: Verdict) =>
    verdicts.filter(value => value === verdict).length;

  if (count('regression')) {
    return `${ICONS.regression} **${count('regression')} of ${verdicts.length} measurements regressed**`;
  }
  if (count('inconclusive')) {
    return `${ICONS.inconclusive} **No regressions detected, but some results are too noisy to be sure (${count('inconclusive')} of ${verdicts.length})**`;
  }
  return `${ICONS['no-regression']} **No regressions detected**`;
};

export default (results: PageResult[]) => {
  const timings = results.map(({ page, rounds }) => ({
    page,
    cpu: compareTimings(rounds, 'cpu'),
    latency: compareTimings(rounds, 'latency'),
  }));

  const sizes = results.map(({ page, sizes: { base, head } }) => {
    const compare = (metric: keyof PageSizes) => ({
      base: base[metric],
      head: head[metric],
    });

    return {
      page,
      js: compare('js'),
      css: compare('css'),
      html: compare('html'),
    };
  });

  const timingVerdicts = timings.flatMap(({ cpu, latency }) => [
    cpu.verdict,
    latency.verdict,
  ]);
  const sizeVerdicts = sizes.flatMap(({ js, css, html }) =>
    [js, css, html].map(getSizeVerdict),
  );
  const requests = results[0].rounds.length * REQUESTS_PER_ROUND;

  return `# Benchmark results

- Server rendering: ${describeChanges(timingVerdicts)}
- Page weight: ${describeChanges(sizeVerdicts)}

## Server rendering

Typical response time for each page, before and after the PR.

${table(
  ['Page', 'Before → after', 'Result'],
  timings.map(({ page, cpu, latency }) => [
    `\`${page}\``,
    beforeAndAfter(latency, 'ms'),
    describePage(latency, cpu),
  ]),
)}

<details>
<summary>Detailed timings</summary>

Medians from ${requests} requests per page to each version. The range in brackets is where the real change is likely to be (95% confidence interval).

The percentage is the median change across pairs of back-to-back measurements, so it can differ slightly from the change between the two medians.

${table(
  ['Page', 'Response time', 'CPU time'],
  timings.map(({ page, cpu, latency }) => [
    `\`${page}\``,
    formatDetailedTiming(latency),
    formatDetailedTiming(cpu),
  ]),
)}

</details>

## Page weight

Gzipped size of the HTML and of the JS and CSS files it references, before and after the PR. Files that are only loaded later by JS aren't included.

${table(
  ['Page', 'JS', 'CSS', 'HTML'],
  sizes.map(({ page, js, css, html }) => [
    `\`${page}\``,
    formatSize(js),
    formatSize(css),
    formatSize(html),
  ]),
)}

## Key

- ${ICONS.regression} Regression: more than ${minTimingChange} slower and unlikely to be noise, or at least ${minSizeChange} larger
- ${ICONS.improvement} Improvement: the same limits in the other direction
- ${ICONS['no-regression']} Within normal range: no regression above ${minTimingChange}, or a size change under ${minSizeChange}
- ${ICONS.inconclusive} Too noisy to tell: a regression above ${minTimingChange} can't be ruled out, so try running it again

These are local measurements using fixture data, so use them to compare the two versions, not to predict production timings.
`;
};
