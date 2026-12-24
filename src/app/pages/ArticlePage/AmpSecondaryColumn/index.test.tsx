import { runInNewContext } from 'node:vm';
import { use } from 'react';
import moment from 'moment-timezone';
import { Helmet } from 'react-helmet';
import { render } from '#app/components/react-testing-library-with-providers';
import {
  ServiceContext,
  ServiceContextProvider,
} from '#app/contexts/ServiceContext';
import { RequestContext } from '#app/contexts/RequestContext';
import type { ServiceConfig } from '#app/models/types/serviceConfig';
import services from '#app/lib/config/services/loadableConfig';
import type { Services, Variants } from '#app/models/types/global';
import 'moment/locale/fa';
import '#app/lib/locales/moment/ps';
import '#app/lib/locales/moment/pcm';
import jalaali from '#app/lib/locales/jalaali';
import getDayAndMonthFormat from '#app/lib/utilities/getDayAndMonthFormat';
import getRemoteDataScript from './getRemoteDataScript';
import getDateConfig from './dateConfig';
import AmpSecondaryColumn from '.';

const options = {
  endpoint: 'https://web-cdn.api.bbci.co.uk/fd/simorgh-bff?service=pidgin',
  dateConfig: getDateConfig({ locale: 'en-GB', timezone: 'UTC' }),
  imageBaseUrl: 'https://ichef.bbci.co.uk',
};

const execute = (
  response: unknown,
  ok = true,
  dateConfig = options.dateConfig,
) => {
  let getRemoteData: () => Promise<unknown> = async () => {
    throw new Error('AMP function was not exported');
  };
  const fetch = jest.fn().mockResolvedValue({ ok, json: async () => response });
  runInNewContext(getRemoteDataScript({ ...options, dateConfig }), {
    fetch,
    URL,
    exportFunction: (_: string, fn: () => Promise<unknown>) => {
      getRemoteData = fn;
    },
  });
  return { getRemoteData: () => getRemoteData(), fetch };
};

