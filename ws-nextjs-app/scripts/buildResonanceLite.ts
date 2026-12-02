/* eslint-disable @typescript-eslint/no-var-requires */
/* eslint-disable no-console */

import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import webpack from 'webpack';

const require = createRequire(import.meta.url);
const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(scriptDirectory, '..');
const projectRoot = path.resolve(appRoot, '..');
const { webpackDirAlias } = require('../../dirAlias.js');

const outputPath = path.join(projectRoot, 'public/spike');

mkdirSync(outputPath, { recursive: true });

const compiler = webpack({
  mode: 'production',
  context: path.resolve(appRoot, '..'),
  entry: path.resolve(
    appRoot,
    '../src/app/components/ATIAnalytics/lite/initialiseLiteResonance/client.ts',
  ),
  module: {
    rules: [
      {
        test: /\.ts$/,
        exclude: /node_modules/,
        use: {
          loader: require.resolve('swc-loader'),
          options: {
            jsc: {
              parser: {
                syntax: 'typescript',
              },
              target: 'es2018',
            },
            module: {
              type: 'es6',
            },
          },
        },
      },
    ],
  },
  optimization: {
    minimize: true,
  },
  output: {
    filename: 'resonance-lite-package.js',
    iife: true,
    path: outputPath,
  },
  resolve: {
    alias: webpackDirAlias,
    extensions: ['.ts', '.js'],
  },
  stats: 'errors-warnings',
});

compiler.run((runError, stats) => {
  const closeCompiler = (closeError: Error | null) => {
    if (closeError) {
      console.error(closeError);
      process.exitCode = 1;
    }
  };

  if (runError) {
    console.error(runError);
    compiler.close(closeCompiler);
    return;
  }

  if (stats?.hasErrors()) {
    console.error(stats.toString({ colors: true }));
    compiler.close(closeCompiler);
    return;
  }

  compiler.close(closeCompiler);
});
