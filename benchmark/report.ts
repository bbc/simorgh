import {
  BROWSER_ROUNDS,
  CPU_SLOWDOWN,
  getUrl,
  MIN_AVERAGE_TIMING_CHANGE,
  MIN_IMAGES_CHANGE_BYTES,
  MIN_LAYOUT_SHIFT_CHANGE,
  MIN_MAIN_THREAD_CHANGE,
  MIN_PACKAGE_CHANGE_BYTES,
  MIN_REQUESTS_CHANGE,
  MIN_SIZE_CHANGE_BYTES,
  MIN_TIMING_CHANGE,
  MIN_TOTAL_JS_CHANGE_BYTES,
  PAGES,
  REQUESTS_PER_ROUND,
  ROUNDS_PER_SESSION,
  SESSIONS,
} from './config.ts';
import {
  compareAverages,
  compareRounds,
  compareTimings,
  getChangeVerdict,
  median,
} from './stats.ts';
import type { Comparison, Verdict } from './stats.ts';
import type {
  BrowserMetrics,
  BrowserResult,
  BuildSizes,
  PageResult,
  PageSizes,
  PerVersion,
  Platform,
  Version,
} from './types.ts';

type Summary = {
  verdict: Verdict;
  cell: string;
};

type Overview = {
  verdict: Verdict;
  description: string;
};

const ICONS: Record<Verdict, string> = {
  regression: '🔴',
  improvement: '🟢',
  'no-regression': '⚪',
  'slightly-slower': '🟠',
  inconclusive: '🟡',
};

const NOT_BENCHMARKED = '⏭️ Not benchmarked';

const PLATFORM_HEADINGS: Record<Platform, string> = {
  canonical: 'Canonical',
  lite: 'Lite',
  amp: 'AMP',
  app: 'App',
};
const BROWSER_HEADINGS = [
  'Main thread time',
  'Requests',
  'Images',
  'Layout shift',
  'Errors',
];

const MAX_ERROR_LENGTH = 200;
const MAX_ERRORS_PER_PAGE = 5;

const PLATFORMS = Object.keys(PLATFORM_HEADINGS) as Platform[];

const formatThreshold = (bytes: number) => `${bytes / 1024} KB`;

const minTimingChange = `${MIN_TIMING_CHANGE * 100}%`;
const minSizeChange = formatThreshold(MIN_SIZE_CHANGE_BYTES);

const percent = (value: number) => {
  // Rounding can give -0, which would be shown as "-0.0%"
  const rounded = Number((value * 100).toFixed(1)) || 0;

  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}%`;
};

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

const createCell = (verdict: Verdict, figures: string, changes: string[]) =>
  verdict === 'no-regression'
    ? `${ICONS[verdict]} No change`
    : [
        `${ICONS[verdict]} ${figures}`,
        ...changes.map(change => `**${change}**`),
      ].join('<br>');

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
        platform =>
          summaries.get(getUrl(path, platform))?.cell ?? NOT_BENCHMARKED,
      ),
    ]),
  );

const VERDICTS_BY_SEVERITY: Verdict[] = [
  'regression',
  'slightly-slower',
  'inconclusive',
  'improvement',
  'no-regression',
];

const getMostSevere = (verdicts: Verdict[]) =>
  VERDICTS_BY_SEVERITY.find(verdict => verdicts.includes(verdict)) ??
  'no-regression';

const createOverview = (
  verdicts: Verdict[],
  { worse, better }: { worse: string; better: string },
): Overview => {
  const verdict = getMostSevere(verdicts);
  const matching = verdicts.filter(value => value === verdict).length;
  const count = `${matching} of ${verdicts.length} pages ${matching === 1 ? 'is' : 'are'}`;
  const descriptions: Record<Verdict, string> = {
    regression: `${count} ${worse}`,
    'slightly-slower': `${count} slightly worse, but under the limit`,
    inconclusive: `${count} inconclusive`,
    improvement: `${count} ${better}`,
    'no-regression': 'No change',
  };

  return { verdict, description: descriptions[verdict] };
};

// Sections where nothing changed are collapsed, so that any changes stand out
const createSection = (
  title: string,
  { verdict, description }: Overview,
  content: string,
) => `### ${title}

