import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import nodeLogger from '#lib/logger.node';
import logCodes from '#app/lib/logger.const';

/**
 * Public API for this module: getAmpLiteCss (default export)
 *
 * Returns CSS to inline for AMP/Lite SSR.
 * Helper functions below are implementation details exported only for testing.
 */

// CSS file paths differ depending on the environment:
//
// Production (yarn start):
//   - Server chdir's into build/standalone/ws-nextjs-app/
//   - Static CSS files are under public/_next/ (copied by all build scripts via copyStaticFiles)
//
// Development (yarn dev) and build-time:
//   - CSS chunks are written to build/ directory relative to project root
//
// We check both locations in order, so the same code handles all environments.
const getCssFilePaths = (
  file: string,
  workingDirectory = process.cwd(),
): string[] => [
  join(workingDirectory, 'public/_next', file),
  join(workingDirectory, 'build', file),
];

const resolvedCssFilePathCache = new Map<string, string>();

const resolveCssFilePath = (file: string): string | null => {
  const workingDirectory = process.cwd();
  const cacheKey = join(workingDirectory, file);
  const cachedPath = resolvedCssFilePathCache.get(cacheKey);
  if (cachedPath) return cachedPath;

  const resolvedPath =
    getCssFilePaths(file, workingDirectory).find(existsSync) ?? null;
  if (resolvedPath) resolvedCssFilePathCache.set(cacheKey, resolvedPath);

  return resolvedPath;
};

const logger = nodeLogger(__filename);

type BuildManifest = { pages: Record<string, string[]> };
type LoadableManifest = Record<
  string,
  { id: string | number; files: string[] }
>;
type LoadableManifestIndex = Map<
  string,
  Array<{ position: number; chunk: LoadableManifest[string] }>
>;

// Manifest cache keyed by absolute file path. Manifests are static in production
// (never change at runtime), so parsing once and caching avoids repeated readFileSync
// + JSON.parse on every AMP/Lite request.
const manifestCache = new Map<string, BuildManifest | LoadableManifest>();
const loadableManifestIndexCache = new Map<string, LoadableManifestIndex>();

// CSS file content cache keyed by resolved absolute file path. CSS chunk files are
// also static after build, so caching their contents avoids repeated synchronous
// disk reads for the same chunk on every AMP/Lite request.
const cssFileCache = new Map<string, string>();

const safeReadFile = (filePath: string, logCode: string): string | null => {
  try {
    return readFileSync(filePath, 'utf-8');
  } catch (e) {
    logger.error(logCode, {
      file: filePath,
      message: e instanceof Error ? e.message : String(e),
      stack: e instanceof Error ? e.stack : undefined,
    });
    return null;
  }
};

const readCssFiles = (files: string[], logCode: string): string =>
  files.reduce((css, file) => {
    const filePath = resolveCssFilePath(file);

    if (filePath === null) {
      logger.warn(logCode, {
        file,
        rootsChecked: getCssFilePaths(file),
      });
      return css;
    }

    if (cssFileCache.has(filePath)) {
      return css + (cssFileCache.get(filePath) ?? '');
    }

    const content = safeReadFile(filePath, logCode);
    if (content !== null) {
      cssFileCache.set(filePath, content);
      return css + content;
    }
    return css;
  }, '');

const readManifest = <T extends BuildManifest | LoadableManifest>(
  manifestPath: string,
  errorCode: string,
): T | null => {
  if (!existsSync(manifestPath)) return null;

  const content = safeReadFile(manifestPath, errorCode);
  if (content === null) return null;

  try {
    return JSON.parse(content);
  } catch (e) {
    logger.error(errorCode, {
      event: errorCode,
      message: e instanceof Error ? e.message : String(e),
      stack: e instanceof Error ? e.stack : undefined,
    });
    return null;
  }
};

const loadManifest = <T extends BuildManifest | LoadableManifest>(
  manifestPath: string,
  errorCode: string,
): T | null => {
  if (manifestCache.has(manifestPath))
    return manifestCache.get(manifestPath) as T;

  const manifest = readManifest<T>(manifestPath, errorCode);
  if (manifest) manifestCache.set(manifestPath, manifest);
  return manifest;
};

const getLoadableManifestIndex = (
  manifestPath: string,
  manifest: LoadableManifest,
): LoadableManifestIndex => {
  const cachedIndex = loadableManifestIndexCache.get(manifestPath);
  if (cachedIndex) return cachedIndex;

  const index: LoadableManifestIndex = new Map();
  Object.entries(manifest).forEach(([chunkKey, chunk], position) => {
    new Set([chunkKey, String(chunk.id)]).forEach(identifier => {
      const entries = index.get(identifier) ?? [];
      entries.push({ position, chunk });
      index.set(identifier, entries);
    });
  });

  loadableManifestIndexCache.set(manifestPath, index);
  return index;
};

/**
 * Returns CSS for static page dependencies from Next.js's built-in build-manifest.json.
 *
 * build-manifest.json maps every page route to the exact JS and CSS files it requires,
 * including shared app-level chunks (/_app). This is the same data Next.js uses to
 * inject <link> tags for canonical pages, repurposed here for AMP/Lite inlining.
 *
 * NOTE: Next.js only lists CSS in build-manifest.json when it is statically associated
 * with a page entry point, e.g. the shared styles reached from _app. CSS that is only
 * reached through next/dynamic appears in react-loadable-manifest.json instead.
 */
const getBuildManifestCss = (page: string): string => {
  const manifest = loadManifest<BuildManifest>(
    join(process.cwd(), 'build/build-manifest.json'),
    logCodes.BUILD_MANIFEST_CSS_READ_ERROR,
  );
  if (!manifest) return '';

  const cssFiles = [
    ...new Set(
      [
        ...(manifest.pages?.['/_app'] ?? []),
        ...(manifest.pages?.[page] ?? []),
      ].filter(f => f.endsWith('.css')),
    ),
  ];

  return readCssFiles(cssFiles, logCodes.BUILD_MANIFEST_CSS_READ_ERROR);
};

