import isAmpArticleOnwardJourneyEnabled from '.';

const eligible = {
  enabled: true,
  isAmp: true,
  isApp: false,
  isLite: false,
  pathname: '/serbian/articles/c0g992jmmkko/lat.amp',
  articleType: 'article',
};

describe('isAmpArticleOnwardJourneyEnabled', () => {
  it('accepts eligible article variants', () => {
    expect(isAmpArticleOnwardJourneyEnabled(eligible)).toBe(true);
  });

  it.each([
    { enabled: false },
    { enabled: undefined },
    { isAmp: false },
    { isApp: true },
    { isLite: true },
    { pathname: '/serbian/tori-12345678.amp' },
    { articleType: 'story' },
  ])('rejects ineligible inputs: %p', override => {
    expect(isAmpArticleOnwardJourneyEnabled({ ...eligible, ...override })).toBe(
      false,
    );
  });
});
