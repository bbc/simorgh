/**
 * @service afrique
 * @pathname /afrique
 */

import afriqueData from '#data/afrique/homePage/index.json';
import runLiteTests from '../liteTests';

describe('Lite homepage', () => {
  runLiteTests({
    service,
    lang: 'fr',
    dir: 'ltr',
    title: afriqueData.data.title,
    firstArticle: afriqueData.data.curations[0]?.summaries?.[0],
    hasLiteSwitch: true,
  });
});
