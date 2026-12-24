/**
 * @service arabic
 * @pathname /arabic
 */

import arabicData from '#data/arabic/homePage/index.json';
import runLiteTests from '../liteTests';

describe('Lite homepage', () => {
  runLiteTests({
    service,
    lang: 'ar',
    dir: 'rtl',
    title: arabicData.data.title,
    firstArticle: arabicData.data.curations[0]?.summaries?.[0],
  });
});
