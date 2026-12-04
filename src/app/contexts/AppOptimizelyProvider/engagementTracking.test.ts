import {
  ARTICLE_PAGE,
  CORRESPONDENT_STORY_PAGE,
  HOME_PAGE,
  LIVE_PAGE,
  MEDIA_ARTICLE_PAGE,
  PHOTO_GALLERY_PAGE,
  STORY_PAGE,
} from '#app/routes/utils/pageTypes';
import getEngagementEvents, {
  CONTENT_PAGES_EVENT_NAME,
  RETURN_VISIT_EVENT_NAME,
} from './engagementTracking';

describe('getEngagementEvents', () => {
  const now = Date.UTC(2026, 0, 1);
  const week = 7 * 24 * 60 * 60 * 1000;

  beforeEach(() => {
    localStorage.clear();
  });

  it.each([
    ARTICLE_PAGE,
    STORY_PAGE,
    CORRESPONDENT_STORY_PAGE,
    PHOTO_GALLERY_PAGE,
    MEDIA_ARTICLE_PAGE,
    LIVE_PAGE,
  ])('counts %s as a content page', pageType => {
    expect(
      getEngagementEvents({ newVisit: true, pageType, url: '/one', now }),
    ).toEqual([]);
    expect(
      getEngagementEvents({
        newVisit: false,
        pageType,
        url: '/two',
        now: now + 1,
      }),
    ).toEqual([CONTENT_PAGES_EVENT_NAME]);
  });

  it('ignores repeated URLs and non-content pages, and emits once per visit', () => {
    expect(
      getEngagementEvents({
        newVisit: true,
        pageType: ARTICLE_PAGE,
        url: '/one',
        now,
      }),
    ).toEqual([]);
    expect(
      getEngagementEvents({
        newVisit: false,
        pageType: ARTICLE_PAGE,
        url: '/one',
        now,
      }),
    ).toEqual([]);
    expect(
      getEngagementEvents({
        newVisit: false,
        pageType: HOME_PAGE,
        url: '/home',
        now,
      }),
    ).toEqual([]);
    expect(
      getEngagementEvents({
        newVisit: false,
        pageType: LIVE_PAGE,
        url: '/live',
        now,
      }),
    ).toEqual([CONTENT_PAGES_EVENT_NAME]);
    expect(
      getEngagementEvents({
        newVisit: false,
        pageType: ARTICLE_PAGE,
        url: '/three',
        now,
      }),
    ).toEqual([]);

    expect(
      getEngagementEvents({
        newVisit: true,
        pageType: ARTICLE_PAGE,
        url: '/one',
        now: now + week + 1,
      }),
    ).toEqual([]);
    expect(
      getEngagementEvents({
        newVisit: false,
        pageType: LIVE_PAGE,
        url: '/live',
        now: now + week + 2,
      }),
    ).toEqual([CONTENT_PAGES_EVENT_NAME]);
  });

  it('emits the return event once on a new visit within seven days', () => {
    expect(getEngagementEvents({ newVisit: true, url: '/one', now })).toEqual(
      [],
    );
    expect(
      getEngagementEvents({
        newVisit: false,
        url: '/two',
        now: now + week,
      }),
    ).toEqual([]);
    expect(
      getEngagementEvents({
        newVisit: true,
        url: '/three',
        now: now + week,
      }),
    ).toEqual([RETURN_VISIT_EVENT_NAME]);
    expect(
      getEngagementEvents({
        newVisit: true,
        url: '/four',
        now: now + week,
      }),
    ).toEqual([]);
  });

  it('does not emit the return event after seven days', () => {
    getEngagementEvents({ newVisit: true, url: '/one', now });

    expect(
      getEngagementEvents({
        newVisit: true,
        url: '/two',
        now: now + week + 1,
      }),
    ).toEqual([]);
  });

  it('does not interrupt tracking when storage operations throw', () => {
    const read = jest
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('Storage unavailable');
      });
    const write = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('Storage unavailable');
      });

    expect(
      getEngagementEvents({
        newVisit: true,
        pageType: ARTICLE_PAGE,
        url: '/one',
        now,
      }),
    ).toEqual([]);

    read.mockRestore();
    write.mockRestore();
  });
});
