/* eslint-disable no-console */
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const getFilesToMutate = require('./getFilesToMutate');
const buildSummary = require('./buildSummary');
const mutationTargets = require('./mutationTargets');

const BASE_REF = process.env.MUTATION_BASE_REF || 'origin/latest';
const MAX_FILES = Number(process.env.MUTATION_MAX_FILES || 20);

const getChangedFiles = baseRef =>
  execFileSync(
    'git',
    ['diff', '--name-only', '--diff-filter=AMR', `${baseRef}...HEAD`],
    { encoding: 'utf8' },
  )
    .split('\n')
    .filter(Boolean);

const writeSummary = markdown => {
  console.log(markdown);

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
  }
};

const runStryker = ({ strykerConfigFile, files, reportFile }) => {
  console.log(`Mutating with ${strykerConfigFile}:\n${files.join('\n')}`);

  const { status } = spawnSync(
    'npx',
    ['stryker', 'run', strykerConfigFile, '--mutate', files.join(',')],
    { stdio: 'inherit' },
  );

  if (status !== 0) {
    process.exit(status ?? 1);
  }

  return JSON.parse(fs.readFileSync(reportFile, 'utf8')).files;
};

const run = () => {
  const changedFiles = getFilesToMutate(getChangedFiles(BASE_REF));

  if (changedFiles.length === 0) {
    writeSummary(
      `## Mutation testing (changed files)\n\nNo mutatable source files changed compared with \`${BASE_REF}\`.`,
    );
    return;
  }

  if (changedFiles.length > MAX_FILES) {
    console.warn(
      `${changedFiles.length} files changed; mutating the first ${MAX_FILES} only (set MUTATION_MAX_FILES to change this).`,
    );
  }

  const filesToMutate = changedFiles.slice(0, MAX_FILES);

  const reportedFiles = mutationTargets
    .map(target => ({
      ...target,
      files: filesToMutate.filter(file => file.startsWith(target.directory)),
    }))
    .filter(({ files }) => files.length > 0)
    .reduce((allFiles, target) => ({ ...allFiles, ...runStryker(target) }), {});

  writeSummary(buildSummary({ files: reportedFiles }));
};

run();