describe('AMP secondary column', () => {
  it('keeps the inline worker within the AMP size limit for every service', () => {
    const configurations: { service: Services; variant?: Variants }[] = [
      ...(Object.keys(services) as Services[]).map(service => ({ service })),
      { service: 'serbian', variant: 'lat' },
      { service: 'serbian', variant: 'cyr' },
      { service: 'uzbek', variant: 'lat' },
      { service: 'uzbek', variant: 'cyr' },
      { service: 'zhongwen', variant: 'simp' },
      { service: 'zhongwen', variant: 'trad' },
      { service: 'ukchina', variant: 'simp' },
      { service: 'ukchina', variant: 'trad' },
      { service: 'ukrainian', variant: 'ru-UA' },
    ];
    configurations.forEach(({ service, variant }) => {
      const element =
        variant === 'ru-UA' ? (
          <ServiceContextProvider service={service} variant={variant}>
            <RequestContext.Provider
              value={{ service, variant, isAmp: true } as never}
            >
              <AmpSecondaryColumn />
            </RequestContext.Provider>
          </ServiceContextProvider>
        ) : (
          <AmpSecondaryColumn />
        );
      const { unmount } = render(element, {
        service,
        variant: variant === 'ru-UA' ? undefined : variant,
        isAmp: true,
      });

      const head = Helmet.peek() as {
        scriptTags: { id?: string; innerHTML?: string }[];
      };
      const script = head.scriptTags.find(
        tag => tag.id === 'amp-secondary-column-script',
      )?.innerHTML;
      expect(script).toBeDefined();
      expect(Buffer.byteLength(script || '')).toBeLessThanOrEqual(10000);
      unmount();
    });
  });

  it('matches existing relative and older dates across services', async () => {
    const now = Date.now();
    const relativeDates = [1, 2, 5, 11, 21, 59, 60, 180, 599].map(
      minutes => now - minutes * 60000 - 10000,
    );
    const futureDates = [2, 21, 61, 1440 * 3, 1440 * 31, 1440 * 400].map(
      minutes => now + minutes * 60000 + 10000,
    );
    const old = Date.UTC(2020, 7, 18, 12);
    const currentYearDate = now - 11 * 60 * 60 * 1000;
    await Promise.all(
      (Object.keys(services) as Services[]).map(async service => {
        let context: ServiceConfig | undefined;
        const CaptureContext = () => {
          context = use(ServiceContext);
          return null;
        };
        const { unmount } = render(<CaptureContext />, {
          service,
          isAmp: true,
        });
        if (!context) throw new Error(`Missing context for ${service}`);
        const locale = context.serviceDatetimeLocale || context.datetimeLocale;
        const timezone = context.timezone || 'Europe/London';
        const { altCalendar } = context;
        const dateConfig = getDateConfig({
          locale,
          timezone,
          monthDayFormat: context.datetimeMonthDayFormat,
          altCalendar,
        });
        const timestamps = [
          ...relativeDates,
          ...futureDates,
          old,
          currentYearDate,
        ];
        const expectedRelative = [...relativeDates, ...futureDates].map(
          timestamp => moment(timestamp).locale(locale).fromNow(),
        );
        const mainDate = moment(old).locale(locale).tz(timezone).format('LL');
        const altDate = altCalendar?.formatDate(moment(old).locale(locale));
        const expectedDate = altDate ? `${altDate} - ${mainDate}` : mainDate;
        const currentMoment = moment(currentYearDate)
          .locale(locale)
          .tz(timezone);
        const isCurrentYear =
          dateConfig.omitCurrentYear &&
          !altCalendar &&
          currentMoment.year() === moment(now).tz(timezone).year();
        const currentMainDate = currentMoment.format(
          isCurrentYear
            ? context.datetimeMonthDayFormat || getDayAndMonthFormat(locale)
            : 'LL',
        );
        const currentAltDate = altCalendar?.formatDate(
          moment(currentYearDate).locale(locale),
        );
        const expectedCurrentDate = currentAltDate
          ? `${currentAltDate} - ${currentMainDate}`
          : currentMainDate;
        unmount();
        const { getRemoteData } = execute(
          {
            data: {
              topStories: timestamps.map(timestamp => ({
                type: 'link',
                name: 'Headline',
                uri: '/news/test',
                timestamp,
              })),
            },
          },
          true,
          dateConfig,
        );
        const result = JSON.parse(JSON.stringify(await getRemoteData()));
        const dates = result.items[0].topStories.map(
          (item: { date: string }) => item.date,
        );
        expect([service, dates.slice(0, -2)]).toEqual([
          service,
          expectedRelative,
        ]);
        expect([service, dates.at(-2), dates.at(-1)]).toEqual([
          service,
          expectedDate,
          expectedCurrentDate,
        ]);
      }),
    );
  });
  it('only renders on AMP and uses the request service and variant', () => {
    const canonical = render(<AmpSecondaryColumn />, {
      service: 'serbian',
      variant: 'lat',
    });
    expect(canonical.container).toBeEmptyDOMElement();
    canonical.unmount();
    const { container } = render(<AmpSecondaryColumn />, {
      service: 'serbian',
      variant: 'lat',
      isAmp: true,
    });
    expect(container.querySelector('amp-list')).toHaveAttribute(
      'src',
      'amp-script:amp-secondary-column-data.getRemoteData',
    );
    const head = Helmet.peek();
    const script = JSON.stringify(head);
    expect(script).toContain('service=serbian&variant=lat');
    expect(JSON.stringify(head)).toContain('amp-script-src');
    expect(container.querySelector('template')?.textContent).toContain(
      'Najvažnije',
    );
  });

  it('normalises mixed promos and filters unsafe or incomplete items', async () => {
    const optimo = {
      type: 'optimo',
      locators: { canonicalUrl: 'https://www.bbc.com/pidgin/articles/example' },
      headlines: {
        promoHeadline: {
          blocks: [
            { model: { blocks: [{ model: { text: 'Optimo headline' } }] } },
          ],
        },
      },
      images: {
        defaultPromoImage: {
          blocks: [
            {
              type: 'rawImage',
              model: { originCode: 'cpsprodpb', locator: 'image.jpg' },
            },
            {
              type: 'altText',
              model: {
                blocks: [
                  {
                    model: {
                      blocks: [{ model: { text: 'Image description' } }],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
      timestamp: 1609459200000,
    };
    const cps = {
      type: 'cps',
      headlines: { headline: 'CPS headline' },
      locators: { assetUri: '/pidgin/live/123' },
      cpsType: 'LIV',
      indexImage: { path: '/cpsprodpb/image.jpg', altText: 'CPS image' },
    };
    const link = { type: 'link', name: 'Link headline', uri: '/pidgin/link' };
    const live = {
      type: 'tipo-live',
      headline: 'Live headline',
      destinationUrl: '/pidgin/live',
      isLive: true,
    };
    const { getRemoteData, fetch } = execute({
      data: {
        topStories: [
          optimo,
          cps,
          live,
          {
            type: 'link',
            name: 'Unsafe',
            uri: ['javascript', 'alert(1)'].join(':'),
          },
        ],
        features: [link, {}],
      },
    });

    const result = await getRemoteData();
    expect(fetch).toHaveBeenCalledWith(options.endpoint);
    expect(JSON.parse(JSON.stringify(result))).toEqual({
      items: [
        {
          hasTopStories: true,
          hasFeatures: true,
          topStories: [
            expect.objectContaining({
              headline: 'Optimo headline',
              href: optimo.locators.canonicalUrl,
              image:
                'https://ichef.bbci.co.uk/ace/ws/400/cpsprodpb/image.jpg.webp',
              alt: 'Image description',
              date: '1 January 2021',
              datetime: '2021-01-01',
            }),
            expect.objectContaining({
              headline: 'CPS headline',
              isLive: true,
              image:
                'https://ichef.bbci.co.uk/ace/ws/400/cpsprodpb/image.jpg.webp',
            }),
            expect.objectContaining({
              headline: 'Live headline',
              isLive: true,
            }),
          ],
          features: [
            expect.objectContaining({
              headline: 'Link headline',
              href: '/pidgin/link',
            }),
          ],
        },
      ],
    });
  });

  it('retains media types, durations and original image proportions', async () => {
    const { getRemoteData } = execute({
      data: {
        topStories: [
          {
            type: 'cps',
            headlines: { headline: 'Listen' },
            locators: { assetUri: '/news/audio' },
            media: { format: 'audio', duration: 'PT1H2M3S' },
          },
        ],
        features: [
          {
            type: 'cps',
            headlines: { headline: 'Image' },
            locators: { assetUri: '/news/image' },
            indexImage: {
              path: '/cpsprodpb/example.jpg',
              width: 320,
              height: 180,
              altText: 'Description',
            },
          },
        ],
      },
    });
    const result = JSON.parse(JSON.stringify(await getRemoteData()));
    expect(result.items[0].topStories[0]).toEqual(
      expect.objectContaining({ isAudio: true, durationText: '1,02,03' }),
    );
    expect(result.items[0].features[0]).toEqual(
      expect.objectContaining({
        imageWidth: 320,
        imageHeight: 180,
        imageSrcSet:
          'https://ichef.bbci.co.uk/ace/ws/320/cpsprodpb/example.jpg.webp 320w',
        alt: 'Description',
      }),
    );
  });
  it.each([
    [{ data: null }, true],
    [{ data: { topStories: [], features: [] } }, true],
    [{}, false],
  ])(
    'returns no sections for empty, malformed or failed responses',
    async (response, ok) => {
      expect(
        JSON.parse(JSON.stringify(await execute(response, ok).getRemoteData())),
      ).toEqual({ items: [] });
    },
  );

  it('keeps a populated section when the other section is missing', async () => {
    const { getRemoteData } = execute({
      data: {
        features: [{ type: 'link', name: 'Feature', uri: '/pidgin/feature' }],
      },
    });
    expect(JSON.parse(JSON.stringify(await getRemoteData()))).toEqual({
      items: [
        {
          hasTopStories: false,
          hasFeatures: true,
          topStories: [],
          features: [expect.objectContaining({ headline: 'Feature' })],
        },
      ],
    });
  });

  it('handles network errors without returning journey content', async () => {
    let getRemoteData: () => Promise<unknown> = async () => {
      throw new Error('AMP function was not exported');
    };
    runInNewContext(getRemoteDataScript(options), {
      fetch: () => Promise.reject(new Error('Network error')),
      URL,
      exportFunction: (_: string, fn: () => Promise<unknown>) => {
        getRemoteData = fn;
      },
    });
    expect(JSON.parse(JSON.stringify(await getRemoteData()))).toEqual({
      items: [],
    });
  });

  it.each(['en-gb', 'pcm', 'fa', 'ps'])(
    'matches the existing %s relative and alternative-calendar timestamps',
    async locale => {
      const altCalendar = ['fa', 'ps'].includes(locale) ? jalaali : null;
      const config = getDateConfig({ locale, timezone: 'UTC', altCalendar });
      expect(
        Buffer.byteLength(
          getRemoteDataScript({ ...options, dateConfig: config }),
        ),
      ).toBeLessThanOrEqual(10000);
      const recent = Date.now() - 3 * 60 * 60 * 1000 - 10000;
      const old = Date.UTC(2020, 7, 18, 12);
      const future = Date.now() + 3 * 24 * 60 * 60 * 1000 + 10000;
      const { getRemoteData } = execute(
        {
          data: {
            topStories: [recent, old, future].map(timestamp => ({
              type: 'link',
              name: 'Headline',
              uri: '/news/test',
              timestamp,
            })),
          },
        },
        true,
        config,
      );
      const result = JSON.parse(JSON.stringify(await getRemoteData()));
      const [recentItem, oldItem, futureItem] = result.items[0].topStories;
      expect(recentItem.date).toBe(moment(recent).locale(locale).fromNow());
      expect(futureItem.date).toBe(moment(future).locale(locale).fromNow());
      const mainDate = moment(old).locale(locale).tz('UTC').format('LL');
      const altDate = altCalendar?.formatDate(moment.utc(old).locale(locale));
      expect(oldItem.date).toBe(
        altDate ? `${altDate} - ${mainDate}` : mainDate,
      );
    },
  );
});
