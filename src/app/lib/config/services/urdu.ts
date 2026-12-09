import arabic from '../../../components/ThemeProvider/fontScripts/arabic';
import '#psammead/moment-timezone-include/tz/Asia/Karachi';
import '#lib/locales/moment/ur';
import withContext from '../../../contexts/utils/withContext';
import { DefaultServiceConfig } from '../../../models/types/serviceConfig';

export const service: DefaultServiceConfig = {
  default: {
    lang: 'ur',
    product: 'BBC News',
    articleAuthor: 'https://www.facebook.com/bbcnews',
    articleTimestampPrefix: 'اپ ڈیٹ کی گئی',
    articleTimestampSuffix: '',
    atiAnalyticsAppName: 'news-urdu',
    atiAnalyticsProducerId: '95',
    atiAnalyticsProducerName: 'URDU',
    chartbeatDomain: 'urdu.bbc.co.uk',
    brandName: 'BBC News اردو',
    defaultImage:
      'https://static.files.bbci.co.uk/ws/simorgh-assets/public/urdu/images/metadata/poster-1024x576.png',
    defaultImageAltText: 'BBC News اردو',
    dir: 'rtl',
    externalLinkText: '، بیرو',
    imageCaptionOffscreenText: '،تصویر کا کیپشن',
    videoCaptionOffscreenText: '،ویڈیو کیپشن',
    audioCaptionOffscreenText: '،آڈیو کیپشن',
    defaultCaptionOffscreenText: '،کیپشن',
    imageCopyrightOffscreenText: '،تصویر کا ذریعہ',
    locale: 'ur',
    // valid ISO 639-1 code - this is not the same as lang! see explanation in #3405
    isoLang: 'ur',
    datetimeLocale: 'ur',
    service: 'urdu',
    serviceName: 'Urdu',
    languageName: 'Urdu',
    serviceLocalizedName: 'اردو',
    twitterCreator: '@bbcurdu',
    twitterSite: '@bbcurdu',
    noBylinesPolicy:
      'https://www.bbc.com/urdu/institutional-49282935#authorexpertise',
    publishingPrinciples: 'https://www.bbc.com/urdu/institutional-49282935',
    isTrustProjectParticipant: true,
    script: arabic,
    manifestPath: '/urdu/manifest.json',
    swPath: '/sw.js',
    homePageTitle:
      'خبریں، تازہ خبریں، بریکنگ نیو | News, latest news, breaking news',
    showAdPlaceholder: true,
    showRelatedTopics: true,
    podcastPromo: {
      title: 'بی بی سی اُردو موبائل ایپ',
      brandTitle: 'تمام اہم خبریں ایک ایپ میں',
      brandDescription:
        'وہ تمام خِبریں جو آپ جاننا چاہتے ہیں بی بی سی ورلڈ سروس ایپ پر موجود ہیں',
      image: {
        src: 'https://ichef.bbci.co.uk/images/ic/$recipe/p0pmg8qn.jpg',
        alt: 'بی بی سی اردو کی نئی موبائل ایپ کی تصویر',
      },
      linkLabel: {
        text: 'ایپ ڈاؤن لوڈ کریں',
        href: 'https://www.bbc.com/urdu/articles/cmgrvzx905wro',
      },
      skipLink: {
        text: 'تخطى %title% وواصل القراءة',
        endTextVisuallyHidden: '%title% نهاية',
      },
    },
    translations: {
      and: 'اور',
      readTime: {
        readTimePrefix: 'مطالعے کا وقت',
        minute: 'منٹ',
      },
      pagination: {
        previousPage: 'پچھلا صفحہ',
        nextPage: 'اگلا صفحہ',
        pageXOfY: 'صفحہ {x} سے {y}',
        page: 'صفحہ',
      },
      ads: {
        advertisementLabel: 'اشتہار',
      },
      seeAll: 'سب دیکھیں',
      home: 'صفحۂ اول',
      topicDiscovery: {
        heading: 'مزید دریافت کریں',
        moreAboutTopic: '{topic} کے بارے میں مزید',
        fetchErrorMessage: 'لوڈ نہیں ہو سکا۔ براہ کرم دوبارہ کوشش کریں',
      },
      googlePreferredSource: {
        linkText: 'Google پر پسندیدہ ماخذ کے طور پر شامل کریں',
      },
      continueReading: 'پڑھتے رہیے',
      currentPage: 'موجودہ صفحہ',
      skipLinkText: 'مواد پر جائیں',
      skipContent: {
        text: '%title% چھوڑ دیں اور جاری رکھیں',
        endTextVisuallyHidden: '%title% کا اختتام',
      },
      relatedContent: 'اسی بارے میں',
      relatedTopics: 'متعلقہ عنوانات',
      showMore: 'مزید دکھائیں',
      moreOnThis: '',
      navMenuText: 'سیکشن',
      liteSite: {
        onboardingMessage:
          'آپ اس وقت اس ویب سائٹ کا ٹیکسٹ پر مبنی ورژن دیکھ رہے ہیں جو کم ڈیٹا استعمال کرتا ہے۔ مرکزی ویب سائٹ جہاں تمام تصاویر اور ویڈیوز موجود ہیں دیکھیے',
        toMainSite: 'مجھے مرکزی ویب سائٹ یا ورژن پر لے جائیں',
        informationPage:
          'کم ڈیٹا استعمال کرنے والے ورژن کے بارے میں مزید جانیں',
        informationPageLink: 'https://www.bbc.com/urdu/articles/cp866m0l4gno',
        dataSaving: 'کم ڈیٹا استعمال کرنے کے لیے صرف تحریر پڑھیں',
        articleDataSavingLinkText:
          'کم ڈیٹا استعمال کرنے کے لیے صرف تحریر پڑھیں',
        switch: {
          textOnly: 'صرف متن والی سائٹ',
          fullSite: 'مکمل ورژن',
        },
      },
      mediaAssetPage: {
        mediaPlayer: 'Media player',
        audioPlayer: 'Audio player',
        videoPlayer: 'Video player',
      },
      liveExperiencePage: {
        liveLabel: 'لائیو',
        liveCoverage: 'لائیو کوریج',
        breaking: 'بریکنگ',
        postedAt: 'پوسٹ کیا گیا',
        summary: 'خلاصہ',
        shareButtonText: 'شیئر',
        refreshButtonText: 'تازہ ترین پوسٹ',
        visuallyHiddenButtonText: 'نئی پوسٹ دستیاب ہے',
      },
      downloads: {
        instructions: 'You can download and view today’s news.',
        title: 'File Download',
      },
      gist: 'خلاصہ',
      error: {
        404: {
          statusCode: '404',
          title: 'صفحہ دستیاب نہیں',
          message:
            'ہم معذرت خواہ ہیں کہ آپ جو صفحہ تلاش کر رہے ہیں وہ دستیاب نہیں۔ یہ کوشش کر کے دیکھیں:',
          solutions: [
            'یو آر ایل دوبارہ چیک کریں',
            'اپنے براؤزر کو ریفریش کریں',
            'بی بی سی کی سرچ بار کی مدد سے اس صفحے کی تلاش جاری',
          ],
          callToActionFirst: 'متبادل کے طور پر بی بی سی نیوز ',
          callToActionLinkText: 'اردو',
          callToActionLast: ' کے ہوم پیچ پر جائیں.',
          callToActionLinkUrl: 'https://www.bbc.com/urdu',
        },
        500: {
          statusCode: '500',
          title: 'اندرونی سرور کی خرابی',
          message:
            'ہم معذرت خواہ ہیں کہ آپ جو صفحہ تلاش کر رہے ہیں وہ دستیاب نہیں۔ یہ کوشش کر کے دیکھیں:',
          solutions: ['اپنے براؤزر کو ریفریش کریں', 'کچھ دیر بعد کوشش کیجیے'],
          callToActionFirst: 'متبادل کے طور پر بی بی سی نیوز ',
          callToActionLinkText: 'اردو',
          callToActionLast: ' کے ہوم پیچ پر جائیں.',
          callToActionLinkUrl: 'https://www.bbc.com/urdu',
        },
      },
      byline: {
        articleInformation: 'مضمون کی تفصیل',
        author: 'مصنف',
        listItemImage: 'لسٹ آئٹم، تصویر',
        published: 'وقت اشاعت',
        reportingFrom: 'مقام',
        role: 'عہدہ',
      },
      consentBanner: {
        privacy: {
          title: 'ہم نے اپنی پرائیویسی اور کوکیز پالیسی اپ ڈیٹ کر دی ہے',
          description: {
            uk: {
              first:
                '.ہم نے اپنی پرائیویسی اور کوکیز پالیسیوں میں کچھ اہم تبدیلیاں کی ہیں اور ہم چاہتے ہیں کہ ان کا آپ اور آپ کے ڈیٹا کے لیے کیا مطلب ہے',
              linkText: null,
              last: null,
              linkUrl: null,
            },
            international: {
              first:
                '.ہم نے اپنی پرائیویسی اور کوکیز پالیسیوں میں کچھ اہم تبدیلیاں کی ہیں اور ہم چاہتے ہیں کہ ان کا آپ اور آپ کے ڈیٹا کے لیے کیا مطلب ہے',
              linkText: null,
              last: null,
              linkUrl: null,
            },
          },
          accept: 'اوکے',
          reject: 'جانیے کہ تبدیلیاں کیا ہیں',
          rejectUrl: 'https://www.bbc.com/usingthebbc/privacy-policy/',
        },
        cookie: {
          amp: {
            accept: 'ڈیٹا کلیکشن کو قبول کیجیے اور جاری رکھیے',
            reject: 'ڈیٹا کلیکشن کی درخواست نامنظور کیجیے اور جاری رکھیے',
            initial: {
              title:
                'ہمیں بتائیں کہ آپ اے این پی پر ڈیٹا اکٹھا کرنے پر رضامند ہیں',
              description: {
                first: 'ہم اور ہمارے پارٹنر ٹیکنالوجی جیسے کہ ',
                linkText: 'کوکیز',
                last: ' استعمال کرتے ہوئے براؤزنگ ڈیٹا جمع کرتے ہیں تاکہ آپ کو بہترین آن لائن تجربہ دے سکیں اور مواد اور اشتہارات کو آپ کے لیے مخصوص بنا سکیں۔ ہمیں بتائیے کہ آپ کو اس پر کوئی اعتراض تو نہیں۔',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              manage: 'اپنی سیٹنگز کو ترتیب دیجیے',
            },
            manage: {
              title:
                'اے ایم پی پیجز پر اجازت دینے سے متعلق سیٹنگز کو ترتیب دیجیے',
              description: {
                para1:
                  'ان سیٹنگز کا اطلاق صرف اے ایم پی پیجز پر ہوتا ہے۔ اگر آپ نان اے ایم پی بی بی بی سی ڈاٹ کام صفحات پر جاتے ہیں تو شاید آپ کو یہ ترجیحات دوبارہ ترتیب دینے کے لیے کہا جا سکتا ہے۔',
                para2:
                  'وہ لائٹ ویٹ موبائل پیج جو آپ نے ملاحظہ کیا وہ گوگل اے ایم پی ٹیکنالوجی کی مدد سے تیار کیا گیا ہے۔',
                heading2: 'انتہائی ضروری ڈیٹا کلیکشن',
                para3:
                  'اپنے ویب صفحات کو جاری رکھنے کے لیے ہم آپ کی رضامندی کے بغیر آپ کے ڈیوائس پر موجود کچھ محدود معلومات محفوظ کرتے ہیں۔',
                para4: {
                  text: 'ان محدود معلومات کے بارے میں پڑھیے جو ہم اپنے ویب صفحات کو جاری رکھنے کے لیے محفوظ کرتے ہیں۔',
                  url: 'https://www.bbc.com/usingthebbc/cookies/strictly-necessary-cookies/',
                },
                para5:
                  'ہم آپ کے ڈیوائس  پر آپ کی رضامندی کی ترجیحات کو محفوظ کرنے کے لیے مقامی سٹوریج کا استعمال کرتے ہیں۔',
                heading3: 'آپشنل (اختیاری) ڈیٹا کلیکشن',
                para6:
                  'جب آپ اے ایم پی پیجز پر ڈیٹا اکھٹا کرنے کی منظوری دیتے ہیں تو آپ ہمیں ان پرسنلائیزڈ اشتہارت کو ڈسپلے کرنے کی اجازت دیتے ہیں، جب آپ یو کے سے باہر ہوں، جو آپ سے متعلقہ ہوں۔',
                para7: {
                  text: 'پڑھیے کہ بی بی سی اور ہمارے ایڈورٹائزنگ شراکت دار اشتہارات کو کیسے پرسنلائیز کرتے ہیں۔',
                  url: 'https://www.bbc.com/usingthebbc/cookies/how-does-the-bbc-use-cookies-for-advertising/',
                },
                para8:
                  'آپ پرسنلائیزڈ اشتہارات کی درخواست مسترد کر سکتے ہیں اس کے لیے آپ کو ذیل میں موجود ’ڈیٹا کلیکشن نامنظور اور جاری رکھیے‘ کو کلک کرنا ہو گا۔',
                para9:
                  'فوسٹر میں موجود ’ایڈ چوائس، میری معلومات فروخت مت کیجیے‘ کو کلک کر کے آپ سیٹنگز کو تبدیل کر سکتے ہیں۔',
              },
            },
          },
          canonical: {
            title: 'بتائیے کہ آپ کوکیز کے بارے میں متفق ہیں',
            description: {
              uk: {
                first: 'ہم آپ کو بہترین آن لائن تجربہ دینے کے لیے ',
                linkText: 'کوکیز',
                last: ' استعمال کرتے ہیں۔ برائے مہربانی ہمیں بتائیں کہ آپ ان تمام کوکیز کے استعمال سے متفق ہیں',
                linkUrl:
                  'https://www.bbc.co.uk/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              international: {
                first: 'ہم آپ کو بہترین آن لائن تجربہ دینے کے لیے ',
                linkText: 'کوکیز',
                last: ' استعمال کرتے ہیں۔ برائے مہربانی ہمیں بتائیں کہ آپ ان تمام کوکیز کے استعمال سے متفق ہیں',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
            },
            accept: 'میں متفق ہوں',
            reject: 'نہیں، مجھے سیٹنگز میں لے جائیں',
            rejectUrl:
              'https://www.bbc.com/usingthebbc/cookies/how-can-i-change-my-bbc-cookie-settings/',
          },
        },
      },
      media: {
        noJs: 'اپ کی ڈیوائس پر پلے بیک سپورٹ دستیاب نہیں',
        contentExpired: 'یہ مواد اب دستیاب نہیں',
        contentNotYetAvailable: 'یہ پروگرام فی الحال دستیاب نہیں۔',
        audio: 'آڈیو',
        photogallery: 'تصاویر',
        video: 'ویڈیو',
        listen: 'سنیں',
        watch: 'دیکھیں',
        listenLive: 'لائیو سنیں',
        listenNext: 'اگلی قسط سنی',
        liveLabel: 'لائیو',
        nextLabel: 'آگے جائیں',
        previousRadioShow: 'گذشتہ ریڈیو پروگرام',
        nextRadioShow: 'اگلا ریڈیو پروگرام',
        duration: 'دورانیہ',
        recentEpisodes: 'دیگر پروگرامز',
        podcastExternalLinks: 'یہ پوڈکاسٹ ان پلیٹفارمز پر بھی دستیاب ہے',
        download: 'قسط ڈاؤن لوڈ کریں',
        closeVideo: 'بند کریں',
        endOfContentClose: 'یہاں مواد ختم ہوتا ہے۔ بند کریں',
      },
      socialEmbed: {
        caption: {
          textPrefixVisuallyHidden: 'ویڈیو کیپشن, ',
          text: 'تنبیہ: دیگر مواد میں اشتہار موجود ہو سکتے ہیں',
          articleText:
            'تنبیہ: بی بی سی دیگر ویب سائٹس کے مواد کی ذمہ دار نہیں ہے۔',
          articleAdditionalText:
            '%provider_name%  کے مواد میں اشتہارات ہو سکتے ہیں۔',
        },
        fallback: {
          text: 'مواد دستیاب نہیں ہے',
          linkText: '%provider_name% مزید دیکھنے کے لیے',
          linkTextSuffixVisuallyHidden: ', بیرونی مواد',
          warningText:
            'بی بی سی. بی بی سی بیرونی سائٹس پر شائع شدہ مواد کی ذمہ دار نہیں ہے.',
        },
        skipLink: {
          text: '%provider_name% پوسٹ نظرانداز کریں',
          endTextVisuallyHidden: '%provider_name% پوسٹ کا اختتام',
        },
        consentBanner: {
          heading: `[social_media_site] کا مواد دکھانے کی اجازت دی جائے؟?`,
          body: `اس تحریر میں ایسا مواد ہے جو [social_media_site] کی جانب سے دیا گیا ہے۔ کسی بھی چیز کے لوڈ ہونے سے قبل ہم آپ سے اجازت چاہتے ہیں کیونکہ یہ ممکن ہے کہ وہ کوئی مخصوص کوکیز یا ٹیکنالوجیز کا استعمال کر رہے ہوں۔ آپ اسے تسلیم کرنے سے پہلے [social_media_site] [link] ککی پالیسی [/link] اور [link] پرائیویسی پالیسی [/link] پڑھنا چاہیں گے۔ اس مواد کو دیکھنے کے لیے ’تسلیم کریں، جاری رکھیں‘ پر کلک کریں۔`,
        },
      },
      include: {
        errorMessage:
          'ہم معذرت خواہ ہیں کہ ہم کہانی کے اس حصے کو اس لائٹ ویٹ موبائل صفحے پر نہیں دکھا سکتے',
        linkText: 'تمام مواد دیکھنے کے لیے اس صفحے کا مکمل ورژن دیکھیں',
      },
      topStoriesTitle: 'اہم خبریں',
      featuresAnalysisTitle: 'فیچر اور تجزیے',
      latestMediaTitle: 'تازہ ترین',
      ugc: {
        // No JavaScript
        noJsHeading: undefined,
        noJsDescription: undefined,

        // Optional
        optional: 'اختیاری',

        // File upload
        fileUploadLiveRegionText: undefined,
        fileUploadLiveRegionUpdateText: undefined,
        fileUploadListHeading: 'یہ وہ مواد ہے جو آپ اپ لوڈ کر رہے ہیں',
        fileUploadButton: 'فائل کا انتخاب کریں',
        fileUploadRemoveButton: undefined,

        // Submit button
        submitButton: 'بھیجیں',

        // Validation
        validationRequired: 'کچھ کمی ہے۔',
        validationInvalidEmail: 'یہ درست نہیں لگ رہا۔ درست ای میل پتا لکھیں',
        validationInvalidTelephone: undefined,
        validationFilesNotEnough:
          'یہ کافی فائلز نہیں۔ کم از کم {{minFiles}} فائل شامل کریں',
        validationFilesTooMany:
          'یہ حد سے زیادہ فائلیں ہیں۔ آپ {{maxFiles}} فائلیں شامل کر سکتے ہیں',
        validationFilesInvalidType:
          'معاف کیجیے ہم اس قسم کی فائل استعمال نہیں کر سکتے۔ برائے مہربانی {{fileTypes}} میں سے انتخاب کریں',
        validationFilesTooSmall:
          'یہ فائل درست نہیں۔ کسی دیگر فائل کا انتخاب کریں',
        validationFilesSizeExceeded:
          'معاف کیجیے یہ فائل حد سے زیادہ بڑی ہے۔ آپ ایک وقت میں 1.2 گیگا بائٹ کی فائل اپ لوڈ کر سکتے ہیں۔',
        validationWordLimit: 'الفاظ کی مقررہ حد {{wordLimit}}',

        // Messaging
        retentionPeriodDays: undefined,
        referenceNumber: 'ریفرینس نمبر',
        submissionInfoSignedOutMessage:
          'آپ شاید اپنے ریکارڈ کے لیے ان تفصیلات کو نوٹ کرنا چاہیں گے',
        privacyInfoHtml:
          'فکرمند نہ ہوں ہم آپ کے مواد کا تحفظ کرتے ہیں۔ مزید تفصیلات کے لیے {{privacyInfoLink}} .پڑھیں',
        emailToHtml:
          'اگر آپ کا ارادہ بدل جائے تو {{emailLink}} پر ای میل کریں۔ ریفرینس نمبر دیں اور بتائیں کہ آپ نہیں چاہتے کہ ہم آپ کا مواد استعمال کریں۔',
        removalGuidelineText: undefined,

        // Form Screen
        dataPolicyHeading: undefined,

        // Uploading Screen
        uploadingHeading: 'آپ کی فائلیں اپ لوڈ ہو رہی ہیں',
        uploadingDescription: 'عمل مکمل ہونے تک انتظار کریں',

        // Success Screen
        successHeading: 'پیغام بھیج دیا گیا',
        successDescription: 'رابطہ کرنے کا شکریہ',
        privacyPolicyLinkHref: undefined,
        privacyPolicyLinkText: undefined,

        // Error Screen
        errorHeading: 'آپ کا پیغام نہیں بھیجا جا سکا',
        errorDescription: 'دوبارہ بھیجنے کی کوشش کریں',

        // Closed Screen
        closedHeading: 'یہ اب بند ہو چکا ہے',
        closedDescription: 'یہ {{date}}  کو بند ہوا',
      },
      sport: {
        keyEventsTitle: 'اہم واقعات',
        matchSummary: 'میچ کا خلاصہ',
        assists: 'اسسٹ',
        penalties: 'پنالٹی',
        ht: 'پہلے ہاف کا اختتام',
        ft: 'میچ ختم',
        et: 'اضافی وقت',
        afterExtraTime: 'اضافی وقت کے بعد',
        penaltyAbbreviation: 'پین',
        ownGoal: 'خود کا گول',
        versus: 'بمقابلہ',
        kickOff: 'آغاز',
        timeToBeConfirmed: 'وقت کی تصدیق ہونا باقی',
        teamToBeConfirmed: 'ٹیم کی تصدیق ہونا باقی',
        afterFullTime: 'مکمل وقت کے بعد',
        atFullTime: 'مکمل وقت پر',
        onPenalties: 'پینلٹی پر',
        onAggregate: 'مجموعی طور پر',
        win: 'جیتتا ہے',
        winOnPenalties: {
          prefix: 'پنالٹی پر',
          suffix: 'سے جیتتی ہے',
        },
        worldCupTeamNames: {
          algeria: 'الجزائر',
          argentina: 'ارجنٹائن',
          australia: 'آسٹریلیا',
          austria: 'آسٹریا',
          belgium: 'بیلجیئم',
          'bosnia-herzegovina': 'بوسنیا',
          brazil: 'برازیل',
          canada: 'کینیڈا',
          'cape-verde': 'کیپ ورد',
          colombia: 'کولمبیا',
          croatia: 'کروشیا',
          curacao: 'کوراساؤ',
          'czech-republic': 'جمہوریہ چیک',
          'dr-congo': 'جمہوریہ کانگو',
          ecuador: 'ایکواڈور',
          egypt: 'مصر',
          england: 'انگلینڈ',
          france: 'فرانس',
          germany: 'جرمنی',
          ghana: 'گھانا',
          haiti: 'ہیٹی',
          iran: 'ایران',
          iraq: 'عراق',
          'ivory-coast': 'آئیوری کوسٹ',
          japan: 'جاپان',
          jordan: 'اردن',
          mexico: 'میکسیکو',
          morocco: 'مراکش',
          netherlands: 'نیدرلینڈز',
          'new-zealand': 'نیوزی لینڈ',
          norway: 'ناروے',
          panama: 'پاناما',
          paraguay: 'پیراگوئے',
          portugal: 'پرتگال',
          qatar: 'قطر',
          'saudi-arabia': 'سعودی عرب',
          scotland: 'اسکاٹ لینڈ',
          senegal: 'سنیگال',
          'south-africa': 'جنوبی افریقہ',
          'south-korea': 'جنوبی کوریا',
          spain: 'سپین',
          sweden: 'سویڈن',
          switzerland: 'سوئٹزرلینڈ',
          tunisia: 'تیونس',
          turkey: 'ترکی',
          uruguay: 'یوروگوئے',
          usa: 'امریکہ',
          uzbekistan: 'ازبکستان',
        },
        tournaments: {
          fifaWorldCup: 'فیفا ورلڈ کپ',
        },
        stages: {
          groupStage: 'گروپ مرحلہ',
          last32: 'راؤنڈ آف 32',
          last16: 'راؤنڈ آف 16',
          quarterFinals: 'کوارٹر فائنلز',
          semiFinals: 'سیمی فائنلز',
          final: 'فائنل',
          thirdPlaceFinal: 'تیسری پوزیشن کا میچ',
        },
      },
    },
    mostRead: {
      header: 'مقبول خبریں',
      lastUpdated: 'آخری اپ ڈیٹ',
      numberOfItems: 10,
      hasMostRead: true,
    },
    radioSchedule: {
      hasRadioSchedule: true,
      header: 'ایف ایم بلیٹن',
      durationLabel: '%duration% دورانیہ',
    },
    recommendations: {
      header: 'سب سے زیادہ پڑھی جانے والی',
      skipLink: {
        text: 'Skip %title% and continue reading',
        endTextVisuallyHidden: 'End of %title%',
      },
    },
    weather: {
      title: 'موسم',
      defaultLocation: '1176615',
    },
    footer: {
      trustProjectLink: {
        href: 'https://www.bbc.com/urdu/institutional-49282935',
        text: 'جانیے کہ آپ بی بی سی پر کیوں اعتماد کر سکتے ہیں',
      },
      externalLink: {
        href: 'https://www.bbc.com/editorialguidelines/guidance/links-and-feeds',
        text: 'بیرونی لنکس کے بارے میں ہماری پالیسی.',
      },
      links: [
        {
          href: 'https://www.bbc.com/urdu/institutional-37588278',
          text: 'استعمال کے ضوابط',
        },
        {
          href: 'https://www.bbc.com/urdu/institutional-37588280',
          text: 'بی بی سی کے بارے میں',
        },
        {
          href: 'https://www.bbc.com/urdu/institutional-37588282',
          text: 'پرائیویسی پالیسی',
        },
        {
          href: 'https://www.bbc.com/usingthebbc/cookies/',
          text: 'کوکیز',
        },
        {
          href: 'https://www.bbc.co.uk/urdu/send/u50853907',
          text: 'بی بی سی سے رابطہ کریں',
        },
        {
          href: 'https://www.bbc.com/ws/languages',
          text: 'بی بی سی نیوز دیگر زبانوں میں',
        },
        {
          id: 'COOKIE_SETTINGS',
          href: '#',
          text: 'Do not share or sell my info',
          lang: 'en-GB',
        },
      ],
      copyrightText:
        'بی بی سی. بی بی سی بیرونی ویب سائٹس کے مواد کا ذمہ دار نہیں',
    },
    timezone: 'Asia/Karachi',
    navigation: [
      {
        title: 'صفحۂ اول',
        url: '/urdu',
      },
    ],
  },
};

export default withContext(service);
