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
  brandName: "BBC News O'zbek",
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
  serviceLocalizedName: "O'zbek",
  serviceName: 'Uzbek',
  defaultImageAltText: "BBC News O'zbek",
  defaultCaptionOffscreenText: 'Тагсўз, ',
  audioCaptionOffscreenText: 'Аудио тагсўзи, ',
  videoCaptionOffscreenText: 'Видео тагсўзи, ',
  imageCaptionOffscreenText: 'Сурат тагсўзи, ',
  imageCopyrightOffscreenText: 'Сурат манбаси, ',
  podcastPromo: {
    title: 'WhatsApp канали рекламаси',
    brandTitle: 'Бизни WhatsApp да ҳам кузатинг',
    brandDescription: `BBC News O‘zbek контенти энди Сизнинг WhatsApp да`,
    image: {
      src: 'https://ichef.bbc.co.uk/images/ic/$recipe/p0nytqnd.png',
      alt: `BBC News O'zbek Obuna bo'ling!`,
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
        callToActionLinkText: "BBC News O'zbek",
        callToActionLast: 'бош саҳифасига киринг',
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
        callToActionLinkText: "BBC News O'zbek",
        callToActionLast: 'бош саҳифасига киринг',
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
        title: 'Bi-bi-si O‘zbek - Afg‘oniston uchun TV dastur',
        subtitle:
          'Dastur haftada 5 kun - dushanbadan juma kuniga qadar Toshkent vaqti bilan soat 18.30 -18.40 da efirga uzatiladi',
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
        text: "'Bi-bi-si bilan bog’laning'",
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
      text: 'O‘zb',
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
    brandName: "BBC News O'zbek",
    datetimeLocale: `uz-latn`,
    externalLinkText: ', tashqi',
    homePageTitle: 'Bosh sahifa',
    lang: 'uz-latn',
    locale: 'uz-UZ',
    // valid ISO 639-1 code - this is not the same as lang! see explanation in #3405
    isoLang: 'uz',
    noBylinesPolicy:
      'https://www.bbc.com/uzbek/institutional-50220995#authorexpertise',
    publishingPrinciples: 'https://www.bbc.com/uzbek/institutional-50220995',
    serviceLocalizedName: "O'zbek",
    serviceName: 'Uzbek',
    defaultImageAltText: "BBC News O'zbek",
    defaultCaptionOffscreenText: 'Tagso‘z, ',
    audioCaptionOffscreenText: 'Audio tagso‘zi, ',
    videoCaptionOffscreenText: 'Video tagso‘zi, ',
    imageCaptionOffscreenText: 'Surat tagso‘zi, ',
    imageCopyrightOffscreenText: 'Surat manbasi, ',
    podcastPromo: {
      title: 'WhatsApp kanali reklamasi',
      brandTitle: 'Bizni WhatsApp da ham kuzating',
      brandDescription: `BBC News O‘zbek kontenti endi Sizning WhatsApp da`,
      image: {
        src: 'https://ichef.bbc.co.uk/images/ic/$recipe/p0nytqnd.png',
        alt: `BBC News O'zbek Obuna bo'ling!`,
      },
      linkLabel: {
        text: 'A’zo bo‘lish uchun bu erga bosing',
        href: 'https://www.whatsapp.com/channel/0029Vb6cFgKHAdNMsH1hKy2H',
      },
    },
    translations: {
      and: 'va',
      readTime: {
        readTimePrefix: "O'qilish vaqti",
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
      seeAll: 'Hammasini ko‘ring',
      home: 'Bosh sahifa',
      topicDiscovery: {
        heading: "Ko'proq kashf qiling",
        moreAboutTopic: "{topic} haqida ko'proq",
        fetchErrorMessage: "Yuklab bo'lmadi. Iltimos, yana urinib ko'ring",
      },
      googlePreferredSource: {
        linkText: 'Google’da afzal manba sifatida qo‘shish',
      },
      currentPage: 'Joriy sahifa',
      skipLinkText: 'Sahifaga o‘tish',
      skipContent: {
        text: '%title% ni o‘tkazib, davom eting',
        endTextVisuallyHidden: '%title% oxiri',
      },
      relatedContent: 'Mavzuga aloqador',
      relatedTopics: 'Aloqador mavzular',
      showMore: 'Ko‘proq ko‘rsatish',
      navMenuText: 'Bo‘limlar',
      liteSite: {
        onboardingMessage:
          'Bu saytning kamroq internet sarflaydigan, faqat matndan iborat versiyasini ko‘rmoqdasiz. Barcha suratlar va videolarni o‘z ichiga olgan saytning asosiy versiyasini ko‘ring.',
        toMainSite: 'Meni saytning asosiy versiyasiga olib boring',
        informationPage:
          'Internet tejamkor ushbu versiya haqida batafsil ma’lumot',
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
        liveCoverage: 'Jonli yoritish',
        breaking: 'Shoshilinch',
        postedAt: '...da chop etilgan',
        summary: 'Qisqacha',
        shareButtonText: 'Baham ko‘rinг',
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
            'Uzr, sizni qidirayotgan sahifangizga olib borolmayapmiz. Marhamat qilib mana bu yo‘llarini ko‘ring:',
          solutions: [
            'url manzilini yana bir bor tekshirib ko‘ring',
            'Brauzeringizdagi "yangilash" tugmasini bosing',
            'Ushbu sahifani Bi-bi-sining qidiruv panelidan izlab ko‘ring',
          ],
          callToActionFirst: 'Bunga muqobil ',
          callToActionLinkText: "BBC News O'zbek",
          callToActionLast: 'bosh sahifasiga kiring',
          callToActionLinkUrl: 'https://www.bbc.com/uzbek',
        },
        500: {
          statusCode: '500',
          title: 'Ichki serverdagi xatolik',
          message:
            'Uzr, hozirgi paytda sizni qidirayotgan sahifangizga olib borolmayapmiz. Marhamat qilib mana bu yo‘llarini ko‘ring:',
          solutions: [
            'Brauzeringizdagi "yangilash" tugmasini bosing',
            'Yana biroz fursatdan keyin harakat qilib ko‘ring',
          ],
          callToActionFirst: 'Bunga muqobil ',
          callToActionLinkText: "BBC News O'zbek",
          callToActionLast: 'bosh sahifasiga kiring',
          callToActionLinkUrl: 'https://www.bbc.com/uzbek',
        },
      },
      consentBanner: {
        privacy: {
          title:
            'Biz shaxsiy hayot maxfiyligi va Kuki(Cookies)ga oid siyosatimizni yangiladik',
          description: {
            uk: {
              first:
                'Biz shaxsiy hayot maxfiyligi va Kuki(Cookie)ga oid siyosatimizga ayrim muhim o‘zgarishlarni kiritdik. Va bu narsa siz va sizning ma’lumotingiz uchun nimani anglatishi haqida sizni boxabar etish istagidamiz.',
              linkText: null,
              last: null,
              linkUrl: null,
            },
            international: {
              first:
                'Biz shaxsiy hayot maxfiyligi va Kuki(Cookie)ga oid siyosatimizga ayrim muhim o‘zgarishlarni kiritdik. Va bu narsa siz va sizning ma’lumotingiz uchun nimani anglatishi haqida sizni boxabar etish istagidamiz.',
              linkText: null,
              last: null,
              linkUrl: null,
            },
          },
          accept: 'Ma’qul',
          reject: 'Nimalar o‘zgardi?',
          rejectUrl: 'https://www.bbc.com/usingthebbc/privacy-policy/',
        },
        cookie: {
          amp: {
            accept: 'Data to‘plash uchun ruxsat bering va davom eting',
            reject: 'Data to‘plashni rad eting va davom eting',
            initial: {
              title: 'AMP uchun data yig‘ishga ruxsat berasizmi?',
              description: {
                first: 'Biz va bizning hamkorlarimiz ',
                linkText: 'kukisga',
                last: ', singari texnologiyadan foydalanamiz va ularni sizga yanada yaxshiroq onlayn mahsulot taqdim etish, kontentni va hamda sizga ko‘rsatilayotgan reklamani aynan sizga moslash maqsadida to‘playmiz. Agar rozi bo‘lsangiz, marhamat qilib buni bizga ma’lum qiling!',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              manage: 'Tanlovlarimni boshqaring',
            },
            manage: {
              title: 'AMP sahifalarida rozilik tanlovlarini o‘zgartirish',
              description: {
                para1:
                  'Bu tanlovlar faqat AMP sahifalari uchun. AMP bo‘lmagan boshqa BBC sahifilariga kirsangiz, siz bu tanlovlarni qayta o‘rnatishingiz kerak bo‘ladi.',
                para2:
                  'Engil ochiladigan bu sahifa Google AMP texnologiyasi bilan yaratilgan',
                heading2: 'Shart bo‘lgan data to‘plash',
                para3:
                  'Veb sahifamiz ishlashi uchun biz siz haqingizda cheklangan ma’lumotlarni sizning roziligingiz saqlab qolamiz.',
                para4: {
                  text: 'Sizning qurilmangizda veb sahifamiz yaxshi ishlashi uchun qanday muhim ma’lumotlar saqlanishi haqida ko‘proq ma’lumot',
                  url: 'https://www.bbc.com/usingthebbc/cookies/strictly-necessary-cookies/',
                },
                para5:
                  'Biz sizning roziligingiz va tanlovingiz ma’lumotlarini ichki xotirada saqlaymiz',
                heading3: 'Qo‘shimcha, majburiy bo‘lmagan data to‘plash',
                para6:
                  'Siz AMP sahifalarda data to‘plashga rozi va ayni damda Buyuk Britaniya tashqarisida bo‘lsangiz biz reklamalarni sizga qanchalar aloqasi bor yoki yo‘qligiga qarab tanlab, taqdim qilamiz.',
                para7: {
                  text: 'BBC va reklama hamkorlarimiz reklamalarni shaxsiylashtirishga doir ko‘proq ma’lumot',
                  url: 'https://www.bbc.com/usingthebbc/cookies/how-does-the-bbc-use-cookies-for-advertising/',
                },
                para8:
                  'Sizga moslangan reklamalarni qabul qilishni istamasangiz, marhamat qilib pastdagi "Data to‘plashni rad qiling va davom eting" degan tanlovni bosing. Unutmang, siz baribir reklamani ko‘rasiz, ammo u siz uchun moslashtirilmagan bo‘ladi.',
                para9:
                  'Siz bu shartlarni "Reklama tanlovlari/mening ma’lumotlarimni sotmang" degan bo‘limda istalgan vaqtda o‘zgartirishingiz mumkin.',
              },
            },
          },
          canonical: {
            title: 'Kukis(Cookies)ga rozi ekaningizni bildiring',
            description: {
              uk: {
                first: 'Biz ',
                linkText: 'kukidan',
                last: ' sizga yanada yaxshiroq onlayn imkoniyat berish maqsadida foydalanamiz. Marhamat qilib ushbu barcha kukilarga roziligingizni bildiring.',
                linkUrl:
                  'https://www.bbc.co.uk/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              international: {
                first: 'Biz ',
                linkText: 'kukidan',
                last: ' sizga yanada yaxshiroq onlayn imkoniyat berish maqsadida foydalanamiz. Marhamat qilib ushbu barcha kukilarga roziligingizni bildiring.',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
            },
            accept: 'Ҳа, мен розиман',
            reject: 'Yo‘q, meni o‘zgartirish sahifasiga etaklang',
            rejectUrl:
              'https://www.bbc.com/usingthebbc/cookies/how-can-i-change-my-bbc-cookie-settings/',
          },
        },
      },
      media: {
        noJs: 'Multimedia o‘ynash bu qurilmada dastaklanmaydi',
        contentExpired: 'Bu kontentni ortiq tinglab/tomosha qilib bo‘lmaydi.',
        contentNotYetAvailable:
          'Bu kontent hali tinglash/tomosha qilishga tayyor emas.',
        audio: 'Audio',
        photogallery: 'Foto galereya',
        video: 'Video',
        bbc_uzbek_radio: {
          title: 'BBC Uzbek Radio Dasturi',
          subtitle: 'O’zbekiston, mintaqa va dunyo yangiliklari O’zbek tilida',
        },
        bbc_uzbek_tv: {
          title: 'Bi-bi-si O‘zbek - Afg‘oniston uchun TV dastur',
          subtitle:
            'Dastur haftada 5 kun - dushanbadan juma kuniga qadar Toshkent vaqti bilan soat 18.30 -18.40 da efirga uzatiladi',
        },
        listen: 'Tinglang',
        watch: 'Ko‘ring',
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
          textPrefixVisuallyHidden: 'Video tagso‘zi, ',
          text: 'Ogohlantirish:Uchinchi manba materialida reklama bo‘lishi mumkin',
          articleText:
            'Ogohlantirish: Bi-bi-si tashqi sahifalardagi kontent uchun mas’ul emas',
          articleAdditionalText:
            '%provider_name% bu kontentda reklama bo‘lishi mumkin',
        },
        fallback: {
          text: 'Bu materialga kirish imkonsiz',
          linkText: 'Ko‘proq ko‘ring %provider_name%',
          linkTextSuffixVisuallyHidden: ', tashqi',
          warningText: 'Bi-bi-si tashqi saytlar mazmuni uchun mas’ul emas.',
        },
        skipLink: {
          text: 'O‘tkazib yuboring %provider_name% post ',
          endTextVisuallyHidden: 'Oxiri %provider_name% post',
        },
        consentBanner: {
          heading: `[social_media_site] контентига рухсат бериш`,
          body: `Ayni maqolada [social_media_site] tomonidan taqdim qilingan kontent mavjud. Biz bu kontent yuklanmasidan avval sizning roziligingizni so‘raymiz, chunki ular kuki va boshqa texnologiyalardan foydalangan bo‘lishi mumkin. Siz   [social_media_site] [link] havolasida kukilarga doir  [/link] va shaxsiy ma’lumotlarga  oid qoidalar haqida avval o‘qib,  keyin qabul qilishga rozi bo‘lishingiz  mumkin. Ko‘rish uchun “qabul qilish va davom etish”ni tanlang.`,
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
        matchSummary: 'O‘yin xulosasi',
        assists: 'Assistlar',
        penalties: 'Penaltilar',
        ht: 'Birinchi taym tugadi',
        ft: 'O‘yin tugadi',
        et: 'Qo‘shimcha vaqt',
        afterExtraTime: 'Qo‘shimcha vaqtdan keyin',
        penaltyAbbreviation: 'pen',
        ownGoal: 'o‘z darvozasiga gol',
        versus: 'qarshi',
        kickOff: 'boshlanish',
        timeToBeConfirmed: 'Vaqt tasdiqlanadi',
        teamToBeConfirmed: 'Jamoa tasdiqlanadi',
        afterFullTime: 'to‘liq vaqtdan keyin',
        atFullTime: 'to‘liq vaqtda',
        onPenalties: 'penaltilarda',
        onAggregate: 'umumiy hisobda',
        win: 'yutadi',
        winOnPenalties: {
          prefix: 'penaltilarda',
          suffix: 'bilan g‘alaba qozonadi',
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
          'czech-republic': 'Chexiya',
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
          morocco: 'Marokash',
          netherlands: 'Niderlandiya',
          'new-zealand': 'Yangi Zelandiya',
          norway: 'Norvegiya',
          panama: 'Panama',
          paraguay: 'Paragvay',
          portugal: 'Portugaliya',
          qatar: 'Qatar',
          'saudi-arabia': 'Saudiya Arabistoni',
          scotland: 'Shotlandiya',
          senegal: 'Senegal',
          'south-africa': 'Janubiy Afrika',
          'south-korea': 'Janubiy Koreya',
          spain: 'Ispaniya',
          sweden: 'Shvetsiya',
          switzerland: 'Shveytsariya',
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
          groupStage: 'Guruh bosqichi',
        },
      },
      topStoriesTitle: 'Bosh maqola',
      featuresAnalysisTitle: 'Muharrir tanlovi',
      latestMediaTitle: 'So‘nggi',
    },
    mostRead: {
      header: 'Ommabop maqolalar',
      lastUpdated: 'So‘nggi yangilanish:',
      numberOfItems: 5,
      hasMostRead: true,
    },
    recommendations: {
      header: 'Eng ko‘p o‘qilgan',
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
          text: "'Bi-bi-si bilan bog’laning'",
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
      copyrightText: 'BBC. Bi-bi-si tashqi saytlar mazmuni uchun mas’ul emas.',
    },
    navigation: [
      {
        title: 'Bosh sahifa',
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
