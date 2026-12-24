module.exports = [
  {
    directory: 'src/',
    strykerConfigFile: 'stryker.config.json',
    reportFile: 'reports/mutation/src/mutation.json',
  },
  {
    directory: 'ws-nextjs-app/',
    strykerConfigFile: 'stryker.next.config.json',
    reportFile: 'reports/mutation/ws-nextjs-app/mutation.json',
  },
];