<details${verdict === 'no-regression' ? '' : ' open'}>
<summary>${ICONS[verdict]} ${description}</summary>
<br>

${content}

</details>`;

const getVerdicts = (summaries: Map<string, Summary>) =>
  [...summaries.values()].map(({ verdict }) => verdict);

const summariseTiming = (latency: Comparison): Summary => {
  const change = `${Math.abs(latency.change * 100).toFixed(0)}%`;
  const descriptions: Record<Verdict, string> = {
    regression: `${change} slower`,
    improvement: `${change} faster`,
    'slightly-slower': 'Slightly worse',
    inconclusive: 'Inconclusive',
    'no-regression': '',
  };

  return {
    verdict: latency.verdict,
    cell: createCell(latency.verdict, beforeAndAfter(latency, 'ms'), [
      descriptions[latency.verdict],
    ]),
  };
};

const getSizeParts = ({ sizes: { base, head } }: PageResult) => {
  const getTotal = ({ js, css, html }: PageSizes) => js + css + html;

  return [
    { name: 'JS', base: base.js, head: head.js },
    { name: 'CSS', base: base.css, head: head.css },
    { name: 'HTML', base: base.html, head: head.html },
    { name: 'Total', base: getTotal(base), head: getTotal(head) },
  ].map(part => ({ ...part, verdict: getChangeVerdict(part) }));
};

const summariseSizes = (result: PageResult): Summary => {
  const parts = getSizeParts(result);
  const verdicts = parts.map(({ verdict }) => verdict);
  const verdict =
    (['regression', 'improvement'] as const).find(value =>
      verdicts.includes(value),
    ) ?? 'no-regression';

  const total = parts[parts.length - 1];
  const flagged = parts.filter(part => part.verdict !== 'no-regression');
  // The cell already shows the total, so it's only described if it's the reason
  const changes = flagged
    .filter(part => part !== total || flagged.length === 1)
    .map(
      ({ name, base, head }) => `${name} ${describeSizeChange({ base, head })}`,
    );

  return {
    verdict,
    cell: createCell(verdict, formatSizes(total), changes),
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
    const verdict = getChangeVerdict(sizes, minChange);

    return {
      name,
      sizes,
      verdict,
      cell: createCell(verdict, formatSizes(sizes), [
        describeSizeChange(sizes),
      ]),
    };
  });

const formatDetailedTiming = (timing: Comparison) =>
  `${beforeAndAfter(timing, 'ms')}, ${percent(timing.change)} (${percent(timing.low)} to ${percent(timing.high)})`;

const getNewErrors = (rounds: BrowserResult['rounds']) => {
  const countLoads = (version: Version, error: string) =>
    rounds.filter(round => round[version].errors.includes(error)).length;
  const headErrors = new Set(rounds.flatMap(({ head }) => head.errors));

  // A smaller increase could be down to a few one-offs
  return [...headErrors].filter(
    error =>
      countLoads('head', error) - countLoads('base', error) >=
      rounds.length / 2,
  );
};

const formatError = (error: string) =>
  `\`${error.replace(/[`\s]+/g, ' ').slice(0, MAX_ERROR_LENGTH)}\``;

const listErrors = (name: string, errors: string[]) => {
  const hidden = errors.length - MAX_ERRORS_PER_PAGE;

  return [
    ...errors.slice(0, MAX_ERRORS_PER_PAGE).map(formatError),
    ...(hidden > 0 ? [`and ${hidden} more`] : []),
  ].map(error => `- ${name}: ${error}`);
};

