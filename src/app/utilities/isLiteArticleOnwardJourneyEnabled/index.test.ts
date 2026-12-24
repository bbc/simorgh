import isLiteArticleOnwardJourneyEnabled from '.';

const eligible = {
  enabled: true,
  isAmp: false,
  isApp: false,
  isLite: true,
  pathname: '/pidgin/articles/cvpde7nqj92o.lite',
  articleType: 'article',
};

describe('isLiteArticleOnwardJourneyEnabled', () => {
  it('allows Optimo articles and rewritten media article paths', () => {
    expect(isLiteArticleOnwardJourneyEnabled(eligible)).toBe(true);
    expect(
      isLiteArticleOnwardJourneyEnabled({
        ...eligible,
        pathname: '/pidgin/watch/cvpde7nqj92o.lite',
      }),
    ).toBe(true);
  });

  it.each([
    { enabled: false },
    { enabled: undefined },
    { isAmp: true },
    { isApp: true },
    { isLite: false },
    { pathname: '/pidgin/tori-12345678.lite' },
    { articleType: 'mediaAsset' },
  ])('does not defer ineligible pages: %o', changes => {
    expect(isLiteArticleOnwardJourneyEnabled({ ...eligible, ...changes })).toBe(
      false,
    );
  });
});
