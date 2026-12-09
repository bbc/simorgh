import latinWithDiacritics from '../../../components/ThemeProvider/fontScripts/latinWithDiacritics';
import cyrillic from '../../../components/ThemeProvider/fontScripts/cyrillic';
import '#psammead/moment-timezone-include/tz/GMT';
import '#lib/locales/moment/uz';
import '#lib/locales/moment/uz-latn';
import withContext from '../../../contexts/utils/withContext';
import { UzbekConfig } from '../../../models/types/serviceConfig';
import { Direction, Services } from '../../../models/types/global';

const baseServiceConfig = {
  articleAuthor: `https://www.facebook.com/bbcnews`,
  atiAnalyticsAppName: 'news-uzbek',
  atiAnalyticsProducerId: '96',
  atiAnalyticsProducerName: 'UZBEK',
  chartbeatDomain: 'uzbek.bbc.co.uk',
  product: 'BBC News',
  defaultImage:
    'https://static.files.bbci.co.uk/ws/simorgh-assets/public/uzbek/images/metadata/poster-1024x576.png',
  dir: `ltr` as Direction,
  service: 'uzbek' as Services,
  languageName: 'Uzbek',
  twitterCreator: '@bbcuzbek',
  twitterSite: '@bbcuzbek',
  isTrustProjectParticipant: true,
  manifestPath: '/uzbek/manifest.json',
  swPath: '/sw.js',
  radioSchedule: {
    hasRadioSchedule: false,
  },
  showAdPlaceholder: true,
  showRelatedTopics: true,
  timezone: 'GMT',
};

