import {
  topStoriesItem,
  topStoriesLiveLabelItem,
  tipoLivePageTopStoriesItem,
} from '#app/pages/ArticlePage/PagePromoSections/TopStoriesSection/fixture';
import getLivePageBlock from './getLivePageBlock';

describe('getLivePageBlock', () => {
  it('selects the first currently live TIPO item', () => {
    const laterLiveItem = {
      ...tipoLivePageTopStoriesItem,
      destinationUrl: '/hindi/live/another',
    };

    expect(
      getLivePageBlock([
        topStoriesItem,
        topStoriesLiveLabelItem,
        { ...tipoLivePageTopStoriesItem, isLive: false },
        tipoLivePageTopStoriesItem,
        laterLiveItem,
      ]),
    ).toBe(tipoLivePageTopStoriesItem);
  });

  it.each([
    ['no Top Stories', null],
    ['an empty list', []],
    ['a CPS live item', [topStoriesLiveLabelItem]],
    [
      'a finished live item',
      [{ ...tipoLivePageTopStoriesItem, isLive: false }],
    ],
  ])('returns null for %s', (_, topStories) => {
    expect(getLivePageBlock(topStories)).toBeNull();
  });
});
