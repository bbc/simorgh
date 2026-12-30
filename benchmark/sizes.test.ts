import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { getPageSizes, getStaticAssets } from './sizes.ts';

const html = `
  <link rel="preload" href="http://localhost:7081/_next/static/css/a.css" as="style"/>
  <link rel="stylesheet" href="http://localhost:7081/_next/static/css/a.css"/>
  <script src="http://localhost:7081/_next/static/chunks/pages/%5Bservice%5D.js"></script>
  <script src="https://static.chartbeat.com/js/chartbeat.js"></script>
`;

describe('getStaticAssets', () => {
  it('should return each of our own JS and CSS files once', () => {
    expect(getStaticAssets(html)).toEqual([
      'css/a.css',
      'chunks/pages/[service].js',
    ]);
  });
});

describe('getPageSizes', () => {
  let staticDir: string;

  beforeEach(() => {
    staticDir = mkdtempSync(join(tmpdir(), 'benchmark-sizes-'));
    mkdirSync(join(staticDir, 'css'));
    mkdirSync(join(staticDir, 'chunks/pages'), { recursive: true });
    writeFileSync(join(staticDir, 'css/a.css'), 'body{}');
    writeFileSync(join(staticDir, 'chunks/pages/[service].js'), 'alert(1)');
  });

  afterEach(() => {
    rmSync(staticDir, { recursive: true });
  });

  it('should return gzipped sizes', () => {
    expect(getPageSizes(html, staticDir)).toEqual({
      js: gzipSync('alert(1)').length,
      css: gzipSync('body{}').length,
      html: gzipSync(html).length,
    });
  });

  it('should throw if a referenced file is missing', () => {
    rmSync(join(staticDir, 'css/a.css'));

    expect(() => getPageSizes(html, staticDir)).toThrow('ENOENT');
  });
});
