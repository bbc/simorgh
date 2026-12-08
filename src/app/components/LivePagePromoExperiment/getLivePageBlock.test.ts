import hindiHomepage from '#data/hindi/homePage/index.json';
import { Curation } from '#app/models/types/curationData';
import getLivePageBlock from './getLivePageBlock';

describe('getLivePageBlock', () => {
  const curations: Curation[] = hindiHomepage.data.curations.map(
    ({ position, visualStyle, visualProminence, summaries }) => ({
      position,
      visualStyle,
      visualProminence,
      summaries: summaries?.map(
        ({ type, title, isLive, link, imageUrl, imageAlt }) => ({
          type,
          title,
          isLive,
          link,
          imageUrl,
          imageAlt,
        }),
      ),
    }),
  );
  const liveSummary = curations[1].summaries?.[2];

  it('selects the live page in the Hindi lead curation after a banner', () => {
    expect(getLivePageBlock(curations, 'hindi')).toEqual({
      headline: liveSummary?.title,
      destinationUrl: 'https://www.bbc.com/hindi/live/c1memd40vk5t',
    });
  });

  it('searches the whole lead curation, not only the first three items', () => {
    const lead = curations[1];
    const summaries = lead.summaries ?? [];
    expect(
      getLivePageBlock(
        [
          {
            ...lead,
            summaries: [...summaries.slice(3), ...summaries.slice(0, 3)],
          },
        ],
        'hindi',
      ),
    ).toEqual({
      headline: liveSummary?.title,
      destinationUrl: liveSummary?.link,
    });
  });

  it('does not use a live page from a later curation', () => {
    const lead = curations[1];
    expect(
      getLivePageBlock(
        [
          { ...lead, summaries: lead.summaries?.filter(item => !item.isLive) },
          lead,
        ],
        'hindi',
      ),
    ).toBeNull();
  });

  it.each(['https', 'http'])(
    'accepts a same-service live page on the BBC test host over %s',
    protocol => {
      const link = `${protocol}://www.test.bbc.com/hindi/live/example`;
      expect(
        getLivePageBlock(
          [
            {
              ...curations[1],
              summaries: curations[1].summaries?.map(item => ({
                ...item,
                link,
              })),
            },
          ],
          'hindi',
        ),
      ).toEqual({ headline: liveSummary?.title, destinationUrl: link });
    },
  );

  it.each([
    ['not live', { isLive: false }],
    ['another service', { link: 'https://www.bbc.com/mundo/live/example' }],
    ['a live article', { link: 'https://www.bbc.com/hindi/articles/example' }],
    ['an external site', { link: 'https://example.com/hindi/live/example' }],
    [
      'a BBC test host lookalike',
      { link: 'https://www.test.bbc.com.example.com/hindi/live/example' },
    ],
    [
      'a BBC test host in credentials',
      { link: 'https://www.test.bbc.com@example.com/hindi/live/example' },
    ],
    [
      'another service on the BBC test host',
      { link: 'https://www.test.bbc.com/mundo/live/example' },
    ],
    [
      'an article on the BBC test host',
      { link: 'https://www.test.bbc.com/hindi/articles/example' },
    ],
  ])('excludes %s', (_, changes) => {
    const lead = curations[1];
    expect(
      getLivePageBlock(
        [
          {
            ...lead,
            summaries: lead.summaries?.map(item => ({ ...item, ...changes })),
          },
        ],
        'hindi',
      ),
    ).toBeNull();
  });
});
