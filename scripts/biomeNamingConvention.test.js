import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const biome = require.resolve('@biomejs/biome/bin/biome');
const config = resolve(__dirname, '../biome.json');

const lintNames = source => {
  const directory = mkdtempSync(join(tmpdir(), 'simorgh-biome-naming-'));
  const file = join(directory, 'fixture.ts');

  try {
    writeFileSync(file, source);
    const result = spawnSync(
      process.execPath,
      [
        biome,
        'lint',
        `--config-path=${config}`,
        '--only=style/useNamingConvention',
        '--reporter=json',
        file,
      ],
      { encoding: 'utf8' },
    );

    expect(result.error).toBeUndefined();
    return {
      status: result.status,
      diagnostics: JSON.parse(result.stdout).diagnostics,
    };
  } finally {
    unlinkSync(file);
    rmdirSync(directory);
  }
};

describe('Biome naming convention', () => {
  it('rejects snake_case declarations', () => {
    const result = lintNames(
      `const bad_name = 1;
function bad_function() {}
const { field: bad_alias } = source;
import { field as bad_import } from 'module';`,
    );

    expect(result.status).toBe(1);
    expect(
      result.diagnostics.map(({ category, location }) => ({
        category,
        line: location.start.line,
      })),
    ).toEqual([
      { category: 'lint/style/useNamingConvention', line: 1 },
      { category: 'lint/style/useNamingConvention', line: 2 },
      { category: 'lint/style/useNamingConvention', line: 3 },
      { category: 'lint/style/useNamingConvention', line: 4 },
    ]);
  });

  it('allows constants, property names and Biome-ignored bindings', () => {
    const result = lintNames(`
      import { external_name } from 'module';
      const { external_field } = source;
      const object = { api_field: 1 };
      class Example { api_field = 1; }
      interface ExampleType { api_field: string; }
      const café = 1;
      function example($element: string) {
        const LOCAL_CONSTANT = 1;
        const _leadingAndTrailing_ = $element;
      }
    `);

    expect(result.status).toBe(0);
    expect(result.diagnostics).toEqual([]);
  });
});