const summariseBrowserResult = ({
  name,
  rounds,
}: BrowserResult): {
  verdict: Verdict;
  row: string[];
  detailedRow: string[];
  newErrors: string[];
} => {
  const newErrors = getNewErrors(rounds);
  const errorVerdict: Verdict = newErrors.length
    ? 'regression'
    : 'no-regression';
  const getMedians = (metric: keyof BrowserMetrics) => ({
    base: median(rounds.map(({ base }) => base[metric])),
    head: median(rounds.map(({ head }) => head[metric])),
  });
  const summarise = (
    metric: keyof BrowserMetrics,
    minChange: number,
    format: (values: PerVersion<number>) => string,
    describeChange: (values: PerVersion<number>) => string,
  ) => {
    const medians = getMedians(metric);
    const verdict = getChangeVerdict(medians, minChange);
    const figures = format(medians);

    return {
      verdict,
      cell: createCell(verdict, figures, [describeChange(medians)]),
      detail: `${ICONS[verdict]} ${figures}`,
    };
  };

  const mainThreadTime = compareTimings(
    rounds.map(({ base, head }, session) => ({
      session,
      base: base.mainThreadTime,
      head: head.mainThreadTime,
    })),
    MIN_MAIN_THREAD_CHANGE,
  );
  const cells = [
    {
      ...summariseTiming(mainThreadTime),
      detail: `${ICONS[mainThreadTime.verdict]} ${formatDetailedTiming(mainThreadTime)}`,
    },
    summarise(
      'requests',
      MIN_REQUESTS_CHANGE,
      ({ base, head }) => `${base} → ${head}`,
      ({ base, head }) =>
        `${Math.abs(head - base)} ${head > base ? 'more' : 'fewer'}`,
    ),
    summarise(
      'images',
      MIN_IMAGES_CHANGE_BYTES,
      formatSizes,
      describeSizeChange,
    ),
    summarise(
      'layoutShift',
      MIN_LAYOUT_SHIFT_CHANGE,
      ({ base, head }) => `${base.toFixed(3)} → ${head.toFixed(3)}`,
      ({ base, head }) =>
        `${Math.abs(head - base).toFixed(3)} ${head > base ? 'more' : 'less'}`,
    ),
    {
      verdict: errorVerdict,
      cell: createCell(errorVerdict, `${newErrors.length} flagged`, []),
      detail: `${ICONS[errorVerdict]} ${newErrors.length} flagged`,
    },
  ];
  const verdicts = cells.map(({ verdict }) => verdict);

  return {
    newErrors: listErrors(name, newErrors),
    verdict: getMostSevere(verdicts),
    row: [name, ...cells.map(({ cell }) => cell)],
    detailedRow: [
      name,
      ...cells.map(({ detail }) => detail),
      beforeAndAfter(getMedians('blockingTime'), 'ms'),
    ],
  };
};