/**
 * Returns CSS from dynamic imports resolved via the react-loadable manifest.
 *
 * next/dynamic components can vary per-request based on page data (e.g. a media
 * player only rendered when an article contains video), so they cannot be statically
 * known from the page route alone and are not captured in build-manifest.json.
 */
const getDynamicImportCss = (
  dynamicIds: Array<string | number>,
  page = '',
): string => {
  if (!dynamicIds.length) return '';

  // webpack writes one root manifest; Turbopack writes one per page entry.
  const rootManifestPath = join(
    process.cwd(),
    'build/react-loadable-manifest.json',
  );
  const manifestPaths = existsSync(rootManifestPath)
    ? [rootManifestPath]
    : ['/_app', page]
        .map(entry =>
          join(
            process.cwd(),
            'build/server/pages',
            entry,
            'react-loadable-manifest.json',
          ),
        )
        .filter(existsSync);

  if (!manifestPaths.length) {
    logger.warn(logCodes.DYNAMIC_IMPORT_CSS_READ_ERROR, {
      message: `React loadable manifest not found for ${page}; returning no dynamic CSS for AMP/Lite render`,
    });
    return '';
  }

  const chunks = manifestPaths.flatMap(manifestPath => {
    const manifest = loadManifest<LoadableManifest>(
      manifestPath,
      logCodes.DYNAMIC_IMPORT_CSS_READ_ERROR,
    );
    if (!manifest) return [];

    const manifestIndex = getLoadableManifestIndex(manifestPath, manifest);
    const matchedChunks = new Map<number, LoadableManifest[string]>();
    dynamicIds.forEach(dynamicId => {
      manifestIndex.get(String(dynamicId))?.forEach(({ position, chunk }) => {
        matchedChunks.set(position, chunk);
      });
    });

    return [...matchedChunks.entries()]
      .sort(
        ([firstPosition], [secondPosition]) => firstPosition - secondPosition,
      )
      .map(([, chunk]) => chunk);
  });

  const cssFiles = [
    ...new Set(
      chunks.flatMap(chunk =>
        chunk.files.filter(file => file.endsWith('.css')),
      ),
    ),
  ];

  return readCssFiles(cssFiles, logCodes.DYNAMIC_IMPORT_CSS_READ_ERROR);
};

// Turbopack has no loader hook to write dev-css-modules.css, but keeps per-page
// manifests up to date in build/dev. They change on every edit, so are not cached.
const getTurbopackDevCss = (
  page: string,
  dynamicIds: Array<string | number>,
): string => {
  const distDir = join(process.cwd(), 'build/dev');
  const ids = new Set(dynamicIds.map(String));

  const files = ['/_app', page].flatMap(entry => {
    const entryDir = join(distDir, 'server/pages', entry);
    const build = readManifest<BuildManifest>(
      join(entryDir, 'build-manifest.json'),
      logCodes.BUILD_MANIFEST_CSS_READ_ERROR,
    );
    const loadable = readManifest<LoadableManifest>(
      join(entryDir, 'react-loadable-manifest.json'),
      logCodes.DYNAMIC_IMPORT_CSS_READ_ERROR,
    );
    return [
      ...Object.values(build?.pages ?? {}).flat(),
      ...Object.entries(loadable ?? {})
        .filter(([key, chunk]) => ids.has(key) || ids.has(String(chunk.id)))
        .flatMap(([, chunk]) => chunk.files),
    ];
  });

  return [...new Set(files)]
    .filter(file => file.endsWith('.css'))
    .map(
      file =>
        safeReadFile(
          join(distDir, file),
          logCodes.DYNAMIC_IMPORT_CSS_READ_ERROR,
        ) ?? '',
    )
    .join('\n');
};

/**
 * Returns CSS to inline for AMP/Lite SSR.
 *
 * Development:
 * - Inline all extracted CSS from dev-css-modules.css to avoid missing styles during HMR.
 *
 * Production:
 * - Inline static page CSS from build-manifest.json (/_app + current page route).
 * - Plus runtime dynamic import CSS from react-loadable-manifest.json.
 */
const getAmpLiteCss = ({
  page,
  dynamicIds,
}: {
  page: string;
  dynamicIds: Array<string | number>;
}): string => {
  const isProd = process.env.NODE_ENV === 'production';
  const devCssPath = join(process.cwd(), 'build/dev-css-modules.css');

  if (!isProd) {
    if (!existsSync(devCssPath)) {
      const turbopackCss = getTurbopackDevCss(page, dynamicIds);
      if (turbopackCss) return turbopackCss;

      logger.warn(logCodes.BUILD_MANIFEST_CSS_READ_ERROR, {
        message:
          'Dev CSS file not found. AMP/Lite pages may be missing styles. Try deleting the build directory and restarting your dev server.',
        path: devCssPath,
      });
      return '';
    }
    return (
      safeReadFile(devCssPath, logCodes.BUILD_MANIFEST_CSS_READ_ERROR) ?? ''
    );
  }

  return getBuildManifestCss(page) + getDynamicImportCss(dynamicIds, page);
};

export default getAmpLiteCss;

// Internal helpers exported only for testing purposes.
// The public API is the default export (getAmpLiteCss).
export const resetManifestCaches = (): void => {
  manifestCache.clear();
  loadableManifestIndexCache.clear();
  resolvedCssFilePathCache.clear();
  cssFileCache.clear();
};

export {
  resolveCssFilePath,
  readCssFiles,
  getBuildManifestCss,
  getDynamicImportCss,
};
