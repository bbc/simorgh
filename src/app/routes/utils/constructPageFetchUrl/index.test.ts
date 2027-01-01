import constructPageFetchUrl, { isCpsIdCheck, isOptimoIdCheck } from '.';
import {
  AV_EMBEDS,
  ARTICLE_PAGE,
  CPS_ASSET,
  HOME_PAGE,
  LIVE_PAGE,
  LIVE_RADIO_PAGE,
  LIVE_TV_PAGE,
  TOPIC_PAGE,
  TV_PAGE,
  UGC_PAGE,
} from '../pageTypes';

process.env.BFF_PATH = 'https://mock-bff-path';

describe('constructPageFetchUrl', () => {
  const originalEnvironment = process.env.SIMORGH_APP_ENV;

  afterEach(() => {
    process.env.SIMORGH_APP_ENV = originalEnvironment;
    jest.clearAllMocks();
  });

  it('should add useTipo to the query parameters when set', () => {
    process.env.SIMORGH_APP_ENV = 'test';

    const fetchUrl = constructPageFetchUrl({
      pathname: '/afrique/bbc_afrique_radio/liveradio',
      pageType: LIVE_RADIO_PAGE,
      service: 'afrique',
      useTipo: true,
    });

    expect(fetchUrl?.toString()).toEqual(
      'https://mock-bff-path/?id=bbc_afrique_radio&service=afrique&pageType=liveRadio&useTipo=true&serviceEnv=test',
    );
  });

  it('should set all query parameters correctly on URL', async () => {
    process.env.SIMORGH_APP_ENV = 'live';
    const service = 'ukrainian';
    const pathname = '/ukrainian/topics/c0000000000t';
    const pageType = TOPIC_PAGE;
    const variant = 'ru-UA';
    const page = '2';
    const isAmp = true;
    const country = 'ua';

    const fetchUrl = constructPageFetchUrl({
      pathname,
      pageType,
      service,
      variant,
      page,
      isAmp,
      country,
    });

    expect(fetchUrl.searchParams.get('id')).toBe('c0000000000t');
    expect(fetchUrl.searchParams.get('page')).toBe('2');
    expect(fetchUrl.searchParams.get('pageType')).toBe('topic');
    expect(fetchUrl.searchParams.get('service')).toBe('ukrainian');
    expect(fetchUrl.searchParams.get('serviceEnv')).toBe('live');
    expect(fetchUrl.searchParams.get('variant')).toBe('ru-UA');
    expect(fetchUrl.searchParams.get('isAmp')).toBe('true');
    expect(fetchUrl.searchParams.get('country')).toBe('ua');
  });

  it('should remove .amp from ID', async () => {
    process.env.SIMORGH_APP_ENV = 'live';
    const service = 'pidgin';
    const pathname = '/pidgin/articles/c0000000000o.amp';
    const pageType = ARTICLE_PAGE;

    const fetchUrl = constructPageFetchUrl({
      pathname,
      pageType,
      service,
    });

    expect(fetchUrl.toString()).toBe(
      'https://mock-bff-path/?id=c0000000000o&service=pidgin&pageType=article&serviceEnv=live',
    );
  });

  it.each`
    pageType           | serviceOverride | variant    | environment | pathname                                                       | expected
    ${AV_EMBEDS}       | ${null}         | ${null}    | ${'local'}  | ${'/ukrainian/av-embeds/c0000000000o'}                         | ${'http://localhost/api/local/ukrainian/av-embeds/c0000000000o'}
    ${AV_EMBEDS}       | ${null}         | ${null}    | ${'test'}   | ${'/ukrainian/av-embeds/c0000000000o'}                         | ${'https://mock-bff-path/?id=ukrainian%2Fc0000000000o&service=ukrainian&pageType=avEmbeds&serviceEnv=test'}
    ${AV_EMBEDS}       | ${null}         | ${null}    | ${'live'}   | ${'/ukrainian/av-embeds/c0000000000o'}                         | ${'https://mock-bff-path/?id=ukrainian%2Fc0000000000o&service=ukrainian&pageType=avEmbeds&serviceEnv=live'}
    ${AV_EMBEDS}       | ${'serbian'}    | ${'cyr'}   | ${'local'}  | ${'/serbian/cyr/av-embeds/c0000000000o'}                       | ${'http://localhost/api/local/serbian/av-embeds/cyr/c0000000000o'}
    ${AV_EMBEDS}       | ${'serbian'}    | ${'cyr'}   | ${'test'}   | ${'/serbian/cyr/av-embeds/c0000000000o'}                       | ${'https://mock-bff-path/?id=serbian%2Fcyr%2Fc0000000000o&service=serbian&pageType=avEmbeds&variant=cyr&serviceEnv=test'}
    ${AV_EMBEDS}       | ${'serbian'}    | ${'cyr'}   | ${'live'}   | ${'/serbian/cyr/av-embeds/c0000000000o'}                       | ${'https://mock-bff-path/?id=serbian%2Fcyr%2Fc0000000000o&service=serbian&pageType=avEmbeds&variant=cyr&serviceEnv=live'}
    ${AV_EMBEDS}       | ${'thai'}       | ${null}    | ${'test'}   | ${'/ws/av-embeds/cps/thai/international-55160422/p0908t9z/th'} | ${'https://mock-bff-path/?id=thai%2Finternational-55160422&service=thai&pageType=avEmbeds&serviceEnv=test'}
    ${AV_EMBEDS}       | ${'thai'}       | ${null}    | ${'live'}   | ${'/ws/av-embeds/cps/thai/international-55160422/p0908t9z/th'} | ${'https://mock-bff-path/?id=thai%2Finternational-55160422&service=thai&pageType=avEmbeds&serviceEnv=live'}
    ${AV_EMBEDS}       | ${'ws'}         | ${null}    | ${'local'}  | ${'/ws/av-embeds/c0000000000o'}                                | ${'http://localhost/api/local/ws/av-embeds/c0000000000o'}
    ${AV_EMBEDS}       | ${'ws'}         | ${null}    | ${'test'}   | ${'/ws/av-embeds/c0000000000o'}                                | ${'https://mock-bff-path/?id=c0000000000o&service=ws&pageType=avEmbeds&serviceEnv=test'}
    ${AV_EMBEDS}       | ${'ws'}         | ${null}    | ${'live'}   | ${'/ws/av-embeds/c0000000000o'}                                | ${'https://mock-bff-path/?id=c0000000000o&service=ws&pageType=avEmbeds&serviceEnv=live'}
    ${ARTICLE_PAGE}    | ${null}         | ${null}    | ${'local'}  | ${'/ukrainian/articles/c0000000000o'}                          | ${'http://localhost/api/local/ukrainian/articles/c0000000000o'}
    ${ARTICLE_PAGE}    | ${null}         | ${null}    | ${'test'}   | ${'/ukrainian/articles/c0000000000o'}                          | ${'https://mock-bff-path/?id=c0000000000o&service=ukrainian&pageType=article&serviceEnv=test'}
    ${ARTICLE_PAGE}    | ${null}         | ${null}    | ${'live'}   | ${'/ukrainian/articles/c0000000000o'}                          | ${'https://mock-bff-path/?id=c0000000000o&service=ukrainian&pageType=article&serviceEnv=live'}
    ${ARTICLE_PAGE}    | ${null}         | ${'ru-UA'} | ${'local'}  | ${'/ukrainian/articles/c0000000000o'}                          | ${'http://localhost/api/local/ukrainian/articles/c0000000000o/ru-UA'}
    ${ARTICLE_PAGE}    | ${null}         | ${'ru-UA'} | ${'test'}   | ${'/ukrainian/articles/c0000000000o'}                          | ${'https://mock-bff-path/?id=c0000000000o&service=ukrainian&pageType=article&variant=ru-UA&serviceEnv=test'}
    ${ARTICLE_PAGE}    | ${null}         | ${'ru-UA'} | ${'live'}   | ${'/ukrainian/articles/c0000000000o'}                          | ${'https://mock-bff-path/?id=c0000000000o&service=ukrainian&pageType=article&variant=ru-UA&serviceEnv=live'}
    ${ARTICLE_PAGE}    | ${null}         | ${'ru-UA'} | ${'local'}  | ${'/ukrainian/articles/c00000000000o'}                         | ${'http://localhost/api/local/ukrainian/articles/c00000000000o/ru-UA'}
    ${ARTICLE_PAGE}    | ${null}         | ${'ru-UA'} | ${'test'}   | ${'/ukrainian/articles/c00000000000o'}                         | ${'https://mock-bff-path/?id=c00000000000o&service=ukrainian&pageType=article&variant=ru-UA&serviceEnv=test'}
    ${ARTICLE_PAGE}    | ${null}         | ${'ru-UA'} | ${'live'}   | ${'/ukrainian/articles/c00000000000o'}                         | ${'https://mock-bff-path/?id=c00000000000o&service=ukrainian&pageType=article&variant=ru-UA&serviceEnv=live'}
    ${ARTICLE_PAGE}    | ${'kyrgyz'}     | ${null}    | ${'test'}   | ${'/kyrgyz/world-68767501'}                                    | ${'https://mock-bff-path/?id=kyrgyz%2Fworld-68767501&service=kyrgyz&pageType=article&serviceEnv=test'}
    ${ARTICLE_PAGE}    | ${'kyrgyz'}     | ${null}    | ${'live'}   | ${'/kyrgyz/world-68767501'}                                    | ${'https://mock-bff-path/?id=kyrgyz%2Fworld-68767501&service=kyrgyz&pageType=article&serviceEnv=live'}
    ${ARTICLE_PAGE}    | ${'hausa'}      | ${null}    | ${'local'}  | ${'/hausa/news/2010/10/101020_majalisa_shugabankasa'}          | ${'http://localhost/api/local/hausa/legacyAssets/news/2010/10/101020_majalisa_shugabankasa'}
    ${ARTICLE_PAGE}    | ${'hausa'}      | ${null}    | ${'test'}   | ${'/hausa/news/2010/10/101020_majalisa_shugabankasa'}          | ${'https://mock-bff-path/?id=hausa%2Fnews%2F2010%2F10%2F101020_majalisa_shugabankasa&service=hausa&pageType=article&serviceEnv=test'}
    ${ARTICLE_PAGE}    | ${'hausa'}      | ${null}    | ${'live'}   | ${'/hausa/news/2010/10/101020_majalisa_shugabankasa'}          | ${'https://mock-bff-path/?id=hausa%2Fnews%2F2010%2F10%2F101020_majalisa_shugabankasa&service=hausa&pageType=article&serviceEnv=live'}
    ${ARTICLE_PAGE}    | ${'cymrufyw'}   | ${null}    | ${'live'}   | ${'/cymrufyw/erthyglau/c0000000000o'}                          | ${'https://mock-bff-path/?id=c0000000000o&service=cymrufyw&pageType=article&serviceEnv=live'}
    ${ARTICLE_PAGE}    | ${'gujarati'}   | ${null}    | ${'local'}  | ${'/gujarati/watch/c0000000000o'}                              | ${'http://localhost/api/local/gujarati/articles/c0000000000o'}
    ${ARTICLE_PAGE}    | ${'tamil'}      | ${null}    | ${'local'}  | ${'/tamil/listen/c0000000000o'}                                | ${'http://localhost/api/local/tamil/articles/c0000000000o'}
    ${CPS_ASSET}       | ${null}         | ${null}    | ${'local'}  | ${'/ukrainian/23263889'}                                       | ${'http://localhost/api/local/ukrainian/23263889'}
    ${CPS_ASSET}       | ${null}         | ${null}    | ${'test'}   | ${'/ukrainian/23263889'}                                       | ${'https://mock-bff-path/?id=ukrainian%2F23263889&service=ukrainian&pageType=cpsAsset&serviceEnv=test'}
    ${CPS_ASSET}       | ${null}         | ${null}    | ${'live'}   | ${'/ukrainian/23263889'}                                       | ${'https://mock-bff-path/?id=ukrainian%2F23263889&service=ukrainian&pageType=cpsAsset&serviceEnv=live'}
    ${CPS_ASSET}       | ${null}         | ${null}    | ${'local'}  | ${'/ukrainian'}                                                | ${'http://localhost/api/local/ukrainian'}
    ${CPS_ASSET}       | ${'serbian'}    | ${'cyr'}   | ${'local'}  | ${'/serbian/cyr'}                                              | ${'http://localhost/api/local/serbian/cyr'}
    ${HOME_PAGE}       | ${null}         | ${null}    | ${'test'}   | ${'c0000000000t'}                                              | ${'https://mock-bff-path/?id=ukrainian&service=ukrainian&pageType=home&serviceEnv=test'}
    ${HOME_PAGE}       | ${null}         | ${null}    | ${'live'}   | ${'c0000000000t'}                                              | ${'https://mock-bff-path/?id=ukrainian&service=ukrainian&pageType=home&serviceEnv=live'}
    ${LIVE_PAGE}       | ${null}         | ${null}    | ${'local'}  | ${'c0000000000t'}                                              | ${'http://localhost/api/local/ukrainian/live/c0000000000t'}
    ${LIVE_PAGE}       | ${null}         | ${null}    | ${'local'}  | ${'c0000000000t.lite'}                                         | ${'http://localhost/api/local/ukrainian/live/c0000000000t'}
    ${LIVE_PAGE}       | ${'serbian'}    | ${'cyr'}   | ${'local'}  | ${'c0000000000t'}                                              | ${'http://localhost/api/local/serbian/live/c0000000000t/cyr'}
    ${LIVE_PAGE}       | ${'serbian'}    | ${'cyr'}   | ${'local'}  | ${'c0000000000t.lite'}                                         | ${'http://localhost/api/local/serbian/live/c0000000000t/cyr'}
    ${LIVE_PAGE}       | ${null}         | ${null}    | ${'test'}   | ${'c0000000000t'}                                              | ${'https://mock-bff-path/?id=c0000000000t&service=ukrainian&pageType=live&serviceEnv=test'}
    ${LIVE_PAGE}       | ${'zhongwen'}   | ${'trad'}  | ${'test'}   | ${'c0000000000t'}                                              | ${'https://mock-bff-path/?id=c0000000000t&service=zhongwen&pageType=live&variant=trad&serviceEnv=test'}
    ${LIVE_PAGE}       | ${null}         | ${null}    | ${'live'}   | ${'c0000000000t'}                                              | ${'https://mock-bff-path/?id=c0000000000t&service=ukrainian&pageType=live&serviceEnv=live'}
    ${LIVE_PAGE}       | ${'serbian'}    | ${'cyr'}   | ${'live'}   | ${'c0000000000t'}                                              | ${'https://mock-bff-path/?id=c0000000000t&service=serbian&pageType=live&variant=cyr&serviceEnv=live'}
    ${LIVE_PAGE}       | ${'arabic'}     | ${null}    | ${'local'}  | ${'67574192'}                                                  | ${'http://localhost/api/local/arabic/live/67574192'}
    ${LIVE_PAGE}       | ${'arabic'}     | ${null}    | ${'local'}  | ${'67574192.lite'}                                             | ${'http://localhost/api/local/arabic/live/67574192'}
    ${LIVE_PAGE}       | ${'zhongwen'}   | ${'trad'}  | ${'local'}  | ${'uk-69168527'}                                               | ${'http://localhost/api/local/zhongwen/live/uk-69168527/trad'}
    ${LIVE_PAGE}       | ${'zhongwen'}   | ${'trad'}  | ${'local'}  | ${'uk-69168527.lite'}                                          | ${'http://localhost/api/local/zhongwen/live/uk-69168527/trad'}
    ${LIVE_PAGE}       | ${'arabic'}     | ${null}    | ${'test'}   | ${'67574192'}                                                  | ${'https://mock-bff-path/?id=%2Farabic%2Flive%2F67574192&service=arabic&pageType=live&serviceEnv=test'}
    ${LIVE_PAGE}       | ${'serbian'}    | ${'lat'}   | ${'test'}   | ${'media-23179005'}                                            | ${'https://mock-bff-path/?id=%2Fserbian%2Flat%2Flive%2Fmedia-23179005&service=serbian&pageType=live&variant=lat&serviceEnv=test'}
    ${LIVE_PAGE}       | ${'arabic'}     | ${null}    | ${'live'}   | ${'67574192'}                                                  | ${'https://mock-bff-path/?id=%2Farabic%2Flive%2F67574192&service=arabic&pageType=live&serviceEnv=live'}
    ${LIVE_PAGE}       | ${'zhongwen'}   | ${'trad'}  | ${'live'}   | ${'uk-69168527'}                                               | ${'https://mock-bff-path/?id=%2Fzhongwen%2Ftrad%2Flive%2Fuk-69168527&service=zhongwen&pageType=live&variant=trad&serviceEnv=live'}
    ${TOPIC_PAGE}      | ${null}         | ${null}    | ${'local'}  | ${'/ukrainian/topics/c0000000000t'}                            | ${'http://localhost/api/local/ukrainian/topics/c0000000000t'}
    ${TOPIC_PAGE}      | ${null}         | ${null}    | ${'test'}   | ${'/ukrainian/topics/c0000000000t'}                            | ${'https://mock-bff-path/?id=c0000000000t&service=ukrainian&pageType=topic&serviceEnv=test'}
    ${TOPIC_PAGE}      | ${null}         | ${null}    | ${'live'}   | ${'/ukrainian/topics/c0000000000t'}                            | ${'https://mock-bff-path/?id=c0000000000t&service=ukrainian&pageType=topic&serviceEnv=live'}
    ${TOPIC_PAGE}      | ${null}         | ${'ru-UA'} | ${'local'}  | ${'/ukrainian/topics/c0000000000t'}                            | ${'http://localhost/api/local/ukrainian/topics/c0000000000t/ru-UA'}
    ${TOPIC_PAGE}      | ${null}         | ${'ru-UA'} | ${'test'}   | ${'/ukrainian/topics/c0000000000t'}                            | ${'https://mock-bff-path/?id=c0000000000t&service=ukrainian&pageType=topic&variant=ru-UA&serviceEnv=test'}
    ${TOPIC_PAGE}      | ${null}         | ${'ru-UA'} | ${'live'}   | ${'/ukrainian/topics/c0000000000t'}                            | ${'https://mock-bff-path/?id=c0000000000t&service=ukrainian&pageType=topic&variant=ru-UA&serviceEnv=live'}
    ${TOPIC_PAGE}      | ${'persian'}    | ${null}    | ${'local'}  | ${'/persian/topics/c0000000000t'}                              | ${'http://localhost/api/local/persian/topics/c0000000000t'}
    ${TOPIC_PAGE}      | ${'persian'}    | ${null}    | ${'test'}   | ${'/persian/topics/c0000000000t'}                              | ${'https://mock-bff-path/?id=c0000000000t&service=persian&pageType=topic&serviceEnv=test'}
    ${TOPIC_PAGE}      | ${'persian'}    | ${null}    | ${'live'}   | ${'/persian/topics/c0000000000t'}                              | ${'https://mock-bff-path/?id=c0000000000t&service=persian&pageType=topic&serviceEnv=live'}
    ${TOPIC_PAGE}      | ${'persian'}    | ${null}    | ${'local'}  | ${'/persian/topics/c00000000000t'}                             | ${'http://localhost/api/local/persian/topics/c00000000000t'}
    ${TOPIC_PAGE}      | ${'persian'}    | ${null}    | ${'test'}   | ${'/persian/topics/c00000000000t'}                             | ${'https://mock-bff-path/?id=c00000000000t&service=persian&pageType=topic&serviceEnv=test'}
    ${TOPIC_PAGE}      | ${'persian'}    | ${null}    | ${'live'}   | ${'/persian/topics/c00000000000t'}                             | ${'https://mock-bff-path/?id=c00000000000t&service=persian&pageType=topic&serviceEnv=live'}
    ${TOPIC_PAGE}      | ${'zhongwen'}   | ${'trad'}  | ${'local'}  | ${'/zhongwen/topics/cpydz21p02et/trad'}                        | ${'http://localhost/api/local/zhongwen/topics/cpydz21p02et/trad'}
    ${TOPIC_PAGE}      | ${'zhongwen'}   | ${'simp'}  | ${'local'}  | ${'/zhongwen/topics/c4vmr03pyn6t/simp'}                        | ${'http://localhost/api/local/zhongwen/topics/c4vmr03pyn6t/simp'}
    ${TOPIC_PAGE}      | ${'zhongwen'}   | ${'trad'}  | ${'test'}   | ${'/zhongwen/topics/cpydz21p02et/trad'}                        | ${'https://mock-bff-path/?id=cpydz21p02et&service=zhongwen&pageType=topic&variant=trad&serviceEnv=test'}
    ${TOPIC_PAGE}      | ${'zhongwen'}   | ${'simp'}  | ${'test'}   | ${'/zhongwen/topics/c4vmr03pyn6t/simp'}                        | ${'https://mock-bff-path/?id=c4vmr03pyn6t&service=zhongwen&pageType=topic&variant=simp&serviceEnv=test'}
    ${TOPIC_PAGE}      | ${'zhongwen'}   | ${'trad'}  | ${'live'}   | ${'/zhongwen/topics/cpydz21p02et/trad'}                        | ${'https://mock-bff-path/?id=cpydz21p02et&service=zhongwen&pageType=topic&variant=trad&serviceEnv=live'}
    ${TOPIC_PAGE}      | ${'zhongwen'}   | ${'simp'}  | ${'live'}   | ${'/zhongwen/topics/c4vmr03pyn6t/simp'}                        | ${'https://mock-bff-path/?id=c4vmr03pyn6t&service=zhongwen&pageType=topic&variant=simp&serviceEnv=live'}
    ${UGC_PAGE}        | ${'mundo'}      | ${null}    | ${'local'}  | ${'/u50853489'}                                                | ${'http://localhost/api/local/mundo/send/u50853489'}
    ${TV_PAGE}         | ${'hausa'}      | ${null}    | ${'local'}  | ${'/hausa/bbc_hausa_tv/tv/w172yjj83ptptnj'}                    | ${'http://localhost/api/local/hausa/bbc_hausa_tv/tv/w172yjj83ptptnj'}
    ${TV_PAGE}         | ${'hindi'}      | ${null}    | ${'local'}  | ${'/hindi/bbc_hindi_tv/tv_programmes/w13xttlw'}                | ${'http://localhost/api/local/hindi/bbc_hindi_tv/tv_programmes/w13xttlw'}
    ${TV_PAGE}         | ${'hausa'}      | ${null}    | ${'test'}   | ${'/hausa/bbc_hausa_tv/tv/w172yjj83ptptnj'}                    | ${'https://mock-bff-path/?id=hausa%2Fbbc_hausa_tv%2Ftv%2Fw172yjj83ptptnj&service=hausa&pageType=tv&serviceEnv=test'}
    ${TV_PAGE}         | ${'hindi'}      | ${null}    | ${'test'}   | ${'/hindi/bbc_hindi_tv/tv_programmes/w13xttlw'}                | ${'https://mock-bff-path/?id=hindi%2Fbbc_hindi_tv%2Ftv_programmes%2Fw13xttlw&service=hindi&pageType=tv&serviceEnv=test'}
    ${TV_PAGE}         | ${'hausa'}      | ${null}    | ${'live'}   | ${'/hausa/bbc_hausa_tv/tv/w172yjj83ptptnj'}                    | ${'https://mock-bff-path/?id=hausa%2Fbbc_hausa_tv%2Ftv%2Fw172yjj83ptptnj&service=hausa&pageType=tv&serviceEnv=live'}
    ${TV_PAGE}         | ${'hindi'}      | ${null}    | ${'live'}   | ${'/hindi/bbc_hindi_tv/tv_programmes/w13xttlw'}                | ${'https://mock-bff-path/?id=hindi%2Fbbc_hindi_tv%2Ftv_programmes%2Fw13xttlw&service=hindi&pageType=tv&serviceEnv=live'}
    ${LIVE_RADIO_PAGE} | ${'afrique'}    | ${null}    | ${'local'}  | ${'/afrique/bbc_afrique_radio/liveradio'}                      | ${'http://localhost/api/local/afrique/bbc_afrique_radio/liveradio'}
    ${LIVE_RADIO_PAGE} | ${'afrique'}    | ${null}    | ${'test'}   | ${'/afrique/bbc_afrique_radio/liveradio'}                      | ${'https://mock-bff-path/?id=bbc_afrique_radio&service=afrique&pageType=liveRadio&serviceEnv=test'}
    ${LIVE_RADIO_PAGE} | ${'afrique'}    | ${null}    | ${'live'}   | ${'/afrique/bbc_afrique_radio/liveradio'}                      | ${'https://mock-bff-path/?id=bbc_afrique_radio&service=afrique&pageType=liveRadio&serviceEnv=live'}
    ${LIVE_TV_PAGE}    | ${'dari'}       | ${null}    | ${'local'}  | ${'/dari/watch/bbc_afghan_tv/live'}                            | ${'http://localhost/api/local/dari/watch/bbc_afghan_tv/live'}
    ${LIVE_TV_PAGE}    | ${'dari'}       | ${null}    | ${'test'}   | ${'/dari/watch/bbc_afghan_tv/live'}                            | ${'https://mock-bff-path/?id=bbc_afghan_tv&service=dari&pageType=liveTV&serviceEnv=test'}
    ${LIVE_TV_PAGE}    | ${'dari'}       | ${null}    | ${'live'}   | ${'/dari/watch/bbc_afghan_tv/live'}                            | ${'https://mock-bff-path/?id=bbc_afghan_tv&service=dari&pageType=liveTV&serviceEnv=live'}
    ${TOPIC_PAGE}      | ${'pidgin'}     | ${null}    | ${'test'}   | ${'mostReadTopic'}                                             | ${'https://mock-bff-path/?id=mostReadTopic&service=pidgin&pageType=topic&serviceEnv=test'}
    ${TOPIC_PAGE}      | ${'pidgin'}     | ${null}    | ${'live'}   | ${'mostReadTopic'}                                             | ${'https://mock-bff-path/?id=mostReadTopic&service=pidgin&pageType=topic&serviceEnv=live'}
  `(
    `on $environment environment, should return $expected when path is $pathname, pageType is $pageType, service is $serviceOverride and variant is $variant`,
    ({
      pageType,
      serviceOverride,
      variant,
      environment,
      pathname,
      expected,
    }) => {
      process.env.SIMORGH_APP_ENV = environment;
      const service = serviceOverride || 'ukrainian';

      const fetchUrl = constructPageFetchUrl({
        pathname,
        pageType,
        service,
        variant,
      });

      expect(fetchUrl.toString()).toBe(expected);
    },
  );

  it.each`
    pageType           | service        | pathname                            | expected
    ${LIVE_PAGE}       | ${'ukrainian'} | ${'foo'}                            | ${'Live ID is invalid'}
    ${TOPIC_PAGE}      | ${'ukrainian'} | ${'/ukrainian/topics/foo'}          | ${'Topic ID is invalid'}
    ${TOPIC_PAGE}      | ${'ukrainian'} | ${'/ukrainian/topics/c000000000t'}  | ${'Topic ID is invalid'}
    ${LIVE_RADIO_PAGE} | ${'afrique'}   | ${'/foo'}                           | ${'LiveRadio ID is invalid'}
    ${LIVE_TV_PAGE}    | ${'afrique'}   | ${'/'}                              | ${'LiveTV ID is invalid'}
    ${'foo'}           | ${'ukrainian'} | ${'/ukrainian/topics/c0000000000t'} | ${'Foo ID is invalid'}
  `(
    `should throw a 500 with message $expected, when pageType $pageType asset ID is incorrect with service of $service`,
    ({ pageType, service, pathname, expected }) => {
      expect(() => {
        constructPageFetchUrl({
          pathname,
          pageType,
          service,
        });
      }).toThrow(expected);
    },
  );

  describe('isCpsIdCheck', () => {
    it.each`
      path                               | expected
      ${'/pidgin/12345678'}              | ${true}
      ${'/pidgin/world-12345678'}        | ${true}
      ${'/zhongwen/uk-69168527/trad'}    | ${true}
      ${'/pidgin/live/12345-world_news'} | ${true}
      ${'/pidgin/1234567890'}            | ${true}
      ${'/pidgin'}                       | ${false}
      ${'/pidgin/1234'}                  | ${false}
      ${'/pidgin/12345678!'}             | ${false}
      ${'/pidgin/12345678/'}             | ${false}
      ${'/pidgin/12345678/trad/simp'}    | ${false}
      ${'/pidgin/12345678/c2lemz0vkm8o'} | ${false}
    `('returns $expected for $path', ({ path, expected }) => {
      expect(isCpsIdCheck(path)).toBe(expected);
    });

    it('handles long paths', () => {
      const path = `/pidgin/${'1'.repeat(1000)}!`;
      const start = performance.now();

      expect(isCpsIdCheck(path)).toBe(false);
      expect(performance.now() - start).toBeLessThan(100);
    });
  });

  describe('isOptimoIdCheck', () => {
    it.each`
      pathname                             | expected
      ${'/gujarati/articles/c0000000000o'} | ${true}
      ${'/gujarati/watch/c0000000000o'}    | ${true}
      ${'/tamil/listen/c0000000000o'}      | ${true}
      ${'/dari/watch/bbc_afghan_tv/live'}  | ${false}
      ${'/ukrainian/23263889'}             | ${false}
    `(
      'should return $expected for pathname $pathname',
      ({ pathname, expected }) => {
        expect(isOptimoIdCheck(pathname)).toBe(expected);
      },
    );
  });
});
