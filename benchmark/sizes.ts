import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import type { PageSizes } from './types.ts';

export const getStaticAssets = (html: string) => {
  const paths = [
    ...html.matchAll(
      /(?:src|href)="[^"]*\/_next\/static\/([^"?]+\.(?:js|css))[^"]*"/g,
    ),
  ].map(([, path]) => decodeURIComponent(path));

  return [...new Set(paths)];
};

const gzippedSize = (content: string | Buffer) => gzipSync(content).length;

export const getPageSizes = (html: string, staticDir: string): PageSizes => {
  const assets = getStaticAssets(html);
  const totalSize = (extension: string) =>
    assets
      .filter(path => path.endsWith(extension))
      .reduce(
        (total, path) =>
          total + gzippedSize(readFileSync(join(staticDir, path))),
        0,
      );

  return {
    js: totalSize('.js'),
    css: totalSize('.css'),
    html: gzippedSize(html),
  };
};
