const MUTATABLE_SOURCE_FILE = /^src\/.+\.(js|jsx|ts|tsx)$/;

const NON_PRODUCTION_PATTERNS = [
  /\.(test|stories|styles)\.[jt]sx?$/,
  /\.d\.ts$/,
  /fixture/i,
  /(^|\/)(__tests__|__mocks__|testHelpers|integration)\//,
];

const isMutatable = filePath =>
  MUTATABLE_SOURCE_FILE.test(filePath) &&
  !NON_PRODUCTION_PATTERNS.some(pattern => pattern.test(filePath));

const getFilesToMutate = changedFiles => changedFiles.filter(isMutatable);

module.exports = getFilesToMutate;
