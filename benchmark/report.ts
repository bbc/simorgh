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

const formatTiming = ({ base, head, change, low, high, verdict }: Comparison) =>
  `${ICONS[verdict]} ${base.toFixed(1)} → ${head.toFixed(1)} ms, **${percent(change)}** (${percent(low)} to ${percent(high)})`;

const formatSize = ({ base, head }: PerVersion<number>) => {
  const icon = ICONS[getSizeVerdict({ base, head })];
  const sizes = `${icon} ${(base / 1024).toFixed(1)} → ${(head / 1024).toFixed(1)} KB`;
  const change = signed((head - base) / 1024, 1);
  const isNegligible = Number(change) === 0;

  return isNegligible ? sizes : `${sizes}, **${change} KB**`;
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

Median per request, from ${requests} requests per page to each version. The range in brackets is the 95% confidence interval.

${table(
  ['Page', 'CPU time', 'Response time'],
  timings.map(({ page, cpu, latency }) => [
    `\`${page}\``,
    formatTiming(cpu),
    formatTiming(latency),
  ]),
)}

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
- ${ICONS['no-regression']} No regression detected above ${minTimingChange} or ${minSizeChange}
- ${ICONS.inconclusive} Inconclusive: too noisy to rule out a regression above ${minTimingChange}

These are local measurements using fixture data, so use them to compare the two versions, not to predict production timings.
`;
};
