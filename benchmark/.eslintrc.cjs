module.exports = {
  rules: {
    // Node runs these files directly, which requires explicit extensions
    'import/extensions': ['error', { ts: 'always' }],
    // Requests must run one at a time so that they don't compete for CPU
    'no-await-in-loop': 'off',
    'no-restricted-syntax': 'off',
    'no-console': 'off',
  },
};
