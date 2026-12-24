const buildSummary = require('./buildSummary');

const createMutant = ({ status, line = 1, replacement = 'true' }) => ({
  status,
  mutatorName: 'ConditionalExpression',
  replacement,
  location: { start: { line, column: 0 }, end: { line, column: 1 } },
});

describe('buildSummary', () => {
  it('reports the overall and per-file mutation scores, counting timeouts as detected', () => {
    const report = {
      files: {
        'src/a.ts': {
          mutants: [
            createMutant({ status: 'Killed' }),
            createMutant({ status: 'Timeout' }),
            createMutant({ status: 'Survived' }),
            createMutant({ status: 'NoCoverage' }),
            createMutant({ status: 'CompileError' }),
          ],
        },
        'src/b.ts': { mutants: [createMutant({ status: 'Killed' })] },
      },
    };

    const summary = buildSummary(report);

    expect(summary).toContain('Overall mutation score: **60.0%**');
    expect(summary).toContain('| `src/a.ts` | 50.0% | 1 | 1 | 1 | 1 |');
    expect(summary).toContain('| `src/b.ts` | 100.0% | 1 | 0 | 0 | 0 |');
  });

  it('lists undetected mutants by line with markdown-safe replacements', () => {
    const report = {
      files: {
        'src/a.ts': {
          mutants: [
            createMutant({
              status: 'Survived',
              line: 9,
              replacement: 'a || b',
            }),
            createMutant({
              status: 'NoCoverage',
              line: 3,
              replacement: '`template`',
            }),
            createMutant({ status: 'Killed', line: 1 }),
          ],
        },
      },
    };

    const summary = buildSummary(report);

    expect(summary).toContain('### Undetected mutants');
    expect(summary).toContain(
      "- Line 3: ConditionalExpression → `'template'` (NoCoverage)\n- Line 9: ConditionalExpression → `a &#124;&#124; b` (Survived)",
    );
    expect(summary).not.toContain('Line 1:');
  });

  it('truncates long replacements to their first line', () => {
    const longReplacement = `${'x'.repeat(100)}\nsecond line`;
    const report = {
      files: {
        'src/a.ts': {
          mutants: [
            createMutant({ status: 'Survived', replacement: longReplacement }),
          ],
        },
      },
    };

    expect(buildSummary(report)).toContain(`\`${'x'.repeat(80)}…\``);
  });

  it('omits the undetected section and shows n/a when no mutants are valid', () => {
    const report = {
      files: {
        'src/a.ts': { mutants: [createMutant({ status: 'CompileError' })] },
      },
    };

    const summary = buildSummary(report);

    expect(summary).toContain('Overall mutation score: **n/a**');
    expect(summary).not.toContain('### Undetected mutants');
  });
});
