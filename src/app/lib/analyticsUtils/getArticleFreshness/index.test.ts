import getArticleFreshness from '.';

const NOW = Date.parse('2026-12-10T12:00:00Z');

describe('getArticleFreshness', () => {
  beforeEach(() => {
    jest.spyOn(Date, 'now').mockReturnValue(NOW);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    ['2026-12-10T12:00:00Z', 'superFresh'],
    ['2026-12-09T12:00:00.001Z', 'superFresh'],
    ['2026-12-09T12:00:00Z', 'Fresh'],
    ['2026-12-07T12:00:00.001Z', 'Fresh'],
    ['2026-12-07T12:00:00Z', 'stale'],
    ['2020-01-01T00:00:00Z', 'stale'],
  ])('classifies an article updated at %s as %s', (timeUpdated, expected) => {
    expect(getArticleFreshness({ contentType: 'article', timeUpdated })).toBe(
      expected,
    );
  });

  it.each([
    undefined,
    null,
    '',
    'not-a-date',
    '2026-12-10T12:00:00.001Z',
  ])('omits freshness for an unavailable or invalid update time: %s', timeUpdated => {
    expect(
      getArticleFreshness({ contentType: 'article', timeUpdated }),
    ).toBeUndefined();
  });

  it('omits freshness for non-article content', () => {
    expect(
      getArticleFreshness({
        contentType: 'index-home',
        timeUpdated: '2026-12-10T11:00:00Z',
      }),
    ).toBeUndefined();
  });
});
