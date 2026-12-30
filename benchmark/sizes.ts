import { readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import type { BuildSizes, PageSizes } from './types.ts';

const getStaticAssets = (html: string) => {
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

const getTotalSize = (
  directory: string,
  shouldInclude: (path: string) => boolean,
) =>
  readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(({ parentPath, name }) => join(parentPath, name))
    .filter(shouldInclude)
    .reduce((total, path) => total + gzippedSize(readFileSync(path)), 0);

// Local builds include client JS that isn't deployed to the Lambda
const isClientJs = (path: string) =>
  path.includes(join('public/_next/static', sep)) && path.endsWith('.js');

export const getBuildSizes = (appDir: string): BuildSizes => {
  const standaloneDir = join(appDir, 'build/standalone');
  // The folders that are zipped for release
  const packageDirs = ['node_modules', 'ws-nextjs-app'];

  return {
    js: getTotalSize(join(appDir, 'build/static'), path =>
      path.endsWith('.js'),
    ),
    lambdaPackage: packageDirs.reduce(
      (total, directory) =>
        total +
        getTotalSize(join(standaloneDir, directory), path => !isClientJs(path)),
      0,
    ),
  };
};