const createTimingReport = (results: PageResult[]) => {
  const timings = results.map(({ url, rounds }) => ({
    url,
    latency: compareRounds(rounds, 'latency'),
    cpu: compareRounds(rounds, 'cpu'),
  }));
  const timingSummaries = new Map(
    timings.map(({ url, latency }) => [url, summariseTiming(latency)]),
  );
  const average = compareAverages(results);
  const describedAverage = `${Math.abs(average.change * 100).toFixed(1)}% ${average.change > 0 ? 'slower' : 'faster'} on average`;
  const timingVerdicts = getVerdicts(timingSummaries);
  const slowerPages = timingVerdicts.filter(
    verdict => verdict === 'regression',
  ).length;
  const averageOverviews: Record<Verdict, string> = {
    regression: `${describedAverage} across all pages, with ${slowerPages} of ${timingVerdicts.length} over the ${minTimingChange} limit`,
    'slightly-slower': `${describedAverage} across all pages, but under the limit`,
    inconclusive: 'The average across all pages is inconclusive',
    improvement: `${describedAverage} across all pages`,
    'no-regression': 'No change',
  };
  const isAverageMostSevere =
    average.verdict === 'regression' ||
    (!timingVerdicts.includes(average.verdict) &&
      getMostSevere([average.verdict, ...timingVerdicts]) === average.verdict);
  const timingOverview = isAverageMostSevere
    ? {
        verdict: average.verdict,
        description: averageOverviews[average.verdict],
      }
    : createOverview(timingVerdicts, { worse: 'slower', better: 'faster' });
  const requests = SESSIONS * ROUNDS_PER_SESSION * REQUESTS_PER_ROUND;

  return createSection(
    'Server rendering',
    timingOverview,
    `Typical response time.

${createPlatformTable(timingSummaries)}

**All pages:** ${createCell(average.verdict, describedAverage, average.verdict === 'inconclusive' ? ['Inconclusive'] : [])}

<details>
<summary>Detailed timings</summary>

Average change across all pages: ${percent(average.change)} (${percent(average.low)} to ${percent(average.high)}). This is flagged from ${MIN_AVERAGE_TIMING_CHANGE * 100}%, as it varies much less than any single page. It shows up changes to shared code that slow every page down a little.

Medians from ${requests} requests per page to each version, before → after the PR. Unless the average was already flagged, pages that were still unclear after that were measured again, so they have more. The range in brackets is where the real change is likely to be (95% confidence interval).

The percentage is the median change across pairs of back-to-back measurements, so it can differ slightly from the change between the two medians.

A page is flagged when it's more than ${minTimingChange} slower and that's unlikely to be down to normal variation. From ${(MIN_TIMING_CHANGE / 2) * 100}%, it's shown as slightly worse or inconclusive. Below that it's shown as no change, even if the range is wide, as the typical change is small.

CPU time is only for information, as it varies too much to flag regressions reliably.

${createTable(
  ['URL', 'Response time', 'CPU time'],
  timings.map(({ url, latency, cpu }) => [
    `\`${url}\``,
    `${ICONS[latency.verdict]} ${formatDetailedTiming(latency)}`,
    formatDetailedTiming(cpu),
  ]),
)}

</details>`,
  );
};

const createPageWeightReport = (results: PageResult[]) => {
  const sizeSummaries = new Map(
    results.map(result => [result.url, summariseSizes(result)]),
  );
  const verdicts = getVerdicts(sizeSummaries);

  return createSection(
    'Page weight',
    createOverview(verdicts, {
      worse: 'loading more JS, CSS or HTML',
      better: 'loading less JS, CSS or HTML',
    }),
    `Total gzipped HTML, JS and CSS. JS and CSS files that are only loaded later by JS aren't included, but that JS is counted in the build output below.

${createPlatformTable(sizeSummaries)}

<details>
<summary>Detailed page weights</summary>

Before → after the PR. Changes are flagged from ${minSizeChange} for each of JS, CSS and HTML, and for the total.

${createTable(
  ['URL', 'JS', 'CSS', 'HTML', 'Total'],
  results.map(result => [
    `\`${result.url}\``,
    ...getSizeParts(result).map(
      part => `${ICONS[part.verdict]} ${formatSizes(part)}`,
    ),
  ]),
)}

</details>`,
  );
};

const createBuildReport = (buildSizes: PerVersion<BuildSizes>) => {
  const buildSummaries = summariseBuildSizes(buildSizes);
  const buildVerdict = getMostSevere(
    buildSummaries.map(({ verdict }) => verdict),
  );
  const buildDescription =
    buildVerdict === 'no-regression'
      ? 'No change'
      : buildSummaries
          .filter(({ verdict }) => verdict === buildVerdict)
          .map(({ name, sizes }) => `${name} ${describeSizeChange(sizes)}`)
          .join(', ');

  return createSection(
    'Build output',
    { verdict: buildVerdict, description: buildDescription },
    `Gzipped size of everything we build. **All JS** covers every page and service, including code that's only loaded later. **Lambda package** is close to the size of the release zip. Changes are flagged from ${formatThreshold(MIN_TOTAL_JS_CHANGE_BYTES)} for JS and ${formatThreshold(MIN_PACKAGE_CHANGE_BYTES)} for the package.

