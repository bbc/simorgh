#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-var-requires */

/* 
  Copies /public folder from root directory into the Next.js standalone output folder.
  This allows Next.js to serve the files in /public (namely sw.js and manifest.json).
  Excludes fonts and images unless --include-static-assets is passed for local builds.
  Non-local builds serve these assets from the CDN/static-assets route.
*/

import { cpSync } from 'fs';
import { basename } from 'path';

const EXCLUDED_DIRS = ['fonts', 'images'];
const includeStaticAssets = process.argv.includes('--include-static-assets');

const PUBLIC_SRC = '../public';
const PUBLIC_DEST = 'build/standalone/ws-nextjs-app/public';

cpSync(PUBLIC_SRC, PUBLIC_DEST, {
  recursive: true,
  filter: (srcPath: string) =>
    includeStaticAssets || !EXCLUDED_DIRS.includes(basename(srcPath)),
});
