const MUTATABLE_SOURCE_FILE =
  /^(src|ws-nextjs-app\/[^/]+)\/.+\.(js|jsx|ts|tsx|cjs|mjs)$/;

const NON_PRODUCTION_PATTERNS = [
  /\.(test|stories|styles)\.[cm]?[jt]sx?$/,
  /\.d\.ts$/,
  /fixture/i,
  /(^|\/)(__tests__|__mocks__|testHelpers|integration|cypress|playwright)\//,
];

const isMutatable = filePath =>
  MUTATABLE_SOURCE_FILE.test(filePath) &&
  !NON_PRODUCTION_PATTERNS.some(pattern => pattern.test(filePath));

const getFilesToMutate = changedFiles => changedFiles.filter(isMutatable);

module.exports = getFilesToMutate;
