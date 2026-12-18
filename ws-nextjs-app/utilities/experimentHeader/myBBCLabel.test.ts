import getServerSideExperiments from './getServerSideExperiments';
import getExperimentVaryHeaders from './getExperimentVaryHeaders';

const name = 'newswb_ws_brasil_my_bbc_label';
const headers = { [`mvt-${name}`]: 'experiment;my_bbc_label' };

describe('Brasil My BBC experiment headers', () => {
  it.each(['home', 'article', 'topic', 'myNews', 'live'] as const)(
    'enables the experiment on Brasil %s pages',
    pageType => {
      const experiments = getServerSideExperiments({
        headers,
        service: 'portuguese',
        pageType,
      });

      expect(experiments).toEqual([
        {
          experimentName: name,
          enabled: true,
          type: 'experiment',
          variation: 'my_bbc_label',
        },
      ]);
      expect(getExperimentVaryHeaders(experiments)).toContain(`mvt-${name}`);
    },
  );

  it.each(['mundo', 'hindi'] as const)(
    'does not enable the experiment for %s',
    service => {
      const experiments = getServerSideExperiments({
        headers,
        service,
        pageType: 'home',
      });
      expect(experiments[0].enabled).toBe(false);
    },
  );
});
