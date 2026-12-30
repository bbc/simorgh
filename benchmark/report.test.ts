import createReport from './report.ts';
import type { PageResult, Round } from './types.ts';

const createResult = ({
  ratio = 1,
  extraJs = 0,
}: { ratio?: number; extraJs?: number } = {}): PageResult => {
  const rounds = Array.from({ length: 8 }, (_, index): Round => {
    const timing = { base: 20, head: 20 * ratio };
    return { session: index % 4, cpu: timing, latency: timing };
  });
  const base = { js: 102400, css: 10240, html: 20480 };

  return {
    page: '/pidgin',
    rounds,
    sizes: { base, head: { ...base, js: base.js + extraJs } },
  };
};

describe('createReport', () => {
  it('should say when no regressions are detected', () => {
    const report = createReport([createResult()]);

    expect(report).toContain(
      'Server rendering: ⚪ **No regressions detected**',
    );
    expect(report).toContain('Page weight: ⚪ **No regressions detected**');
    expect(report).toContain('| `/pidgin` | 100.0 KB | 10.0 KB | 20.0 KB |');
  });

  it('should highlight timing regressions', () => {
    const report = createReport([createResult({ ratio: 1.2 })]);

    expect(report).toContain('🔴 **2 of 2 measurements regressed**');
    expect(report).toContain(
      '🔴 20.0 → 24.0 ms, **+20.0%** (+20.0% to +20.0%)',
    );
  });

  it('should leave out negligible size changes', () => {
    const report = createReport([createResult({ extraJs: 1 })]);

    expect(report).toContain('| `/pidgin` | 100.0 KB | 10.0 KB | 20.0 KB |');
  });

  it('should highlight size regressions', () => {
    const report = createReport([createResult({ extraJs: 2048 })]);

    expect(report).toContain('🔴 **1 of 3 measurements regressed**');
    expect(report).toContain('🔴 102.0 KB, **+2.0 KB**');
  });
});