${createTable(
  ['Output', 'Size'],
  buildSummaries.map(({ name, cell }) => [`**${name}**`, cell]),
)}

<details>
<summary>Detailed build sizes</summary>

Before → after the PR.

${createTable(
  ['Output', 'Size'],
  buildSummaries.map(({ name, sizes, verdict }) => [
    `**${name}**`,
    `${ICONS[verdict]} ${formatSizes(sizes)}`,
  ]),
)}

</details>`,
  );
};

export const createServerReport = (
  results: PageResult[],
  buildSizes: PerVersion<BuildSizes>,
) =>
  [
    createTimingReport(results),
    createPageWeightReport(results),
    createBuildReport(buildSizes),
  ].join('\n\n');

export const createBrowserReport = (results: BrowserResult[]) => {
  const browserSummaries = results.map(summariseBrowserResult);
  const verdicts = browserSummaries.map(({ verdict }) => verdict);
  const newErrors = browserSummaries.flatMap(summary => summary.newErrors);
  const errorList = newErrors.length
    ? `
**New or more frequent errors**, which could mean the page is broken. That can also make its other figures look better.

${newErrors.join('\n')}
`
    : '';

  return createSection(
    'In the browser',
    createOverview(verdicts, { worse: 'worse', better: 'better' }),
    `Canonical pages loaded in Chrome at a mobile size with the CPU slowed down ${CPU_SLOWDOWN} times.

${createTable(
  ['Page', ...BROWSER_HEADINGS],
  browserSummaries.map(({ row }) => row),
)}
${errorList}
<details>
<summary>Detailed browser figures</summary>

Medians of ${BROWSER_ROUNDS} loads, before → after the PR. The range in brackets is where the real change is likely to be (95% confidence interval).

${createTable(
  ['Page', ...BROWSER_HEADINGS, 'Blocking time'],
  browserSummaries.map(({ detailedRow }) => detailedRow),
)}

A result needs a change of at least ${MIN_MAIN_THREAD_CHANGE * 100}% in main thread time, ${MIN_REQUESTS_CHANGE} request, ${formatThreshold(MIN_IMAGES_CHANGE_BYTES)} of images or ${MIN_LAYOUT_SHIFT_CHANGE} layout shift. Main thread time is shown as no change below ${(MIN_MAIN_THREAD_CHANGE / 2) * 100}%, even if the range is wide. Requests are everything the page asks for as it loads: HTML, JS, CSS, images, data and third-party scripts, including blocked ones. Errors are JS errors, redirects and any of our own files that fail to load, and are only flagged if they're new or happen much more often. Blocking time is only for information, as it varies too much to flag regressions reliably. Third-party scripts are blocked, and the page isn't scrolled, so images further down may not be counted.

</details>`,
  );
};

export const createFailureReport = (
  part: 'server' | 'browser',
  error: unknown,
) => {
  // The rest of the message can be the app's logs, which are in the workflow run
  const message = error instanceof Error ? error.message : String(error);
  const [reason] = message.split('\n');

  return `### ${part === 'server' ? 'Server' : 'Browser'} checks

❌ Failed to run: ${formatError(reason)}. Check the workflow run for details.`;
};

const KEY = `---

${[
  `${ICONS.regression} Worse`,
  `${ICONS['slightly-slower']} Slightly worse`,
  `${ICONS['no-regression']} No change, or too small to flag`,
  `${ICONS.improvement} Better`,
  `${ICONS.inconclusive} Inconclusive, as the timings varied too much. Try re-running`,
  NOT_BENCHMARKED,
].join('<br>')}

Timings are only useful for comparing before and after, not for predicting production.`;

// The workflow runs each part in its own job, then joins them in the same way
export const joinReports = (parts: string[]) => ({
  sections: parts.join('\n\n'),
  key: KEY,
});
