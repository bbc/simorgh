const path = require('path');
const {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} = require('next/constants');
const writeNewTimezoneData = require('../src/app/legacy/psammead/moment-timezone-include/src/writeNewTimezoneData');

const assetPrefix =
  process.env.SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN +
  process.env.SIMORGH_PUBLIC_STATIC_ASSETS_PATH;
const optimoIdPattern = 'c[a-zA-Z0-9]{10,}o';

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'x-frame-options',
            value: 'DENY',
          },
        ],
      },
      // Service worker headers to allow scope to be set correctly */
      {
        source: '/:service/sw.js',
        headers: [
          {
            key: 'Service-Worker-Allowed',
            value: '/:service',
          },
          {
            key: 'Cache-Control',
            value:
              'public, stale-if-error=172800, stale-while-revalidate=172800, max-age=86400',
          },
          { key: 'Content-Type', value: 'application/javascript' },
        ],
      },
      {
        source: '/:service/manifest.json',
        headers: [
          {
            key: 'Cache-Control',
            value:
              'public, stale-if-error=2592000, stale-while-revalidate=604800, max-age=604800',
          },
          { key: 'Content-Type', value: 'application/manifest+json' },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/:service/sw.js',
        destination: '/sw.js',
      },
      {
        source: `/:service/watch/:id(${optimoIdPattern})(\\.app)?`,
        destination: '/:service/articles/:id',
      },
      {
        source: `/:service/watch/:id(${optimoIdPattern})/:variant([^\\.]+)(\\.app)?`,
        destination: '/:service/articles/:id/:variant',
      },
      {
        source: `/:service/watch/:id(${optimoIdPattern}).amp`,
        destination: '/:service/articles/:id.amp',
      },
      {
        source: `/:service/watch/:id(${optimoIdPattern})/:variant([^\\.]+).amp`,
        destination: '/:service/articles/:id/:variant.amp',
      },
      {
        source: `/:service/listen/:id(${optimoIdPattern})(\\.app)?`,
        destination: '/:service/articles/:id',
      },
      {
        source: `/:service/listen/:id(${optimoIdPattern})/:variant([^\\.]+)(\\.app)?`,
        destination: '/:service/articles/:id/:variant',
      },
      {
        source: `/:service/listen/:id(${optimoIdPattern}).amp`,
        destination: '/:service/articles/:id.amp',
      },
      {
        source: `/:service/listen/:id(${optimoIdPattern})/:variant([^\\.]+).amp`,
        destination: '/:service/articles/:id/:variant.amp',
      },
    ];
  },
  allowedDevOrigins: ['localhost.bbc.com'],
  assetPrefix,
  compiler: { emotion: true },
  distDir: 'build',
  env: {
    LOG_TO_CONSOLE: 'true',
    NEXTJS: 'true',
  },
  generateEtags: false,
  // Widths for ImageAdapter (Next.js Image). They match the promo image iChef widths
  // (src/app/legacy/components/Promo/image.jsx) so URLs and cache entries stay the same.
  images: {
    deviceSizes: [85, 120, 170, 232, 325, 450, 660, 800],
    imageSizes: [],
  },
  output: 'standalone',
  /*
    Build-time tooling (webpack, its optional minifiers and sass) gets traced into
    the standalone output because the monorepo hoists these packages to the root
    node_modules. None of them are used at runtime, so exclude them to keep the
    Lambda bundle small.
  */
  outputFileTracingExcludes: {
    '*': [
      '**/node_modules/webpack/**',
      '**/node_modules/minimizer-webpack-plugin/**',
      '**/node_modules/@swc/core/**',
      '**/node_modules/@swc/core-*/**',
      '**/node_modules/esbuild/**',
      '**/node_modules/@esbuild/**',
      '**/node_modules/sass/**',
      '**/node_modules/terser/**',
      '**/node_modules/uglify-js/**',
      '**/node_modules/clean-css/**',
    ],
  },
  /*
   Requires pages that are routed to have the .page extension, e.g. [variant].page.tsx,
   which allows for co-locating components within the pages directory, e.g. styles.ts
   - https://nextjs.org/docs/api-reference/next.config.js/custom-page-extensions#including-non-page-files-in-the-pages-directory
  */
  pageExtensions: ['page.tsx', 'page.ts', 'api.tsx', 'api.ts'],
  poweredByHeader: false,
  reactStrictMode: true,
  transpilePackages: ['simorgh'],
  experimental: {
    // Otherwise Lightning CSS expands each logical property into long :lang() lists.
    // Next.js warns that this needs useLightningcss, but Turbopack applies it anyway.
    lightningCssFeatures: { exclude: ['logical-properties'] },
  },
  turbopack: {
    root: path.join(__dirname, '..'),
    resolveAlias: {
      // The default entry point loads every timezone. Service configs import the
      // ones they need from the files written by writeNewTimezoneData.
      'moment-timezone': 'moment-timezone/moment-timezone.js',
      // Only used on the server
      fs: { browser: './emptyModule.js' },
      crypto: { browser: './emptyModule.js' },
    },
  },
};

module.exports = phase => {
  if ([PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD].includes(phase)) {
    writeNewTimezoneData(2010, new Date().getFullYear() + 1);
  }

  return nextConfig;
};