const defaultCyrillicConfig = {
  ...baseServiceConfig,
  weather: {
    title: 'Об-ҳаво',
    defaultLocation: '1512569',
  },

  script: cyrillic,
  articleTimestampPrefix: 'Янгиланди',
  articleTimestampSuffix: '',
  brandName: 'BBC News Özbek',
  datetimeLocale: `uz`,
  externalLinkText: ', ташқи',
  homePageTitle: 'Бош саҳифа',
  lang: 'uz-cyrl',
  locale: 'uz-UZ',
  // valid ISO 639-1 code - this is not the same as lang! see explanation in #3405
  isoLang: 'uz',
  noBylinesPolicy:
    'https://www.bbc.com/uzbek/institutional-50220995#authorexpertise',
  publishingPrinciples: 'https://www.bbc.com/uzbek/institutional-50220995',
  serviceLocalizedName: 'Özbek',
  serviceName: 'Uzbek',
  defaultImageAltText: 'BBC News Özbek',
  defaultCaptionOffscreenText: 'Тагсўз, ',
  audioCaptionOffscreenText: 'Аудио тагсўзи, ',
  videoCaptionOffscreenText: 'Видео тагсўзи, ',
  imageCaptionOffscreenText: 'Сурат тагсўзи, ',
  imageCopyrightOffscreenText: 'Сурат манбаси, ',
  podcastPromo: {
    title: 'WhatsApp канали рекламаси',
    brandTitle: 'Бизни WhatsApp да ҳам кузатинг',
    brandDescription: `BBC News Özbek контенти энди Сизнинг WhatsApp да`,
    image: {
      src: 'https://ichef.bbc.co.uk/images/ic/$recipe/p0nytqnd.png',
      alt: `BBC News Özbek Obuna böling!`,
    },
    linkLabel: {
      text: 'Аъзо бўлиш учун бу ерга босинг',
      href: 'https://www.whatsapp.com/channel/0029Vb6cFgKHAdNMsH1hKy2H',
    },
  },
  translations: {
    and: 'ва',
    readTime: {
      readTimePrefix: 'Ўқилиш вақти',
      long: 'Узун мақола',
      minute: 'дақ',
    },
    pagination: {
      previousPage: 'Олдингиси',
      nextPage: 'Кейингиси',
      pageXOfY: 'саҳифа {x} ...нинг {y}',
      page: 'саҳифа',
    },
    ads: {
      advertisementLabel: 'Реклама',
    },
    seeAll: 'Ҳаммасини кўринг',
    home: 'Бош саҳифа',
    topicDiscovery: {
      heading: 'Кўпроқ кашф қилинг',
      moreAboutTopic: '{topic} ҳақида кӯпроқ',
      fetchErrorMessage: 'Юклаб бўлмади. Илтимос, яна уриниб кўринг',
    },
    googlePreferredSource: {
      linkText: 'Google’да афзал манба сифатида қўшиш',
    },
    currentPage: 'Жорий саҳифа',
    skipLinkText: 'Саҳифага ўтиш',
    skipContent: {
      text: '%title% ни ўтказиб, давом этинг',
      endTextVisuallyHidden: '%title% охири',
    },
    relatedContent: 'Мавзуга алоқадор',
    relatedTopics: 'Алоқадор мавзулар',
    showMore: 'Кўпроқ кўрсатиш',
    moreOnThis: '',
    navMenuText: 'Бўлимлар',
    liteSite: {
      onboardingMessage:
        'Сиз ушбу сайтнинг камроқ интернет сарфлайдиган, фақат матндан иборат версиясини кўрмоқдасиз. Барча суратлар ва видеоларни ўз ичига олган сайтнинг асосий версиясини кўринг.',
      toMainSite: 'Мени сайтнинг асосий версиясига олиб боринг',
      informationPage: 'Интернет тежамкор ушбу версия ҳақида батафсил маълумот',
      informationPageLink:
        'https://www.bbc.com/uzbek/articles/crel1q4jrz9o/cyr',
      dataSaving: 'Фақат матнли версия',
      articleDataSavingLinkText: 'Фақат матнли версия',
    },
    mediaAssetPage: {
      mediaPlayer: 'Медиа плейер',
      audioPlayer: 'Аудио плейер',
      videoPlayer: 'Видео плейер',
    },
    liveExperiencePage: {
      liveLabel: 'Жонли',
      liveCoverage: 'Жонли ёритиш',
      breaking: 'Шошилинч',
      postedAt: '...да чоп этилган',
      summary: 'Қисқача',
      shareButtonText: 'Баҳам кўринг',
      refreshButtonText: 'Охирги пост',
      visuallyHiddenButtonText: 'Янги пост мавжуд',
    },
    downloads: {
      instructions: 'You can download and view today’s news.',
      title: 'File Download',
    },
    gist: 'Хулоса',
    error: {
      404: {
        statusCode: '404',
        title: 'Саҳифа топилмади',
        message:
          'Узр, сизни қидираётган саҳифангизга олиб боролмаяпмиз. Марҳамат қилиб мана бу йўлларини кўринг:',
        solutions: [
          'url манзилини яна бир бор текшириб кўринг',
          'Браузерингиздаги "янгилаш" тугмасини босинг',
          'Ушбу саҳифани Би-би-сининг қидирув панелидан излаб кўринг',
        ],
        callToActionFirst: 'Бунга муқобил ',
        callToActionLinkText: 'BBC News Özbek',
        callToActionLast: ' бош саҳифасига киринг',
        callToActionLinkUrl: 'https://www.bbc.com/uzbek',
      },
      500: {
        statusCode: '500',
        title: 'Ички сервердаги хатолик',
        message:
          'Узр, ҳозирги пайтда сизни қидираётган саҳифангизга олиб боролмаяпмиз. Марҳамат қилиб мана бу йўлларини кўринг:',
        solutions: [
          'Браузерингиздаги "янгилаш" тугмасини босинг',
          'Яна бироз фурсатдан кейин ҳаракат қилиб кўринг',
        ],
        callToActionFirst: 'Бунга муқобил ',
        callToActionLinkText: 'BBC News Özbek',
        callToActionLast: ' бош саҳифасига киринг',
        callToActionLinkUrl: 'https://www.bbc.com/uzbek',
      },
    },
    consentBanner: {
      privacy: {
        title:
          'Биз шахсий ҳаёт махфийлиги ва Куки(Cookies)га оид сиёсатимизни янгиладик',
        description: {
          uk: {
            first:
              'Биз шахсий ҳаёт махфийлиги ва Куки(Cookie)га оид сиёсатимизга айрим муҳим ўзгаришларни киритдик. Ва бу нарса сиз ва сизнинг маълумотингиз учун нимани англатиши ҳақида сизни бохабар этиш истагидамиз.',
            linkText: null,
            last: null,
            linkUrl: null,
          },
          international: {
            first:
              'Биз шахсий ҳаёт махфийлиги ва Куки(Cookie)га оид сиёсатимизга айрим муҳим ўзгаришларни киритдик. Ва бу нарса сиз ва сизнинг маълумотингиз учун нимани англатиши ҳақида сизни бохабар этиш истагидамиз.',
            linkText: null,
            last: null,
            linkUrl: null,
          },
        },
        accept: 'Маъқул',
        reject: 'Нималар ўзгарди?',
        rejectUrl: 'https://www.bbc.com/usingthebbc/privacy-policy/',
      },
      cookie: {
        amp: {
          accept: 'Дата тўплаш учун рухсат беринг ва давом этинг',
          reject: 'Дата тўплашни рад этинг ва давом этинг',
          initial: {
            title: 'AMP учун дата йиғишга рухсат берасизми?',
            description: {
              first: 'Биз ва бизнинг ҳамкорларимиз ',
              linkText: 'кукисга',
              last: ', сингари технологиядан фойдаланамиз ва уларни сизга янада яхшироқ онлайн маҳсулот тақдим этиш, контентни ва ҳамда сизга кўрсатилаётган рекламани айнан сизга мослаш мақсадида тўплаймиз. Агар рози бўлсангиз, марҳамат қилиб буни бизга маълум қилинг!',
              linkUrl:
                'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
            },
            manage: 'Танловларимни бошқаринг',
          },
          manage: {
            title: 'AMP саҳифаларида розилик танловларини ўзгартириш',
            description: {
              para1:
                'Бу танловлар фақат AMP саҳифалари учун. AMP бўлмаган бошқа BBC саҳифиларига кирсангиз, сиз бу танловларни қайта ўрнатишингиз керак бўлади.',
              para2:
                'Енгил очиладиган бу саҳифа Google AMP технологияси билан яратилган',
              heading2: 'Шарт бўлган дата тўплаш',
              para3:
                'Веб саҳифамиз ишлаши учун биз сиз ҳақингизда чекланган маълумотларни сизнинг розилигингиз сақлаб қоламиз.',
              para4: {
                text: 'Сизнинг қурилмангизда веб саҳифамиз яхши ишлаши учун қандай муҳим маълумотлар сақланиши ҳақида кўпроқ маълумот',
                url: 'https://www.bbc.com/usingthebbc/cookies/strictly-necessary-cookies/',
              },
              para5:
                'Биз сизнинг розилигингиз ва танловингиз маълумотларини ички хотирада сақлаймиз',
              heading3: 'Қўшимча, мажбурий бўлмаган дата тўплаш',
              para6:
                'Сиз AMP саҳифаларда дата тўплашга рози ва айни дамда Буюк Британия ташқарисида бўлсангиз биз рекламаларни сизга қанчалар алоқаси бор ёки йўқлигига қараб танлаб, тақдим қиламиз.',
              para7: {
                text: 'BBC ва реклама ҳамкорларимиз рекламаларни шахсийлаштиришга доир кўпроқ маълумот',
                url: 'https://www.bbc.com/usingthebbc/cookies/how-does-the-bbc-use-cookies-for-advertising/',
              },
              para8:
                'Сизга мосланган рекламаларни қабул қилишни истамасангиз, марҳамат қилиб пастдаги "Дата тўплашни рад қилинг ва давом этинг" деган танловни босинг. Унутманг, сиз барибир рекламани кўрасиз, аммо у сиз учун мослаштирилмаган бўлади.',
              para9:
                'Сиз бу шартларни "Реклама танловлари/менинг маълумотларимни сотманг" деган бўлимда исталган вақтда ўзгартиришингиз мумкин.',
            },
          },
        },
        canonical: {
          title: 'Кукис(Cookies)га рози эканингизни билдиринг',
          description: {
            uk: {
              first: 'Биз ',
              linkText: 'кукидан',
              last: ' сизга янада яхшироқ онлайн имконият бериш мақсадида фойдаланамиз. Марҳамат қилиб ушбу барча кукиларга розилигингизни билдиринг.',
              linkUrl:
                'https://www.bbc.co.uk/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
            },
            international: {
              first: 'Биз ',
              linkText: 'кукидан',
              last: ' сизга янада яхшироқ онлайн имконият бериш мақсадида фойдаланамиз. Марҳамат қилиб ушбу барча кукиларга розилигингизни билдиринг.',
              linkUrl:
                'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
            },
          },
          accept: 'Ҳа, мен розиман',
          reject: 'Йўқ, мени ўзгартириш саҳифасига етакланг',
          rejectUrl:
            'https://www.bbc.com/usingthebbc/cookies/how-can-i-change-my-bbc-cookie-settings/',
        },
      },
    },
    media: {
      noJs: 'Мултимедиа ўйнаш бу қурилмада дастакланмайди',
      contentExpired: 'Бу контентни ортиқ тинглаб/томоша қилиб бўлмайди.',
      contentNotYetAvailable:
        'Бу контент ҳали тинглаш/томоша қилишга тайёр эмас.',
      audio: 'Аудио',
      photogallery: 'Фото галерея',
      video: 'Видео',
      bbc_uzbek_radio: {
        title: 'BBC Uzbek Radio Dasturi',
        subtitle: 'O’zbekiston, mintaqa va dunyo yangiliklari O’zbek tilida',
      },
      bbc_uzbek_tv: {
        title: 'Bi-bi-si Özbek - Afğoniston uçun TV dastur',
        subtitle:
          'Dastur haftada 5 kun - duşanbadan juma kuniga qadar Toşkent vaqti bilan soat 18.30 -18.40 da efirga uzatiladi',
      },
      listen: 'Тингланг',
      watch: 'Кўринг',
      listenLive: 'Жонли эфирда тингланг',
      liveLabel: 'ЖОНЛИ ЭФИР',
      nextLabel: 'NEXT',
      previousRadioShow: 'Аввалги радио дастур',
      nextRadioShow: 'Кейинги радио дастур',
      duration: 'Давомийлиги',
      recentEpisodes: 'Олдинги дастурлар',
      closeVideo: 'Чиқиш',
      endOfContentClose: 'Бу контентнинг охири. Чиқиш',
    },
    socialEmbed: {
      caption: {
        textPrefixVisuallyHidden: 'Видео тагсўзи, ',
        text: 'Огоҳлантириш:Учинчи манба материалида реклама бўлиши мумкин',
        articleText:
          'Огоҳлантириш: Би-би-си ташқи саҳифалардаги контент учун масъул эмас',
        articleAdditionalText:
          '%provider_name% бу контентда реклама бўлиши мумкин',
      },
      fallback: {
        text: 'Бу материалга кириш имконсиз',
        linkText: 'Кўпроқ кўринг %provider_name%',
        linkTextSuffixVisuallyHidden: ', ташқи',
        warningText: 'Би-би-си ташқи сайтлар мазмуни учун масъул эмас.',
      },
      skipLink: {
        text: 'Ўтказиб юборинг %provider_name% пост ',
        endTextVisuallyHidden: 'Охири %provider_name% пост',
      },
      consentBanner: {
        heading: `[social_media_site] контентига рухсат бериш`,
        body: `Айни мақолада [social_media_site] томонидан тақдим қилинган контент мавжуд. Биз бу контент юкланмасидан аввал сизнинг розилигингизни сўраймиз, чунки улар куки ва бошқа технологиялардан фойдаланган бўлиши мумкин. Сиз   [social_media_site] [link] ҳаволасида кукиларга доир  [/link] ва шахсий маълумотларга  оид қоидалар ҳақида аввал ўқиб,  кейин қабул қилишга рози бўлишингиз  мумкин. Кўриш учун “қабул қилиш ва давом этиш”ни танланг.`,
        button: 'Қабул қилинг ва давом этинг',
      },
    },
    include: {
      errorMessage:
        'Sorry, we can’t display this part of the story on this lightweight mobile page.',
      linkText: 'View the full version of the page to see all the content.',
    },
    sport: {
      keyEventsTitle: 'Асосий воқеалар',
      matchSummary: 'Ўйин хулосаси',
      assists: 'Ассистлар',
      penalties: 'Пенальти',
      ht: 'Биринчи тайм якунланди',
      ft: 'Ўйин тугади',
      et: 'Қўшимча вақт',
      afterExtraTime: 'Қўшимча вақтдан кейин',
      penaltyAbbreviation: 'пен',
      ownGoal: 'ўз дарвозасига гол',
      versus: 'қарши',
      kickOff: 'бошланиш',
      timeToBeConfirmed: 'Вақт тасдиқланади',
      teamToBeConfirmed: 'Жамоа тасдиқланади',
      afterFullTime: 'тўлиқ вақтдан кейин',
      atFullTime: 'тўлиқ вақтда',
      onPenalties: 'пенальтида',
      onAggregate: 'умумий ҳисобда',
      win: 'ютади',
      winOnPenalties: {
        prefix: 'пенальтида',
        suffix: 'билан ғалаба қозонади',
      },
      worldCupTeamNames: {
        algeria: 'Жазоир',
        argentina: 'Аргентина',
        australia: 'Австралия',
        austria: 'Австрия',
        belgium: 'Бельгия',
        'bosnia-herzegovina': 'Босния ва Герцеговина',
        brazil: 'Бразилия',
        canada: 'Канада',
        'cape-verde': 'Кабо-Верде',
        colombia: 'Колумбия',
        croatia: 'Хорватия',
        curacao: 'Кюрасао',
        'czech-republic': 'Чехия Республикаси',
        'dr-congo': 'Конго Демократик Республикаси',
        ecuador: 'Эквадор',
        egypt: 'Миср',
        england: 'Англия',
        france: 'Франция',
        germany: 'Германия',
        ghana: 'Гана',
        haiti: 'Гаити',
        iran: 'Эрон',
        iraq: 'Ироқ',
        'ivory-coast': 'Кот-д’Ивуар Республикаси',
        japan: 'Япония',
        jordan: 'Иордания',
        mexico: 'Мексика',
        morocco: 'Марокаш',
        netherlands: 'Нидерландия',
        'new-zealand': 'Янги Зеландия',
        norway: 'Норвегия',
        panama: 'Панама',
        paraguay: 'Парагвай',
        portugal: 'Португалия',
        qatar: 'Қатар',
        'saudi-arabia': 'Саудия Арабистони',
        scotland: 'Шотландия',
        senegal: 'Сенегал',
        'south-africa': 'ЖАР',
        'south-korea': 'Жанубий Корея',
        spain: 'Испания',
        sweden: 'Швеция',
        switzerland: 'Швейцария',
        tunisia: 'Тунис',
        turkey: 'Туркия',
        uruguay: 'Уругвай',
        usa: 'АҚШ',
        uzbekistan: 'Ўзбекистон',
      },
      tournaments: {
        fifaWorldCup: 'Жаҳон чемпионати',
      },
      stages: {
        groupStage: 'Гуруҳ босқичи',
        last32: '1/16 финал',
        last16: '1/8 финал',
        quarterFinals: 'Чорак финал',
        semiFinals: 'Ярим финал',
        final: 'Финал',
        thirdPlaceFinal: 'Учинчи ўрин учун баҳс',
      },
    },
    topStoriesTitle: 'Бош мақола',
    featuresAnalysisTitle: 'Муҳаррир танлови',
    latestMediaTitle: 'Сўнгги',
  },
  mostRead: {
    header: 'Оммабоп мақолалар',
    lastUpdated: 'Сўнгги янгиланиш:',
    numberOfItems: 5,
    hasMostRead: true,
  },
  recommendations: {
    header: 'Энг кўп ўқилган',
    skipLink: {
      text: 'Skip %title% and continue reading',
      endTextVisuallyHidden: 'End of %title%',
    },
  },
  footer: {
    trustProjectLink: {
      href: 'https://www.bbc.com/uzbek/institutional-50220995',
      text: 'Нега сиз Би-би-сига ишонишингиз мумкин?',
    },
    externalLink: {
      href: 'https://www.bbc.com/editorialguidelines/guidance/links-and-feeds',
      text: 'Ташқи линкларга бизнинг ёндашувимиз қандайлиги ҳақида маълумотга эга бўлинг',
    },
    links: [
      {
        href: 'https://www.bbc.com/uzbek/institutional-36824297',
        text: 'Фойдаланиш шартлари',
      },
      {
        href: 'https://www.bbc.com/uzbek/articles/cgmgv0ek2w8o/cyr',
        text: 'ББC ҳақида',
      },
      {
        href: 'https://www.bbc.com/usingthebbc/privacy/',
        text: 'Шахсий ҳаёт махфийлиги сиёсати',
      },
      {
        href: 'https://www.bbc.com/usingthebbc/cookies/',
        text: 'Куки(Cookies)',
      },
      {
        href: 'https://www.bbc.co.uk/uzbek/send/u50853929',
        text: "'Bi-bi-si bilan bolaninğ",
      },
      {
        href: 'https://www.bbc.com/ws/languages',
        text: 'BBC News бошқа тилларда',
      },
      {
        id: 'COOKIE_SETTINGS',
        href: '#',
        text: 'Do not share or sell my info',
        lang: 'en-GB',
      },
    ],
    copyrightText: 'BBC. Би-би-си ташқи сайтлар мазмуни учун масъул эмас.',
  },
  navigation: [
    {
      title: 'Бош саҳифа',
      url: '/uzbek',
    },
  ],
};

