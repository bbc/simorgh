import '#psammead/moment-timezone-include/tz/Asia/Baku';
import '#lib/locales/moment/az';
import latinWithDiacritics from '../../../components/ThemeProvider/fontScripts/latinWithDiacritics';
import withContext from '../../../contexts/utils/withContext';
import { DefaultServiceConfig } from '../../../models/types/serviceConfig';

export const service: DefaultServiceConfig = {
  default: {
    lang: `az`,
    articleAuthor: 'https://www.facebook.com/bbcnews',
    articleTimestampPrefix: 'Yeniləndi',
    articleTimestampSuffix: '',
    atiAnalyticsAppName: 'news-azeri',
    atiAnalyticsProducerId: '6',
    atiAnalyticsProducerName: 'AZERI',
    chartbeatDomain: 'azeri.bbc.co.uk',
    brandName: 'BBC News Azərbaycanca',
    product: 'BBC News',
    serviceLocalizedName: 'Azərbaycanca',
    defaultImage:
      'https://static.files.bbci.co.uk/ws/simorgh-assets/public/azeri/images/metadata/poster-1024x576.png',
    defaultImageAltText: 'BBC News Azərbaycanca',
    dir: `ltr`,
    externalLinkText: ', BBC-dən kənar',
    imageCaptionOffscreenText: 'Şəklin alt yazısı, ',
    videoCaptionOffscreenText: 'Videonun alt yazısı, ',
    audioCaptionOffscreenText: 'Audionun alt yazısı, ',
    defaultCaptionOffscreenText: 'Altyazı, ',
    imageCopyrightOffscreenText: 'Şəklin mənbəyi, ',
    locale: `az-AZ`,
    // valid ISO 639-1 code - this is not the same as lang! see explanation in #3405
    isoLang: 'az',
    datetimeLocale: `az`,
    service: 'azeri',
    serviceName: 'Azərbaycanca',
    languageName: 'Azerbaijani',
    twitterCreator: '@bbcazeri',
    twitterSite: '@bbcazeri',
    noBylinesPolicy:
      'https://www.bbc.com/azeri/institutional-49283479#authorexpertise',
    publishingPrinciples: 'https://www.bbc.com/azeri/institutional-49283479',
    isTrustProjectParticipant: true,
    script: latinWithDiacritics,
    manifestPath: '/azeri/manifest.json',
    swPath: '/sw.js',
    homePageTitle: 'Xəbərlər, Qaynar Xəbərlər, Analiz, Video',
    showAdPlaceholder: true,
    showRelatedTopics: true,
    podcastPromo: {
      title: 'WhatsApp reklamı',
      brandTitle: 'WhatsApp kanalımızı izləyin',
      brandDescription:
        'BBC News Azərbaycancanın xəbərlərini indi telefonunuzda ala bilərsiniz.',
      image: {
        src: 'https://ichef.bbc.co.uk/images/ic/$recipe/p0lq79gb.png',
        alt: 'BBC News Azarbaycancanin Whatsapp kanalina qosulun',
      },
      linkLabel: {
        text: 'Buradan izləyin',
        href: 'https://www.whatsapp.com/channel/0029Vb6Ewy00lwgwO4iuS32p',
      },
      skipLink: {
        text: '%title%-ı bağlayın  və oxumağa davam edin',
        endTextVisuallyHidden: '%title%-ın sonu',
      },
    },
    translations: {
      and: 'və',
      readTime: {
        readTimePrefix: 'Oxuma vaxtı',
        minute: 'dəq',
      },
      pagination: {
        page: 'səhifə',
        previousPage: 'Geriyə',
        nextPage: 'Növbəti',
        pageXOfY: 'səhifə {x} haqqında {y}',
      },
      ads: {
        advertisementLabel: 'Reklam',
      },
      seeAll: 'Hamısına baxın',
      home: 'Xəbərlər',
      topicDiscovery: {
        heading: 'Daha çox kəşf et',
        moreAboutTopic: '{topic} haqqında daha çox',
        fetchErrorMessage:
          'Yükləmə uğursuz oldu. Zəhmət olmasa yenidən yoxlayın',
      },
      googlePreferredSource: {
        linkText: 'Google-da üstün tutulan mənbə kimi əlavə et',
      },
      currentPage: 'Hazırda olduğunuz səhifə',
      skipLinkText: 'Mətnə keçid',
      skipContent: {
        text: '%title% keç və davam et',
        endTextVisuallyHidden: '%title% sonu',
      },
      relatedContent: 'Bu barədə daha geniş',
      relatedTopics: 'Əlaqəli mövzular',
      showMore: 'Daha çox göstər',
      moreOnThis: '',
      navMenuText: 'Bölümlər',
      liteSite: {
        onboardingMessage:
          'Siz bu veb saytın daha az data sərf edən mətn versiyasına baxırsınız. Bütün şəkil və videoları özündə əks etdirən əsas versiyaya baxın.',
        toMainSite: 'Məni əsas vebsaytına apar',
        informationPage:
          'Bu data qənaət edən versiya haqqında daha çox məlumat əldə edin',
        dataSaving: 'Data qənaəti versiyası',
      },
      mediaAssetPage: {
        mediaPlayer: 'Media player',
        audioPlayer: 'Audio player',
        videoPlayer: 'Video player',
      },
      liveExperiencePage: {
        liveLabel: 'Canlı',
        liveCoverage: 'Canlı reportaj',
        breaking: 'Təcili xəbər',
        postedAt: 'Xəbərin vaxtı',
        summary: 'Xülasə',
        shareButtonText: 'Paylaş',
        refreshButtonText: 'Ən son post',
        visuallyHiddenButtonText: 'Yeni paylaşım mövcuddur',
      },
      downloads: {
        instructions: 'You can download and view today’s news.',
        title: 'File Download',
      },
      gist: 'Xülasə',
      error: {
        404: {
          statusCode: '404',
          title: 'Səhifəni tapmaq mümkün deyil',
          message:
            'Bağışlayın, axtardığınız səhifəni sizə çatdırmaq imkanında deyilik. Lütfən, cəhd edin:',
          solutions: [
            'URL ünvanının təkrar yoxlanması',
            'Brauzerinizdə yeniləmə düyməsinin basılması',
            'BBC-nin axtarış alətindən istifadə edərək bu səhifənin axtarılması',
          ],
          callToActionFirst: 'Əks halda, lütfən, ',
          callToActionLinkText: 'BBC News Azərbaycanca baş səhifəsinə',
          callToActionLast: ' keçin',
          callToActionLinkUrl: 'https://www.bbc.com/azeri',
        },
        500: {
          statusCode: '500',
          title: 'Daxili server səhvi',
          message:
            'Bağışlayın, hazırda axtardığınız səhifəni sizə çatdırmaq imkanında deyilik. Lütfən, cəhd edin:',
          solutions: [
            'Brauzerinizdə yeniləmə düyməsinin basılması',
            'Sonra təkrar qayıtma',
          ],
          callToActionFirst: 'Əks halda, lütfən, ',
          callToActionLinkText: 'BBC News Azərbaycanca baş səhifəsinə',
          callToActionLast: ' keçin',
          callToActionLinkUrl: 'https://www.bbc.com/azeri',
        },
      },
      byline: {
        articleInformation: 'Məqalə barədə məlumat',
        author: 'Müəllif',
        listItemImage: 'Siyahı elementi, foto',
        published: 'Çap edildi',
        reportingFrom: 'Məkan',
        role: 'Vəzifə',
      },
      consentBanner: {
        privacy: {
          title: 'Biz Məxfilik və Kukilər (Cookies) Siyasətimizi yeniləmişik.',
          description: {
            uk: {
              first:
                'Biz Məxfilik və Kukilər Siyasətimizə bəzi mühüm dəyişiklər etmişik və bunun siz və sizə aid məlumatlar üçün nə demək olduğunu bilməyinizi istəyirik.',
              linkText: null,
              last: null,
              linkUrl: null,
            },
            international: {
              first:
                'Biz Məxfilik və Kukilər Siyasətimizə bəzi mühüm dəyişiklər etmişik və bunun siz və sizə aid məlumatlar üçün nə demək olduğunu bilməyinizi istəyirik.',
              linkText: null,
              last: null,
              linkUrl: null,
            },
          },
          accept: 'OK',
          reject: 'Nəyin dəyişdiyini öyrənin',
          rejectUrl: 'https://www.bbc.com/usingthebbc/privacy-policy/',
        },
        cookie: {
          amp: {
            accept: 'Məlumat toplanmasına razılaşın və davam edin',
            reject: 'Məlumat toplanmasını rədd edin və davam edin',
            initial: {
              title: 'AMP-də məlumat toplanmasına razı olduğunuzu bildirin',
              description: {
                first: 'Biz və partnyorlarımız ',
                linkText: 'kukilər',
                last: ' kimi texnologiyalardan istifadə edərək sizə ən yaxşı onlayn təcrübəni vermək, məzmunu və reklamları sizə uyğunlaşdırmaq üçün brauzerinizdən axtarış məlumatlarını toplayırıq. Buna razı olduğunuzu, lütfən, bizə bildirin.',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              manage: 'Seçimlərimi idarə edin',
            },
            manage: {
              title: 'AMP səhifələrindəki razılıq seçimlərini idarə edin',
              description: {
                para1:
                  'Bu seçimlər yalnız AMP səhifələrə aiddir. BBC-nin qeyri-AMP səhifələrinə keçərkən bu seçimləri yenidən təyin etməyiniz xahiş oluna bilər.',
                para2:
                  'Açdığınız mobil səhifə Google AMP texnologiyası istifadə olunmaqla hazırlanıb.',
                heading2: 'Olduqca zəruri məlumatların toplanması',
                para3:
                  'Veb səhifələrimizin işləməsi üçün bəzi məhdud məlumatları razılığınız olmadan cihazınızda saxlayırıq.',
                para4: {
                  text: 'Veb səhifələrimizin işləməsi üçün cihazınızda saxladığımız lazımi məlumatlar haqqında daha ətraflı oxuyun.',
                  url: 'https://www.bbc.com/usingthebbc/cookies/strictly-necessary-cookies/',
                },
                para5:
                  'Seçim üstünlüklərinizi cihazınızda saxlamaq üçün lokal yaddaşdan istifadə edirik.',
                heading3: 'Əlavə məlumat toplanması',
                para6:
                  'AMP səhifələrdə məlumatların toplanmasına razılıq verdiyinizdə Birləşmiş Krallığın xaricində olduğunuz vaxt sizə uyğun, fərdiləşdirilmiş reklamın göstərilməsinə icazə vermis olursunuz.',
                para7: {
                  text: 'BBC-də və reklam partnyorlarımızda reklamı necə fərdiləşdirdiyimiz barədə daha ətraflı oxuyun.',
                  url: 'https://www.bbc.com/usingthebbc/cookies/how-does-the-bbc-use-cookies-for-advertising/',
                },
                para8:
                  'Aşağıdakı “Məlumat toplanmasını rədd edin və davam edin” düyməsinə basaraq fərdi reklam almamağı seçə bilərsiniz. Lütfən nəzərə alın ki, bu halda fərdiləşdirilməmiş reklam hələ də görünəcək.',
                para9:
                  'Səhifənin altında "Reklam Seçimləri / Məlumatımı satmayın" düyməsinə basaraq bu seçimləri istənilən vaxt dəyişə bilərsiniz.',
              },
            },
          },
          canonical: {
            title: 'Kukilərlə razı olduğunuzu bizə bildirin',
            description: {
              uk: {
                first: 'Biz ',
                linkText: 'kukilərdən',
                last: ' sizə ən yaxşı onlayn təcrübəni vermək üçün istifadə edirik. Lütfən, bütün bu kukilərlə razı olduğunuzu bizə bildirin.',
                linkUrl:
                  'https://www.bbc.co.uk/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              international: {
                first: 'Biz ',
                linkText: 'kukilərdən',
                last: ' sizə ən yaxşı onlayn təcrübəni vermək üçün istifadə edirik. Lütfən, bütün bu kukilərlə razı olduğunuzu bizə bildirin.',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
            },
            accept: 'Bəli, razıyam',
            reject: 'Xeyr, kökləmələrə keçin',
            rejectUrl:
              'https://www.bbc.com/usingthebbc/cookies/how-can-i-change-my-bbc-cookie-settings/',
          },
        },
      },
      media: {
        noJs: 'Sizin qurğunuzda yenidən səsləndirmə mümkün deyil',
        contentExpired: 'Bu proqramı izləmək/dinləmək artıq mümkün deyil.',
        contentNotYetAvailable:
          'Bu proqramı izləmək/dinləmək hələlik mümkün deyil.',
        audio: 'Audio',
        photogallery: 'Foto-qalereya',
        video: 'Video',
        listen: 'Listen',
        watch: 'İzləyin',
        liveLabel: 'CANLI',
        nextLabel: 'NEXT',
        previousRadioShow: 'Previous radio show',
        nextRadioShow: 'Next radio show',
        duration: 'Duration',
        recentEpisodes: 'Daha ətraflı',
        closeVideo: 'Bağla',
        endOfContentClose: 'Bu məzmunun sonu. Bağla',
      },
      socialEmbed: {
        caption: {
          textPrefixVisuallyHidden: 'Videonun alt yazısı, ',
          text: 'Xəbərdarlıq : Üçüncü tərəfin məzmununda reklam ola bilər',
          articleText:
            'Xəbərdarlıq : BBC kənar saytların məzmununa görə cavabdeh deyil.',
          articleAdditionalText: '%provider_name% məzmununda reklam ola bilər.',
        },
        fallback: {
          text: 'Məzmun mövcud deyil',
          linkText: 'Daha çoxu üçün %provider_name%',
          linkTextSuffixVisuallyHidden: ', BBC-dən kənar',
          warningText: 'BBC kənar saytların məzmununa məsul deyil.',
        },
        skipLink: {
          text: 'Paylaşımını ötürün %provider_name%',
          endTextVisuallyHidden: 'Paylaşımın sonu %provider_name%',
        },
        consentBanner: {
          heading: '[social_media_site] məzmununa icazə varmı?',
          body: `Bu məqalədə [social_media_site] məzmunu mövcuddur.  Nə isə yüklənməmişdən əvvəl icazənizi istəyirik, çünki onlar kukilərdən və digər texnologiyalardan istifadə edə bilərlər. Qəbul etməzdən əvvəl [social_media_site] [link] kuki siyasəti [/link] və [link] gizlilik siyasəti [/link] barədə oxumaq istəyə bilərsiniz. Bu məzmunu görmək üçün "qəbul edin və davam edin".`,
          button: 'Qəbul edin və davam edin',
        },
      },
      include: {
        errorMessage:
          'Sorry, we can’t display this part of the story on this lightweight mobile page.',
        linkText: 'View the full version of the page to see all the content.',
      },
      topStoriesTitle: 'Digər xəbərlər',
      featuresAnalysisTitle: 'Bunları da oxuyun',
      ugc: {
        // Optional
        optional: 'vacib deyil',

        // File upload
        fileUploadLiveRegionText: `Göndərdikləriniz bunlardır: `,
        fileUploadListHeading: `Göndərdikləriniz bunlardır:`,
        fileUploadButton: 'Faylı seçin',

        // Submit button
        submitButton: 'Göndərin',

        // Messaging
        referenceNumber: 'İstinad nömrəniz',
        retentionPeriodDays: `Bizə göndərdiyiniz məlumatları {{days}} günədək saxlayacağıq. Ondan istifadə etmədiyimiz halda bizə göndərdiyiniz bu və digər məlumatları siləcəyik.`,
        privacyInfoHtml: `Sizin məlumatlarınızı qoruyuruq – ətraflı {{privacyInfoLink}} oxuyun.`,
        emailToHtml: `Fikrinizi dəyişsəniz və ya məlumatlarınızdan istifadə etməyimizi istəmirsinizsə, {{emailLink}} emailinə yazın. İstinad nömrənizi də qeyd edin.`,
        removalGuidelineText: `Lakin proqramlarımız və ya saytımız üçün məlumat göndərmisinizsə və biz ondan istifadə etmişiksə, onu silmək mümkün olmayacaq.`,

        // Form Screen
        dataPolicyHeading: 'Bizim informasiya siyasə timiz',

        // Uploading Screen
        uploadingHeading: 'Yüklənir',
        uploadingDescription: 'Zəhmət olmasa, yüklənmə bitənədək gözləyin.',

        // Success Screen
        successHeading: 'Mesaj göndərildi!',
        successDescription: 'Əlaqə saxladığınız üçün təşəkkür edirik.',
        privacyPolicyLinkHref: 'https://www.bbc.com/usingthebbc/privacy',
        privacyPolicyLinkText: 'Məxfilik siyasətimizi',
      },
      sport: {
        keyEventsTitle: 'Əsas hadisələr',
        matchSummary: 'Matçın xülasəsi',
        assists: 'Asistlər',
        penalties: 'Penaltilər',
        ht: 'Birinci hissənin sonu',
        ft: 'Oyunun sonu',
        et: 'Əlavə vaxt',
        afterExtraTime: 'Əlavə vaxtdan sonra',
        penaltyAbbreviation: 'PEN',
        ownGoal: 'öz qapısına qol',
        versus: 'qarşı',
        kickOff: 'başlanğıc',
        timeToBeConfirmed: 'Vaxt təsdiqlənəcək',
        teamToBeConfirmed: 'Komanda təsdiqlənəcək',
        afterFullTime: 'tam vaxtdan sonra',
        atFullTime: 'tam vaxtda',
        onPenalties: 'penaltilərlə',
        onAggregate: 'ümumi hesabla',
        win: 'qalib gəlir',
        winOnPenalties: {
          prefix: 'penaltilərlə',
          suffix: 'qalib gəlir',
        },
        worldCupTeamNames: {
          algeria: 'Əlcəzair',
          argentina: 'Argentina',
          australia: 'Avstraliya',
          austria: 'Avstriya',
          belgium: 'Belçika',
          'bosnia-herzegovina': 'Bosniya və Herseqovina',
          brazil: 'Braziliya',
          canada: 'Kanada',
          'cape-verde': 'Kapo Verde',
          colombia: 'Kolumbiya',
          croatia: 'Xorvatiya',
          curacao: 'Kurasao',
          'czech-republic': 'Çex Respublikası',
          'dr-congo': 'Konqo DR',
          ecuador: 'Ekvador',
          egypt: 'Misir',
          england: 'İngiltərə',
          france: 'Fransa',
          germany: 'Almaniya',
          ghana: 'Qana',
          haiti: 'Haiti',
          iran: 'İran',
          iraq: 'İraq',
          'ivory-coast': 'Fil Dişi Sahili',
          japan: 'Yaponiya',
          jordan: 'İordaniya Haşimilər Krallığı',
          mexico: 'Meksika',
          morocco: 'Mərakeş',
          netherlands: 'Niderland',
          'new-zealand': 'Yeni Zelandiya',
          norway: 'Norveç',
          panama: 'Panama',
          paraguay: 'Paraqvay',
          portugal: 'Portuqaliya',
          qatar: 'Qətər',
          'saudi-arabia': 'Səudiyyə Ərəbistanı',
          scotland: 'Şotlandiya',
          senegal: 'Seneqal',
          'south-africa': 'Cənubi Afrika',
          'south-korea': 'Cənubi Koreya',
          spain: 'İspaniya',
          sweden: 'İsveç',
          switzerland: 'İsveçrə',
          tunisia: 'Tunis',
          turkey: 'Türkiyə',
          uruguay: 'Uruqvay',
          usa: 'ABŞ',
          uzbekistan: 'Özbəkistan',
        },
        tournaments: {
          fifaWorldCup: 'FİFA Dünya Kuboku',
        },
        stages: {
          groupStage: 'Qrup mərhələsi',
          last32: '1/16 mərhələ',
          last16: '1/8 final',
          quarterFinals: 'Dörddə bir final',
          semiFinals: 'Yarımfinal',
          final: 'Final',
          thirdPlaceFinal: 'Üçüncü yer',
        },
      },
    },
    mostRead: {
      header: 'Geniş oxunanlar',
      lastUpdated: 'Ən son yeniləmə:',
      numberOfItems: 5,
      hasMostRead: true,
    },
    radioSchedule: {
      hasRadioSchedule: false,
    },
    recommendations: {
      header: 'Ən çox oxunan',
      skipLink: {
        text: 'Skip %title% and continue reading',
        endTextVisuallyHidden: 'End of %title%',
      },
    },
    weather: {
      title: 'Hava',
      defaultLocation: '587084',
    },
    footer: {
      trustProjectLink: {
        href: 'https://www.bbc.com/azeri/institutional-49283479',
        text: 'BBC News-a niyə etibar etməlisiniz',
      },
      externalLink: {
        href: 'https://www.bbc.com/editorialguidelines/guidance/links-and-feeds',
        text: 'Bizim kənar keçidlərə dair yanaşmamız barədə oxuyun.',
      },
      links: [
        {
          href: 'https://www.bbc.com/azeri/institutional-37131047',
          text: 'İstifadə qaydaları',
        },
        {
          href: 'https://www.bbc.com/azeri/institutional-37131049',
          text: 'BBC haqqında',
        },
        {
          href: 'https://www.bbc.com/azeri/institutional-37131051',
          text: 'Məxfilik siyasəti',
        },
        {
          href: 'https://www.bbc.com/usingthebbc/cookies/',
          text: 'Cookies',
        },
        {
          href: 'https://www.bbc.co.uk/azeri/send/u50853225',
          text: 'BBC ilə Əlaqə',
        },
        {
          href: 'https://www.bbc.com/ws/languages',
          text: 'BBC News digər dillərdə',
        },
        {
          id: 'COOKIE_SETTINGS',
          href: '#',
          text: 'Do not share or sell my info',
          lang: 'en-GB',
        },
      ],
      copyrightText: 'BBC. BBC kənar saytların məzmununa məsul deyil.',
    },
    timezone: 'Asia/Baku',
    navigation: [
      {
        title: 'Xəbərlər',
        url: '/azeri',
      },
    ],
  },
};

export default withContext(service);
