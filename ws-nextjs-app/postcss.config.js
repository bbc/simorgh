const { browserslist } = require('./package.json');

module.exports = {
  plugins: {
    // Autoprefixer looks for browserslist near each CSS file, which misses files in /src
    autoprefixer: { overrideBrowserslist: browserslist },
  },
};
