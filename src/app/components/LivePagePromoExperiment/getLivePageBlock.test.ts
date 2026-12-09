import {
  topStoriesItem,
  topStoriesLiveLabelItem,
  tipoLivePageTopStoriesItem,
} from '#app/pages/ArticlePage/PagePromoSections/TopStoriesSection/fixture';
import getLivePageBlock from './getLivePageBlock';

describe('getLivePageBlock', () => {
  it('selects the first same-service live page from article Top Stories', () => {
    expect(
      getLivePageBlock(
        [topStoriesItem, topStoriesLiveLabelItem, tipoLivePageTopStoriesItem],
        'news',
      ),
    ).toEqual({
      headline: "Covid death toll in UK 'now close to 96,000'",
      destinationUrl: '/news/live/uk-55715793',
    });
  });

  it('supports tipo-live Top Stories items', () => {
    expect(getLivePageBlock([tipoLivePageTopStoriesItem], 'hindi')).toEqual({
      headline:
        'ईवीएम के मॉक टेस्ट में बीजेपी को वोट जाने की रिपोर्ट पर ईसी ने सुप्रीम कोर्ट में दिया जवाब',
      destinationUrl: '/hindi/live/c0dewwj3lk1t',
    });
  });

  it.each([
    ['no Top Stories', null],
    ['an empty list', []],
    ['a non-live item', [{ ...topStoriesItem, cpsType: 'STY' }]],
    [
      'a live item for another service',
      [
        {
          ...tipoLivePageTopStoriesItem,
          destinationUrl: '/mundo/live/example',
        },
      ],
    ],
    [
      'an external live URL',
      [
        {
          ...tipoLivePageTopStoriesItem,
          destinationUrl: 'https://example.com/hindi/live/example',
        },
      ],
    ],
  ])('returns null for %s', (_, topStories) => {
    expect(getLivePageBlock(topStories, 'hindi')).toBeNull();
  });

  it.each(['https', 'http'])(
    'accepts a same-service BBC test-host live URL over %s',
    protocol => {
      const liveItem = {
        ...tipoLivePageTopStoriesItem,
        destinationUrl: `${protocol}://www.test.bbc.com/hindi/live/example`,
      };

      expect(getLivePageBlock([liveItem], 'hindi')).toEqual({
        headline:
          'ईवीएम के मॉक टेस्ट में बीजेपी को वोट जाने की रिपोर्ट पर ईसी ने सुप्रीम कोर्ट में दिया जवाब',
        destinationUrl: liveItem.destinationUrl,
      });
    },
  );
});
