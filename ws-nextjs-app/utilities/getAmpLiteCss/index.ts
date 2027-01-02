import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import nodeLogger from '#lib/logger.node';
import logCodes from '#app/lib/logger.const';
import compileStylesheet, {
  Stylesheet,
} from '#utilities/treeshakeCssModuleRules/compileStylesheet';

/**
 * Public API for this module: getAmpLiteCss (default export)
 *
 * Returns the stylesheets to inline for AMP/Lite SSR, ready to tree-shake.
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
type LoadableManifest = Record<string, { id: number; files: string[] }>;
type LoadableManifestIndex = Map<
  string,
  Array<{ position: number; chunk: LoadableManifest[string] }>
>;

// Manifest cache keyed by absolute file path. Manifests are static in production
// (never change at runtime), so parsing once and caching avoids repeated readFileSync
// + JSON.parse on every AMP/Lite request.
const manifestCache = new Map<string, BuildManifest | LoadableManifest>();
const loadableManifestIndexCache = new Map<string, LoadableManifestIndex>();

// Stylesheets keyed by resolved absolute file path. CSS chunk files are static
// after build, so each is read and compiled for tree-shaking once per process.
const stylesheetCache = new Map<string, Stylesheet>();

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

const readCssFiles = (files: string[], logCode: string): Stylesheet[] =>
  files.flatMap(file => {
    const filePath = resolveCssFilePath(file);

    if (filePath === null) {
      logger.warn(logCode, {
        file,
        rootsChecked: getCssFilePaths(file),
      });
      return [];
    }

    const cached = stylesheetCache.get(filePath);
    if (cached) return [cached];

    const content = safeReadFile(filePath, logCode);
    if (content === null) return [];

    const stylesheet = compileStylesheet(content);
    stylesheetCache.set(filePath, stylesheet);
    return [stylesheet];
  });

const loadManifest = <T extends BuildManifest | LoadableManifest>(
  manifestPath: string,
  errorCode: string,
): T | null => {
  if (manifestCache.has(manifestPath))
    return manifestCache.get(manifestPath) as T;

  if (!existsSync(manifestPath)) return null;

  const content = safeReadFile(manifestPath, errorCode);
  if (content === null) return null;

  try {
    const parsed: T = JSON.parse(content);
    manifestCache.set(manifestPath, parsed);
    return parsed;
  } catch (e) {
    logger.error(errorCode, {
      event: errorCode,
      message: e instanceof Error ? e.message : String(e),
      stack: e instanceof Error ? e.stack : undefined,
    });
    return null;
  }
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
 * with a page entry point (e.g. a global CSS import in _app.tsx). In this project all
 * CSS is currently emitted via next/dynamic / react-loadable, so it appears in
 * react-loadable-manifest.json instead and this function returns nothing for every request.
 * It is retained as a safety net for any future statically-imported CSS.
 */
const getBuildManifestCss = (page: string): Stylesheet[] => {
  const manifest = loadManifest<BuildManifest>(
    join(process.cwd(), 'build/build-manifest.json'),
    logCodes.BUILD_MANIFEST_CSS_READ_ERROR,
  );
  if (!manifest) return [];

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
): Stylesheet[] => {
  if (!dynamicIds.length) return [];

  const manifestPath = join(
    process.cwd(),
    'build/react-loadable-manifest.json',
  );

  if (!manifestCache.has(manifestPath) && !existsSync(manifestPath)) {
    logger.warn(logCodes.DYNAMIC_IMPORT_CSS_READ_ERROR, {
      message: `React loadable manifest not found at ${manifestPath}; returning no dynamic CSS for AMP/Lite render`,
    });
    return [];
  }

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

  const cssFiles = [
    ...new Set(
      [...matchedChunks.entries()]
        .sort(
          ([firstPosition], [secondPosition]) => firstPosition - secondPosition,
        )
        .flatMap(([, chunk]) =>
          chunk.files.filter(file => file.endsWith('.css')),
        ),
    ),
  ];

  return readCssFiles(cssFiles, logCodes.DYNAMIC_IMPORT_CSS_READ_ERROR);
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
}): Stylesheet[] => {
  const isProd = process.env.NODE_ENV === 'production';
  const devCssPath = join(process.cwd(), 'build/dev-css-modules.css');

  if (!isProd) {
    if (!existsSync(devCssPath)) {
      logger.warn(logCodes.BUILD_MANIFEST_CSS_READ_ERROR, {
        message:
          'Dev CSS file not found. AMP/Lite pages may be missing styles. Try deleting the build directory and restarting your dev server.',
        path: devCssPath,
      });
      return [];
    }
    // The dev CSS file changes during HMR, so it is compiled for each render.
    const devCss = safeReadFile(
      devCssPath,
      logCodes.BUILD_MANIFEST_CSS_READ_ERROR,
    );
    return devCss ? [compileStylesheet(devCss)] : [];
  }

  return [...getBuildManifestCss(page), ...getDynamicImportCss(dynamicIds)];
};

export default getAmpLiteCss;

// Internal helpers exported only for testing purposes.
// The public API is the default export (getAmpLiteCss).
export const resetManifestCaches = (): void => {
  manifestCache.clear();
  loadableManifestIndexCache.clear();
  resolvedCssFilePathCache.clear();
  stylesheetCache.clear();
};

export {
  resolveCssFilePath,
  readCssFiles,
  getBuildManifestCss,
  getDynamicImportCss,
};
