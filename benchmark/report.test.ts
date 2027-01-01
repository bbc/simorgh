import { createBrowserReport, createServerReport } from './report.ts';
import { compareAverages, compareTimings } from './stats.ts';
import type { PageResult, PageSizes } from './types.ts';

const SIZES: PageSizes = { js: 100_000, css: 30_000, html: 20_000 };
const BUILD_SIZES = { js: 1_000_000, lambdaPackage: 10_000_000 };

const createPage = ({
  url = '/hindi',
  ratio = 1,
  sessions = [0, 1, 2, 3],
  sizeChange = {},
}: {
  url?: string;
  ratio?: number;
  sessions?: number[];
  sizeChange?: Partial<PageSizes>;
} = {}): PageResult => {
  const timing = { base: 20, head: 20 * ratio };

  return {
    url,
    rounds: sessions.flatMap(session =>
      Array.from({ length: 6 }, () => ({
        session,
        cpu: timing,
        latency: timing,
      })),
    ),
    sizes: {
      base: SIZES,
      head: {
        js: SIZES.js + (sizeChange.js ?? 0),
        css: SIZES.css + (sizeChange.css ?? 0),
        html: SIZES.html + (sizeChange.html ?? 0),
      },
    },
  };
};

// Every session has the same ratios, in pairs of back-to-back measurements
const compareRatios = (ratios: number[]) =>
  compareTimings(
    [0, 1, 2, 3].flatMap(session =>
      ratios.map(ratio => ({ session, base: 100, head: 100 * ratio })),
    ),
  );

const getSectionResult = (report: string, title: string) =>
  report.match(
    new RegExp(`### ${title}\\n\\n<details.*>\\n<summary>(.*)</summary>`),
  )?.[1];

describe('Response times', () => {
  it.each([
    { ratio: 1, verdict: 'no-regression' },
    { ratio: 1.02, verdict: 'no-regression' },
    { ratio: 1.04, verdict: 'slightly-slower' },
    { ratio: 1.06, verdict: 'regression' },
    { ratio: 0.94, verdict: 'improvement' },
  ])(
    'should be $verdict when every request takes $ratio times as long',
    ({ ratio, verdict }) => {
      expect(compareRatios([ratio]).verdict).toBe(verdict);
    },
  );

  it('should be inconclusive when they vary too much to rule out a regression', () => {
    expect(compareRatios([0.8, 0.9, 1.03, 1.05, 1.2, 1.3]).verdict).toBe(
      'inconclusive',
    );
  });
});

describe('Average across all pages', () => {
  it('should flag a small slowdown that is under the limit for each page', () => {
    const pages = [
      createPage({ url: '/hindi', ratio: 1.024 }),
      createPage({ url: '/pidgin', ratio: 1.022 }),
      createPage({ url: '/arabic', ratio: 1.023 }),
    ];

    expect(compareAverages(pages).verdict).toBe('regression');
    expect(
      getSectionResult(
        createServerReport(pages, { base: BUILD_SIZES, head: BUILD_SIZES }),
        'Server rendering',
      ),
    ).toBe(
      '🔴 2.3% slower on average across all pages, with 0 of 3 over the 5% limit',
    );
  });

  it('should ignore rechecks, as only some pages have them', () => {
    const recheckedPage = createPage();
    recheckedPage.rounds.push(
      ...createPage({ ratio: 2, sessions: [4, 5, 6, 7] }).rounds,
    );

    expect(compareAverages([recheckedPage, createPage()]).change).toBe(0);
  });

  it('should not lean towards slower when one page doubles and another halves', () => {
    const pages = [createPage({ ratio: 2 }), createPage({ ratio: 0.5 })];

    expect(compareAverages(pages).change).toBeCloseTo(0);
  });
});

describe('Page weight', () => {
  it.each([
    { name: 'nothing changes', sizeChange: {}, result: '⚪ No change' },
    {
      name: 'an increase is under the limit',
      sizeChange: { js: 1023 },
      result: '⚪ No change',
    },
    {
      name: 'one part reaches the limit',
      sizeChange: { js: 1024 },
      result: '🔴 1 of 1 pages is loading more JS, CSS or HTML',
    },
    {
      name: 'small increases add up',
      sizeChange: { js: 900, css: 900, html: 900 },
      result: '🔴 1 of 1 pages is loading more JS, CSS or HTML',
    },
    {
      name: 'JS grows but the total shrinks',
      sizeChange: { js: 2048, css: -10_240 },
      result: '🔴 1 of 1 pages is loading more JS, CSS or HTML',
    },
    {
      name: 'the page shrinks',
      sizeChange: { css: -2048 },
      result: '🟢 1 of 1 pages is loading less JS, CSS or HTML',
    },
  ])('should show "$result" when $name', ({ sizeChange, result }) => {
    const report = createServerReport([createPage({ sizeChange })], {
      base: BUILD_SIZES,
      head: BUILD_SIZES,
    });

    expect(getSectionResult(report, 'Page weight')).toBe(result);
  });
});

describe('Browser errors', () => {
  const createReport = (loads: { base: number; head: number }, count = 1) => {
    const errors = Array.from(
      { length: count },
      (_, index) => `Error ${index}`,
    );
    const createLoad = (hasErrors: boolean) => ({
      requests: 50,
      images: 50_000,
      layoutShift: 0,
      blockingTime: 100,
      mainThreadTime: 500,
      errors: hasErrors ? errors : [],
    });

    return createBrowserReport([
      {
        name: 'Home',
        path: '/hindi',
        rounds: Array.from({ length: 6 }, (_, round) => ({
          base: createLoad(round < loads.base),
          head: createLoad(round < loads.head),
        })),
      },
    ]);
  };

  it.each([
    { base: 0, head: 6, result: '🔴 1 of 1 pages is worse' },
    { base: 1, head: 6, result: '🔴 1 of 1 pages is worse' },
    { base: 0, head: 3, result: '🔴 1 of 1 pages is worse' },
    { base: 0, head: 2, result: '⚪ No change' },
    { base: 6, head: 6, result: '⚪ No change' },
    { base: 6, head: 0, result: '⚪ No change' },
  ])(
    'should show "$result" when an error goes from $base to $head of 6 loads',
    ({ base, head, result }) => {
      expect(
        getSectionResult(createReport({ base, head }), 'In the browser'),
      ).toBe(result);
    },
  );

  it('should only list the first 5 errors for each page', () => {
    const report = createReport({ base: 0, head: 6 }, 17);

    expect(report.match(/^- Home: .*$/gm)).toEqual([
      '- Home: `Error 0`',
      '- Home: `Error 1`',
      '- Home: `Error 2`',
      '- Home: `Error 3`',
      '- Home: `Error 4`',
      '- Home: and 12 more',
    ]);
  });
});
