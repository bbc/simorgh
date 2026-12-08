import { ARTICLE_PAGE, LIVE_PAGE } from '#app/routes/utils/pageTypes';
import getEngagementEvents, {
  CONTENT_PAGES_EVENT_NAME,
  RETURN_VISIT_EVENT_NAME,
  isWithinActivationVisit,
} from './engagementTracking';

describe('live promo engagement tracking', () => {
  const now = Date.UTC(2026, 0, 1);
  const minute = 60 * 1000;
  const week = 7 * 24 * 60 * minute;
  const article = {
    userId: 'visitor',
    pageType: ARTICLE_PAGE,
    url: '/article',
    now,
  };

  beforeEach(() => {
    localStorage.clear();
  });

  it('counts two content pages only during the activation visit', () => {
    expect(getEngagementEvents(article)).toEqual([]);
    expect(getEngagementEvents({ ...article, now: now + minute })).toEqual([]);
    expect(
      getEngagementEvents({
        ...article,
        pageType: LIVE_PAGE,
        url: '/live',
        now: now + 2 * minute,
      }),
    ).toEqual([CONTENT_PAGES_EVENT_NAME]);
    expect(
      getEngagementEvents({
        ...article,
        url: '/another',
        now: now + 3 * minute,
      }),
    ).toEqual([]);
  });

  it('does not count content pages from a subsequent visit', () => {
    getEngagementEvents(article);
    expect(
      getEngagementEvents({
        ...article,
        pageType: LIVE_PAGE,
        url: '/live',
        now: now + 30 * minute + 1,
      }),
    ).toEqual([RETURN_VISIT_EVENT_NAME]);
    expect(
      getEngagementEvents({
        ...article,
        url: '/another',
        now: now + 31 * minute,
      }),
    ).toEqual([]);
  });

  it('counts a same-day return after more than 30 minutes, once', () => {
    getEngagementEvents(article);
    expect(
      getEngagementEvents({ ...article, now: now + 30 * minute + 1 }),
    ).toEqual([RETURN_VISIT_EVENT_NAME]);
    expect(getEngagementEvents({ ...article, now: now + 61 * minute })).toEqual(
      [],
    );
  });

  it('does not start a new visit at exactly 30 minutes', () => {
    getEngagementEvents(article);
    expect(
      getEngagementEvents({
        ...article,
        pageType: LIVE_PAGE,
        url: '/live',
        now: now + 30 * minute,
      }),
    ).toEqual([CONTENT_PAGES_EVENT_NAME]);
  });

  it.each([
    [week, [RETURN_VISIT_EVENT_NAME]],
    [week + 1, []],
  ])(
    'handles a return %i milliseconds after activation',
    (elapsed, expected) => {
      getEngagementEvents(article);
      expect(getEngagementEvents({ ...article, now: now + elapsed })).toEqual(
        expected,
      );
    },
  );

  it('does not let another visitor or an unactivated live page inherit state', () => {
    getEngagementEvents(article);
    expect(
      getEngagementEvents({
        ...article,
        userId: 'other-visitor',
        pageType: LIVE_PAGE,
        url: '/live',
        now: now + minute,
      }),
    ).toEqual([]);
    expect(
      getEngagementEvents({
        ...article,
        userId: 'other-visitor',
        now: now + 31 * minute,
      }),
    ).toEqual([]);
    expect(
      getEngagementEvents({
        ...article,
        userId: 'other-visitor',
        pageType: LIVE_PAGE,
        url: '/live',
        now: now + 32 * minute,
      }),
    ).toEqual([CONTENT_PAGES_EVENT_NAME]);
  });

  it('does not emit events when storage cannot be written', () => {
    const write = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('Storage unavailable');
      });

    expect(getEngagementEvents(article)).toEqual([]);
    write.mockRestore();
  });

  it.each([
    [0, true],
    [30 * minute, true],
    [30 * minute + 1, false],
    [-1, false],
  ])(
    'checks activation visit eligibility at an offset of %i',
    (elapsed, expected) => {
      getEngagementEvents(article);
      expect(
        isWithinActivationVisit({ userId: article.userId, now: now + elapsed }),
      ).toBe(expected);
    },
  );

  it('does not extend the visit when checking a conversion', () => {
    getEngagementEvents(article);
    expect(
      isWithinActivationVisit({
        userId: article.userId,
        now: now + 20 * minute,
      }),
    ).toBe(true);
    expect(
      isWithinActivationVisit({
        userId: article.userId,
        now: now + 31 * minute,
      }),
    ).toBe(false);
  });

  it('does not allow another visitor or a later visit to convert', () => {
    expect(isWithinActivationVisit({ userId: article.userId, now })).toBe(
      false,
    );
    getEngagementEvents(article);
    expect(isWithinActivationVisit({ userId: 'other', now })).toBe(false);
    getEngagementEvents({ ...article, now: now + 31 * minute });
    expect(
      isWithinActivationVisit({
        userId: article.userId,
        now: now + 31 * minute,
      }),
    ).toBe(false);
  });
});