export const service: UzbekConfig = {
  default: defaultCyrillicConfig,
  cyr: {
    ...defaultCyrillicConfig,
    scriptLink: {
      text: 'Özb',
      variant: 'lat',
    },
  },
  lat: {
    ...baseServiceConfig,
    weather: {
      title: 'Ob-havo',
      defaultLocation: '1512569',
    },
    script: latinWithDiacritics,
    articleTimestampPrefix: 'Yangilandi',
    articleTimestampSuffix: '',
    brandName: 'BBC News Özbek',
    datetimeLocale: `uz-latn`,
    externalLinkText: ', taşqi',
    homePageTitle: 'Boş sahifa',
    lang: 'uz-latn',
    locale: 'uz-UZ',
    // valid ISO 639-1 code - this is not the same as lang! see explanation in #3405
    isoLang: 'uz',
    noBylinesPolicy:
      'https://www.bbc.com/uzbek/institutional-50220995#authorexpertise',
    publishingPrinciples: 'https://www.bbc.com/uzbek/institutional-50220995',
    serviceLocalizedName: 'Özbek',
    serviceName: 'Uzbek',
    defaultImageAltText: 'BBC News Özbek',
    defaultCaptionOffscreenText: 'Tagsöz, ',
    audioCaptionOffscreenText: 'Audio tagsözi, ',
    videoCaptionOffscreenText: 'Video tagsözi, ',
    imageCaptionOffscreenText: 'Surat tagsözi, ',
    imageCopyrightOffscreenText: 'Surat manbasi, ',
    podcastPromo: {
      title: 'WhatsApp kanali reklamasi',
      brandTitle: 'Bizni WhatsApp da ham kuzating',
      brandDescription: `BBC News Özbek kontenti endi Sizning WhatsApp da`,
      image: {
        src: 'https://ichef.bbc.co.uk/images/ic/$recipe/p0nytqnd.png',
        alt: `BBC News Özbek Obuna böling!`,
      },
      linkLabel: {
        text: 'A’zo böliş uçun bu erga bosing',
        href: 'https://www.whatsapp.com/channel/0029Vb6cFgKHAdNMsH1hKy2H',
      },
    },
    translations: {
      and: 'va',
      readTime: {
        readTimePrefix: "O'qiliş vaqti",
        long: 'Uzun maqola',
        minute: 'daq',
      },
      pagination: {
        previousPage: 'Oldingisi',
        nextPage: 'Keyingisi',
        pageXOfY: 'sahifa {x} ...ning {y}',
        page: 'sahifa',
      },
      ads: {
        advertisementLabel: 'Reklama',
      },
      seeAll: 'Hammasini köring',
      home: 'Boş sahifa',
      topicDiscovery: {
        heading: 'Köproq kaşf qiling',
        moreAboutTopic: '{topic} haqida köproq',
        fetchErrorMessage: 'Yuklab bölmadi. Iltimos, yana urinib köring',
      },
      googlePreferredSource: {
        linkText: 'Google’da afzal manba sifatida qöşiş',
      },
      currentPage: 'Joriy sahifa',
      skipLinkText: 'Sahifaga ötiş',
      skipContent: {
        text: '%title% ni ötkazib, davom eting',
        endTextVisuallyHidden: '%title% oxiri',
      },
      relatedContent: 'Mavzuga aloqador',
      relatedTopics: 'Aloqador mavzular',
      showMore: 'Köproq körsatiş',
      navMenuText: 'Bölimlar',
      liteSite: {
        onboardingMessage:
          'Bu saytning kamroq internet sarflaydigan, faqat matndan iborat versiyasini körmoqdasiz. Barça suratlar va videolarni öz içiga olgan saytning asosiy versiyasini köring.',
        toMainSite: 'Meni saytning asosiy versiyasiga olib boring',
        informationPage:
          'Internet tejamkor uşbu versiya haqida batafsil ma’lumot',
        informationPageLink:
          'https://www.bbc.com/uzbek/articles/crel1q4jrz9o/lat',
        dataSaving: 'Faqat matnli versiya',
        articleDataSavingLinkText: 'Faqat matnli versiya',
      },
      mediaAssetPage: {
        mediaPlayer: 'Media pleyer',
        audioPlayer: 'Audio pleyer',
        videoPlayer: 'Video pleyer',
      },
      liveExperiencePage: {
        liveLabel: 'Jonli',
        liveCoverage: 'Jonli yoritiş',
        breaking: 'Şoşilinç',
        postedAt: '...da çop etilgan',
        summary: 'Qisqaça',
        shareButtonText: 'Baham körinг',
        refreshButtonText: 'Oxirgi post',
        visuallyHiddenButtonText: 'Yangi post mavjud',
      },
      downloads: {
        instructions: 'You can download and view today’s news.',
        title: 'File Download',
      },
      gist: 'Xulosa',
      error: {
        404: {
          statusCode: '404',
          title: 'Sahifa topilmadi',
          message:
            'Uzr, sizni qidirayotgan sahifangizga olib borolmayapmiz. Marhamat qilib mana bu yöllarini köring:',
          solutions: [
            'url manzilini yana bir bor tekşirib köring',
            'Brauzeringizdagi "yangilaş" tugmasini bosing',
            'Uşbu sahifani Bi-bi-sining qidiruv panelidan izlab köring',
          ],
          callToActionFirst: 'Bunga muqobil ',
          callToActionLinkText: 'BBC News Özbek',
          callToActionLast: ' boş sahifasiga kiring',
          callToActionLinkUrl: 'https://www.bbc.com/uzbek',
        },
        500: {
          statusCode: '500',
          title: 'Içki serverdagi xatolik',
          message:
            'Uzr, hozirgi paytda sizni qidirayotgan sahifangizga olib borolmayapmiz. Marhamat qilib mana bu yöllarini köring:',
          solutions: [
            'Brauzeringizdagi "yangilaş" tugmasini bosing',
            'Yana biroz fursatdan keyin harakat qilib köring',
          ],
          callToActionFirst: 'Bunga muqobil ',
          callToActionLinkText: 'BBC News Özbek',
          callToActionLast: ' boş sahifasiga kiring',
          callToActionLinkUrl: 'https://www.bbc.com/uzbek',
        },
      },
      consentBanner: {
        privacy: {
          title:
            'Biz şaxsiy hayot maxfiyligi va Kuki(Cookies)ga oid siyosatimizni yangiladik',
          description: {
            uk: {
              first:
                'Biz şaxsiy hayot maxfiyligi va Kuki(Cookie)ga oid siyosatimizga ayrim muhim özgarişlarni kiritdik. Va bu narsa siz va sizning ma’lumotingiz uçun nimani anglatişi haqida sizni boxabar etiş istagidamiz.',
              linkText: null,
              last: null,
              linkUrl: null,
            },
            international: {
              first:
                'Biz şaxsiy hayot maxfiyligi va Kuki(Cookie)ga oid siyosatimizga ayrim muhim özgarişlarni kiritdik. Va bu narsa siz va sizning ma’lumotingiz uçun nimani anglatişi haqida sizni boxabar etiş istagidamiz.',
              linkText: null,
              last: null,
              linkUrl: null,
            },
          },
          accept: 'Ma’qul',
          reject: 'Nimalar özgardi?',
          rejectUrl: 'https://www.bbc.com/usingthebbc/privacy-policy/',
        },
        cookie: {
          amp: {
            accept: 'Data töplaş uçun ruxsat bering va davom eting',
            reject: 'Data töplaşni rad eting va davom eting',
            initial: {
              title: 'AMP uçun data yiğişga ruxsat berasizmi?',
              description: {
                first: 'Biz va bizning hamkorlarimiz ',
                linkText: 'kukisga',
                last: ', singari texnologiyadan foydalanamiz va ularni sizga yanada yaxşiroq onlayn mahsulot taqdim etiş, kontentni va hamda sizga körsatilayotgan reklamani aynan sizga moslaş maqsadida töplaymiz. Agar rozi bölsangiz, marhamat qilib buni bizga ma’lum qiling!',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              manage: 'Tanlovlarimni boşqaring',
            },
            manage: {
              title: 'AMP sahifalarida rozilik tanlovlarini özgartiriş',
              description: {
                para1:
                  'Bu tanlovlar faqat AMP sahifalari uçun. AMP bölmagan boşqa BBC sahifilariga kirsangiz, siz bu tanlovlarni qayta örnatişingiz kerak böladi.',
                para2:
                  'Engil oçiladigan bu sahifa Google AMP texnologiyasi bilan yaratilgan',
                heading2: 'Şart bölgan data töplaş',
                para3:
                  'Veb sahifamiz işlaşi uçun biz siz haqingizda çeklangan ma’lumotlarni sizning roziligingiz saqlab qolamiz.',
                para4: {
                  text: 'Sizning qurilmangizda veb sahifamiz yaxşi işlaşi uçun qanday muhim ma’lumotlar saqlanişi haqida köproq ma’lumot',
                  url: 'https://www.bbc.com/usingthebbc/cookies/strictly-necessary-cookies/',
                },
                para5:
                  'Biz sizning roziligingiz va tanlovingiz ma’lumotlarini içki xotirada saqlaymiz',
                heading3: 'Qöşimça, majburiy bölmagan data töplaş',
                para6:
                  'Siz AMP sahifalarda data töplaşga rozi va ayni damda Buyuk Britaniya taşqarisida bölsangiz biz reklamalarni sizga qançalar aloqasi bor yoki yöqligiga qarab tanlab, taqdim qilamiz.',
                para7: {
                  text: 'BBC va reklama hamkorlarimiz reklamalarni şaxsiylaştirişga doir köproq ma’lumot',
                  url: 'https://www.bbc.com/usingthebbc/cookies/how-does-the-bbc-use-cookies-for-advertising/',
                },
                para8:
                  'Sizga moslangan reklamalarni qabul qilişni istamasangiz, marhamat qilib pastdagi "Data töplaşni rad qiling va davom eting" degan tanlovni bosing. Unutmang, siz baribir reklamani körasiz, ammo u siz uçun moslaştirilmagan böladi.',
                para9:
                  'Siz bu şartlarni "Reklama tanlovlari/mening ma’lumotlarimni sotmang" degan bölimda istalgan vaqtda özgartirişingiz mumkin.',
              },
            },
          },
          canonical: {
            title: 'Kukis(Cookies)ga rozi ekaningizni bildiring',
            description: {
              uk: {
                first: 'Biz ',
                linkText: 'kukidan',
                last: ' sizga yanada yaxşiroq onlayn imkoniyat beriş maqsadida foydalanamiz. Marhamat qilib uşbu barça kukilarga roziligingizni bildiring.',
                linkUrl:
                  'https://www.bbc.co.uk/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              international: {
                first: 'Biz ',
                linkText: 'kukidan',
                last: ' sizga yanada yaxşiroq onlayn imkoniyat beriş maqsadida foydalanamiz. Marhamat qilib uşbu barça kukilarga roziligingizni bildiring.',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
            },
            accept: 'Ҳа, мен розиман',
            reject: 'Yöq, meni özgartiriş sahifasiga etaklang',
            rejectUrl:
              'https://www.bbc.com/usingthebbc/cookies/how-can-i-change-my-bbc-cookie-settings/',
          },
        },
      },
      media: {
        noJs: 'Multimedia öynaş bu qurilmada dastaklanmaydi',
        contentExpired: 'Bu kontentni ortiq tinglab/tomoşa qilib bölmaydi.',
        contentNotYetAvailable:
          'Bu kontent hali tinglaş/tomoşa qilişga tayyor emas.',
        audio: 'Audio',
        photogallery: 'Foto galereya',
        video: 'Video',
        bbc_uzbek_radio: {
          title: 'BBC Uzbek Radio Dasturi',
          subtitle: 'O’zbekiston, mintaqa va dunyo yangiliklari O’zbek tilida',
        },
        bbc_uzbek_tv: {
          title: 'Bi-bi-si Özbek - Afğoniston uçun TV dastur',
          subtitle:
            'Dastur haftada 5 kun - duşanbadan juma kuniga qadar Toşkent vaqti bilan soat 18.30 -18.40 da efirga uzatiladi',
        },
        listen: 'Tinglang',
        watch: 'Köring',
        listenLive: 'Jonli efirda tinglang',
        liveLabel: 'JONLI EFIR',
        nextLabel: 'NEXT',
        previousRadioShow: 'Avvalgi radio dastur',
        nextRadioShow: 'Keyingi radio dastur',
        duration: 'Davomiyligi',
        recentEpisodes: 'Oldingi dasturlar',
      },
      socialEmbed: {
        caption: {
          textPrefixVisuallyHidden: 'Video tagsözi, ',
          text: 'Ogohlantiriş:Uçinçi manba materialida reklama bölişi mumkin',
          articleText:
            'Ogohlantiriş: Bi-bi-si taşqi sahifalardagi kontent uçun mas’ul emas',
          articleAdditionalText:
            '%provider_name% bu kontentda reklama bölişi mumkin',
        },
        fallback: {
          text: 'Bu materialga kiriş imkonsiz',
          linkText: 'Köproq köring %provider_name%',
          linkTextSuffixVisuallyHidden: ', taşqi',
          warningText: 'Bi-bi-si taşqi saytlar mazmuni uçun mas’ul emas.',
        },
        skipLink: {
          text: 'Ötkazib yuboring %provider_name% post ',
          endTextVisuallyHidden: 'Oxiri %provider_name% post',
        },
        consentBanner: {
          heading: `[social_media_site] контентига рухсат бериш`,
          body: `Ayni maqolada [social_media_site] tomonidan taqdim qilingan kontent mavjud. Biz bu kontent yuklanmasidan avval sizning roziligingizni söraymiz, çunki ular kuki va boşqa texnologiyalardan foydalangan bölişi mumkin. Siz   [social_media_site] [link] havolasida kukilarga doir  [/link] va şaxsiy ma’lumotlarga  oid qoidalar haqida avval öqib,  keyin qabul qilişga rozi bölişingiz  mumkin. Köriş uçun “qabul qiliş va davom etiş”ni tanlang.`,
          button: 'Qabul qiling va davom eting',
        },
      },
      include: {
        errorMessage:
          'Sorry, we can’t display this part of the story on this lightweight mobile page.',
        linkText: 'View the full version of the page to see all the content.',
      },
      sport: {
        keyEventsTitle: 'Asosiy voqealar',
        matchSummary: 'Öyin xulosasi',
        assists: 'Assistlar',
        penalties: 'Penaltilar',
        ht: 'Birinçi taym tugadi',
        ft: 'Öyin tugadi',
        et: 'Qöşimça vaqt',
        afterExtraTime: 'Qöşimça vaqtdan keyin',
        penaltyAbbreviation: 'pen',
        ownGoal: 'öz darvozasiga gol',
        versus: 'qarşi',
        kickOff: 'boşlaniş',
        timeToBeConfirmed: 'Vaqt tasdiqlanadi',
        teamToBeConfirmed: 'Jamoa tasdiqlanadi',
        afterFullTime: 'töliq vaqtdan keyin',
        atFullTime: 'töliq vaqtda',
        onPenalties: 'penaltilarda',
        onAggregate: 'umumiy hisobda',
        win: 'yutadi',
        winOnPenalties: {
          prefix: 'penaltilarda',
          suffix: 'bilan ğalaba qozonadi',
        },
        worldCupTeamNames: {
          algeria: 'Jazoir',
          argentina: 'Argentina',
          australia: 'Avstraliya',
          austria: 'Avstriya',
          belgium: 'Belgiya',
          'bosnia-herzegovina': 'Bosniya va Gertsegovina',
          brazil: 'Braziliya',
          canada: 'Kanada',
          'cape-verde': 'Kabo-Verde',
          colombia: 'Kolumbiya',
          croatia: 'Xorvatiya',
          curacao: 'Kyurasao',
          'czech-republic': 'Çexiya',
          'dr-congo': 'Kongo Demokratik Respublikasi',
          ecuador: 'Ekvador',
          egypt: 'Misr',
          england: 'Angliya',
          france: 'Fransiya',
          germany: 'Germaniya',
          ghana: 'Gana',
          haiti: 'Gaiti',
          iran: 'Eron',
          iraq: 'Iroq',
          'ivory-coast': 'Kot-d’Ivuar Respublikasi',
          japan: 'Yaponiya',
          jordan: 'Iordaniya',
          mexico: 'Meksika',
          morocco: 'Marokaş',
          netherlands: 'Niderlandiya',
          'new-zealand': 'Yangi Zelandiya',
          norway: 'Norvegiya',
          panama: 'Panama',
          paraguay: 'Paragvay',
          portugal: 'Portugaliya',
          qatar: 'Qatar',
          'saudi-arabia': 'Saudiya Arabistoni',
          scotland: 'Şotlandiya',
          senegal: 'Senegal',
          'south-africa': 'Janubiy Afrika',
          'south-korea': 'Janubiy Koreya',
          spain: 'Ispaniya',
          sweden: 'Şvetsiya',
          switzerland: 'Şveytsariya',
          tunisia: 'Tunis',
          turkey: 'Turkiya',
          uruguay: 'Urugvay',
          usa: 'AQSH',
          uzbekistan: 'Oʻzbekiston',
        },
        tournaments: {
          fifaWorldCup: 'FIFA World Cup',
        },
        stages: {
          groupStage: 'Guruh bosqiçi',
        },
      },
      topStoriesTitle: 'Boş maqola',
      featuresAnalysisTitle: 'Muharrir tanlovi',
      latestMediaTitle: 'Sönggi',
    },
    mostRead: {
      header: 'Ommabop maqolalar',
      lastUpdated: 'Sönggi yangilaniş:',
      numberOfItems: 5,
      hasMostRead: true,
    },
    recommendations: {
      header: 'Eng köp öqilgan',
      skipLink: {
        text: 'Skip %title% and continue reading',
        endTextVisuallyHidden: 'End of %title%',
      },
    },
    footer: {
      trustProjectLink: {
        href: 'https://www.bbc.com/uzbek/institutional-50220995',
        text: 'Нега сиз Би-би-сига ишонишингиз мумкин?',
      },
      externalLink: {
        href: 'https://www.bbc.com/editorialguidelines/guidance/links-and-feeds',
        text: 'Ташқи линкларга бизнинг ёндашувимиз қандайлиги ҳақида маълумотга эга бўлинг',
      },
      links: [
        {
          href: 'https://www.bbc.com/uzbek/institutional-36824297',
          text: 'Фойдаланиш шартлари',
        },
        {
          href: 'https://www.bbc.com/uzbek/articles/cgmgv0ek2w8o/lat',
          text: 'ББC ҳақида',
        },
        {
          href: 'https://www.bbc.com/usingthebbc/privacy/',
          text: 'Шахсий ҳаёт махфийлиги сиёсати',
        },
        {
          href: 'https://www.bbc.com/usingthebbc/cookies/',
          text: 'Куки(Cookies)',
        },
        {
          href: 'https://www.bbc.co.uk/uzbek/send/u50853929',
          text: "'Bi-bi-si bilan boğlaninğ",
        },
        {
          href: 'https://www.bbc.com/ws/languages',
          text: 'BBC News бошқа тилларда',
        },
        {
          id: 'COOKIE_SETTINGS',
          href: '#',
          text: 'Do not share or sell my info',
          lang: 'en-GB',
        },
      ],
      copyrightText: 'BBC. Bi-bi-si taşqi saytlar mazmuni uçun mas’ul emas.',
    },
    navigation: [
      {
        title: 'Boş sahifa',
        url: '/uzbek',
      },
    ],
    scriptLink: {
      text: 'Ўзб',
      variant: 'cyr',
    },
  },
};

export default withContext(service);
