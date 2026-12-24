import { runInNewContext } from 'vm';
import { render } from '#app/components/react-testing-library-with-providers';
import { getEndpoint } from '#app/pages/ArticlePage/AmpRecommendations/getRemoteDataScript';
import { service as tamil } from '#app/lib/config/services/tamil';
import AmpLatestMedia from '.';
import getRemoteDataScript from './getRemoteDataScript';

const endpoint = getEndpoint({
  onwardJourney: 'latestMedia',
  service: 'serbian',
  variant: 'lat',
});
const media = { audio: 'Listen', video: 'Video', duration: 'Duration' };
const item = {
  id: 'other',
  title: 'Another video',
  link: '/serbian/lat/articles/other',
  type: 'video',
  duration: '3723',
  imageUrl: 'https://ichef.bbci.co.uk/ace/ws/{width}/cpsprodpb/image.jpg',
  imageAlt: 'A photo',
  firstPublished: '2026-01-02T15:04:05Z',
  isPortraitImage: true,
};

const executeScript = async ({
  data,
  ok = true,
  error,
}: {
  data?: unknown;
  ok?: boolean;
  error?: Error;
}) => {
  const fetch = error
    ? jest.fn().mockRejectedValue(error)
    : jest.fn().mockResolvedValue({ ok, json: async () => ({ data }) });
  const exportFunction = jest.fn();
  runInNewContext(
    getRemoteDataScript({
      endpoint,
      articleId: 'urn:bbc:optimo:current',
      locale: 'en-GB',
      timezone: 'Europe/London',
      media,
    }),
    { fetch, exportFunction, URL, Intl },
  );
  return { result: await exportFunction.mock.calls[0][1](), fetch };
};

describe('AMP latest media', () => {
  it('keeps the Tamil inline worker below the AMP 10,000-byte limit', () => {
    const config = tamil.default;
    const script = getRemoteDataScript({
      endpoint: getEndpoint({ onwardJourney: 'latestMedia', service: 'tamil' }),
      articleId: 'c36l16ny6klo',
      locale: config.datetimeLocale,
      timezone: config.timezone,
      monthDayFormat: config.datetimeMonthDayFormat,
      altCalendar: config.altCalendar,
      media: {
        audio: config.translations.media.listen,
        video: config.translations.media.video,
        duration: config.translations.media.duration ?? '',
      },
    });

    expect(Buffer.byteLength(script)).toBeLessThanOrEqual(10000);
  });

  it('requests the service and variant without an id and retains media metadata', async () => {
    const { result, fetch } = await executeScript({
      data: [
        { ...item, id: 'urn:bbc:optimo:current' },
        item,
        {
          ...item,
          id: 'audio',
          type: 'audio',
          duration: '',
          firstPublished: 'invalid',
        },
      ],
    });
    const url = new URL(endpoint);
    expect(url.searchParams.has('id')).toBe(false);
    expect(url.searchParams.get('variant')).toBe('lat');
    expect(url.searchParams.get('service')).toBe('serbian');
    expect(fetch).toHaveBeenCalledWith(endpoint);
    expect(result.items.hasItems).toBe(true);
    expect(result.items.items).toHaveLength(2);
    expect(result.items.items[0]).toMatchObject({
      title: item.title,
      href: item.link,
      mediaType: 'Video',
      image: {
        src: item.imageUrl.replace('{width}', '240'),
        alt: 'A photo',
        portrait: true,
      },
      duration: {
        text: '1:02:03',
        accessible: ', Duration 1,02,03',
        iso: 'PT3723S',
      },
      timestamp: { iso: '2026-01-02' },
    });
    expect(result.items.items[1]).toMatchObject({
      mediaType: 'Listen',
      duration: null,
      timestamp: null,
    });
  });

  it('accepts the deployed numeric-keyed response, preserves its order and excludes the current article locally', async () => {
    const { result } = await executeScript({
      data: {
        '2': { ...item, title: 'Third' },
        '0': { ...item, id: 'urn:bbc:optimo:current' },
        '1': { ...item, title: 'Second', duration: 'PT4M39S' },
        generated: 'not a media item',
      },
    });
    expect(
      result.items.items.map((entry: { title: string }) => entry.title),
    ).toEqual(['Second', 'Third']);
    expect(result.items.items[0].duration.text).toBe('4:39');
  });

  it('rejects unsafe links and drops unsafe images without dropping their headline', async () => {
    const { result } = await executeScript({
      data: [
        // eslint-disable-next-line no-script-url
        { ...item, link: 'javascript:alert(1)' },
        { ...item, link: '//untrusted.example/test' },
        { ...item, imageUrl: 'http://example.com/image.jpg' },
      ],
    });
    expect(result.items.items).toHaveLength(1);
    expect(result.items.items[0].image).toBeNull();
  });

  it.each([
    { data: [] },
    { data: null },
    { data: { items: [item] } },
    { data: [{ ...item, id: 'current' }] },
    { ok: false },
    { error: new Error('Offline') },
  ])('renders no journey for empty/error responses: %p', async input => {
    const { result } = await executeScript(input);
    expect(result).toEqual({ items: { items: [], hasItems: false } });
  });

  it('renders an accessible AMP template with audio/video duration and timestamp', () => {
    const { container } = render(<AmpLatestMedia articleId="current" />, {
      service: 'pidgin',
      isAmp: true,
      toggles: { clientSideOjs: { enabled: true } },
    });
    expect(container.querySelector('amp-list')).toHaveAttribute(
      'src',
      'amp-script:amp-latest-media-data.getRemoteData',
    );
    expect(container.querySelector('amp-list')).toHaveAttribute('single-item');
    const template = container.querySelector('template');
    expect(template?.querySelector('section')).toHaveAttribute(
      'aria-labelledby',
      'latest-media-heading',
    );
    expect(template?.querySelector('h3 a')).toHaveAttribute('href', '{{href}}');
    expect(template?.querySelector('amp-img[data-portrait]')).toHaveAttribute(
      'data-portrait',
      '{{portrait}}',
    );
    expect(template?.querySelectorAll('time')).toHaveLength(2);
  });

  it.each([
    { isAmp: false, enabled: true },
    { isAmp: true, enabled: false },
  ])('does not render for disabled or non-AMP requests: %p', options => {
    const { container } = render(<AmpLatestMedia articleId="current" />, {
      isAmp: options.isAmp,
      toggles: { clientSideOjs: { enabled: options.enabled } },
    });
    expect(container).toBeEmptyDOMElement();
  });
});
