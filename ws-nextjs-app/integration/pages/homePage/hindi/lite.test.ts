/**
 * @service hindi
 * @pathname /hindi
 */

import hindiData from '#data/hindi/homePage/index.json';
import runLiteTests from '../liteTests';

describe('Lite homepage', () => {
  runLiteTests({
    service,
    lang: 'hi',
    dir: 'ltr',
    title: hindiData.data.title,
    firstArticle: hindiData.data.curations[0]?.summaries?.[0],
  });
});
