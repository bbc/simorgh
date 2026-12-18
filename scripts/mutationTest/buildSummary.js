const DETECTED_STATUSES = ['Killed', 'Timeout'];
const UNDETECTED_STATUSES = ['Survived', 'NoCoverage'];
const MAX_REPLACEMENT_LENGTH = 80;

const countByStatus = (mutants, statuses) =>
  mutants.filter(({ status }) => statuses.includes(status)).length;

const getMutationScore = mutants => {
  const detected = countByStatus(mutants, DETECTED_STATUSES);
  const valid = detected + countByStatus(mutants, UNDETECTED_STATUSES);

  return valid === 0 ? null : (detected / valid) * 100;
};

const formatScore = score => (score === null ? 'n/a' : `${score.toFixed(1)}%`);

const formatReplacement = replacement => {
  const firstLine = (replacement || '').split('\n')[0].trim();
  const truncated =
    firstLine.length > MAX_REPLACEMENT_LENGTH
      ? `${firstLine.slice(0, MAX_REPLACEMENT_LENGTH)}…`
      : firstLine;

  return truncated.replace(/`/g, "'").replace(/\|/g, '&#124;');
};

const buildFileRow = ([filePath, { mutants }]) =>
  `| \`${filePath}\` | ${formatScore(getMutationScore(mutants))} | ${countByStatus(mutants, ['Killed'])} | ${countByStatus(mutants, ['Survived'])} | ${countByStatus(mutants, ['NoCoverage'])} | ${countByStatus(mutants, ['Timeout'])} |`;

const buildUndetectedList = ([filePath, { mutants }]) => {
  const undetected = mutants
    .filter(({ status }) => UNDETECTED_STATUSES.includes(status))
    .sort((a, b) => a.location.start.line - b.location.start.line);

  if (undetected.length === 0) return null;

  const items = undetected.map(
    ({ location, mutatorName, replacement, status }) =>
      `- Line ${location.start.line}: ${mutatorName} → \`${formatReplacement(replacement)}\` (${status})`,
  );

  return [
    `<details><summary><code>${filePath}</code> (${undetected.length})</summary>`,
    '',
    ...items,
    '',
    '</details>',
  ].join('\n');
};

const buildSummary = report => {
  const fileEntries = Object.entries(report.files).sort(([a], [b]) =>
    a.localeCompare(b),
  );
  const allMutants = fileEntries.flatMap(([, { mutants }]) => mutants);
  const undetectedLists = fileEntries.map(buildUndetectedList).filter(Boolean);

  return [
    '## Mutation testing (changed files)',
    '',
    `Overall mutation score: **${formatScore(getMutationScore(allMutants))}**. This check is report-only and does not fail the build.`,
    '',
    '| File | Score | Killed | Survived | No coverage | Timeout |',
    '| --- | --- | --- | --- | --- | --- |',
    ...fileEntries.map(buildFileRow),
    '',
    ...(undetectedLists.length > 0
      ? [
          '### Undetected mutants',
          '',
          'Each mutant below is a small code change that no test noticed. Add or strengthen assertions so a test fails for it.',
          '',
          ...undetectedLists,
          '',
        ]
      : []),
  ].join('\n');
};

module.exports = buildSummary;
