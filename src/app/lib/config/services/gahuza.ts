import latin from '../../../components/ThemeProvider/fontScripts/latin';
import '#psammead/moment-timezone-include/tz/GMT';
import '#lib/locales/moment/rw';
import withContext from '../../../contexts/utils/withContext';
import { DefaultServiceConfig } from '../../../models/types/serviceConfig';

export const service: DefaultServiceConfig = {
  default: {
    lang: `rw`,
    articleAuthor: 'https://www.facebook.com/bbcnews',
    articleTimestampPrefix: 'Vyavuguruwe ',
    articleTimestampSuffix: '',
    atiAnalyticsAppName: 'news-gahuza',
    atiAnalyticsProducerId: '40',
    atiAnalyticsProducerName: 'GAHUZA',
    chartbeatDomain: 'gahuza.bbc.co.uk',
    brandName: 'BBC News Gahuza',
    product: 'BBC News',
    serviceLocalizedName: 'Gahuza',
    defaultImage:
      'https://static.files.bbci.co.uk/ws/simorgh-assets/public/gahuza/images/metadata/poster-1024x576.png',
    defaultImageAltText: 'BBC News Gahuza',
    dir: `ltr`,
    externalLinkText: ', bivuye ahandi',
    imageCaptionOffscreenText: "Insiguro y'isanamu, ",
    videoCaptionOffscreenText: 'Insiguro ya video, ',
    audioCaptionOffscreenText: "Insiguro y'amajwi, ",
    defaultCaptionOffscreenText: 'Insiguro, ',
    imageCopyrightOffscreenText: 'Ahavuye isanamu, ',
    locale: `rw-RW`,
    // valid ISO 639-1 code - this is not the same as lang! see explanation in #3405
    isoLang: 'rw',
    datetimeLocale: `rw`,
    service: 'gahuza',
    serviceName: 'Gahuza',
    languageName: 'Kinyarwanda',
    twitterCreator: '@bbcgahuza',
    twitterSite: '@bbcgahuza',
    noBylinesPolicy:
      'https://www.bbc.com/gahuza/institutional-49283343#authorexpertise',
    publishingPrinciples: 'https://www.bbc.com/gahuza/institutional-49283343',
    isTrustProjectParticipant: true,
    script: latin,
    manifestPath: '/gahuza/manifest.json',
    swPath: '/sw.js',
    homePageTitle: "Urupapuro rw'itangiriro",
    showAdPlaceholder: true,
    showRelatedTopics: true,
    podcastPromo: {
      title: 'Whatsapp',
      brandTitle: 'WhatsApp channel ya BBC Gahuza ',
      brandDescription: 'Amakuru ya BBC Gahuza ako kanya kuri WhatsApp yawe',
      image: {
        src: 'https://ichef.bbci.co.uk/images/ic/$recipe/p0kqymfd.png',
        alt: 'BBC Gahuza WhatsApp',
      },
      linkLabel: {
        text: 'Kanda hano ujyeho',
        href: 'https://www.whatsapp.com/channel/0029VataD35JuyADtKHXNk0N',
      },
    },
    translations: {
      electionResultsBanner: {
        statesCounted: 'Intara {returned} kuri {total} zabaruwe',
        spread: 'Ikwirakwizwa',
        live: 'Ikibiriraho',
        liveUpdates: 'amakuru mashya',
        howItWorks: 'Uko aya matora akorwa',
        lastUpdated: 'Byavuguruwe: {{date}} isaha yaho (GMT+1)',
        resultsAwaiting: 'Ahategereje ibyavuyemo',
        results: 'Results',
        winner: 'Winner',
        dataDisputed: 'Disputed results',
        dataNotAvailable: 'The data is currently unavailable',
        tieCondition: 'No clear winner',
        seeFullResults: 'See full results',
        spreadDescription: '{achieved} of {total} states',
        title: 'Ibyavuye mu matora ya Nigeria 2027',
        votes: 'Amajwi',
      },
      and: 'na',
      readTime: {
        readTimePrefix: 'Igihe co gusoma',
        minute: 'iminota',
      },
      pagination: {
        previousPage: 'Subira inyuma',
        nextPage: 'Ibikurikira',
        pageXOfY: 'Page {x} ya {y}',
      },
      ads: {
        advertisementLabel: 'Kwamamaza',
      },
      seeAll: 'Raba vyose',
      home: `Urupapuro rw'itangiriro`,
      topicDiscovery: {
        heading: 'Menya byinshi',
        moreAboutTopic: 'Ibindi bijyanye na {topic}',
        fetchErrorMessage: 'Ntibyashoboye gufunguka. Ongera ugerageze',
      },
      googlePreferredSource: {
        linkText: 'Ongeraho nk’isoko wifuza kuri Google',
      },
      continueReading: 'Komeza usome',
      currentPage: 'Uru rupapuro',
      skipLinkText: 'Simbira ku birimwo',
      skipContent: {
        text: 'Simbuka %title% ukomeze',
        endTextVisuallyHidden: 'Iherezo rya %title%',
      },
      relatedContent: 'Ibindi bisa n’ibi',
      relatedTopics: 'Ibindi bisa n’ibi',
      showMore: 'Erekana ibindi',
      moreOnThis: '',
      navMenuText: 'Imice',
      liteSite: {
        onboardingMessage: `Uriko ubona ku rubuga aherekana amakuru mu nyandiko gusa, hakoresha uburyo buke. Ja ku rubuga nyamukuru ubone amakuru mu nyandiko iherekejwe n'amasanamu.`,
        toMainSite: 'Njana ku rubuga nyamukuru canke aho gusoma gusa',
        informationPage:
          'Ibindi vyerekeye ingene urwo rubuga rugutwara uburyo (ama mega) buke',
        informationPageLink: 'https://www.bbc.com/gahuza/articles/cn7y7pvem0vo',
        dataSaving: 'Ahagusaba uburyo (ama mega) buke',
        articleDataSavingLinkText: 'Inyandiko gusa',
      },
      mediaAssetPage: {
        mediaPlayer: 'Ibikinwa',
        audioPlayer: 'Kina amajwi',
        videoPlayer: 'Kina amasanamu',
      },
      liveExperiencePage: {
        liveLabel: 'Ikibiriraho',
        liveCoverage: `Amakuru y'ikibiriraho`,
        breaking: `Ivy'akakanya`,
        postedAt: 'Vyashizwe isaha',
        summary: 'Incamake',
        shareButtonText: 'Sangira',
        refreshButtonText: 'Inkuru ya vuba',
        visuallyHiddenButtonText: 'Raba inkuru ya vuba',
      },
      downloads: {
        instructions: 'You can download and view today’s news.',
        title: 'File Download',
      },
      gist: 'Incamake',
      error: {
        404: {
          statusCode: '404',
          title: 'Urubapuro ntirwabonetse',
          message:
            'Tubabarire ntidushoboye kukuronsa urupapuro warondera. Tugusavye kugerageza:',
          solutions: [
            'Turi kugenzura umuhora ulr',
            'Gufyonda ubuto refresh mu buryo bwawe bwa internet',
            'Kurondera uru rupapuro uciye mu buryo bwa BBC bwo kurondera',
          ],
          callToActionFirst: "Nk'ubundi buryo, tugusavye kuja kuri ",
          callToActionLinkText: 'BBC News Gahuza',
          callToActionLast: '',
          callToActionLinkUrl: 'https://www.bbc.com/gahuza',
        },
        500: {
          statusCode: '500',
          title: "Ikibazo c'ubuhinga bwacu",
          message:
            'Tubabarire ntidushoboye kukuronsa urupapuro warondera. Tugusavye kugerageza:',
          solutions: [
            'Gufyonda ubuto refresh mu buryo bwawe bwa internet',
            'Uragaruka hanyuma',
          ],
          callToActionFirst: "Nk'ubundi buryo, tugusavye kuja kuri ",
          callToActionLinkText: 'BBC News Gahuza',
          callToActionLast: '',
          callToActionLinkUrl: 'https://www.bbc.com/gahuza',
        },
      },
      byline: {
        articleInformation: 'Ibiranga iyi nkuru',
        author: 'Umwanditsi',
        listItemImage: 'Tondeka iyi nkuru, ifoto',
        published: 'Yatangajwe',
        reportingFrom: 'Yakoze inkuru ari',
        role: 'Igikorwa',
      },
      consentBanner: {
        privacy: {
          title: "Twaravuguriye ibijanye n'ubuzima bwite n'ibigenga Cookies",
          description: {
            uk: {
              first:
                "Twaragize ivyo duhindura ngirakamaro ku buzima bwite n'ibigenga Cookies kandi dushaka ko umenya ico ibi bisigura kuri wewe n'ibikuranga utanga",
              linkText: null,
              last: null,
              linkUrl: null,
            },
            international: {
              first:
                "Twaragize ivyo duhindura ngirakamaro ku buzima bwite n'ibigenga Cookies kandi dushaka ko umenya ico ibi bisigura kuri wewe n'ibikuranga utanga",
              linkText: null,
              last: null,
              linkUrl: null,
            },
          },
          accept: 'OK',
          reject: 'Menya ivyahindutse',
          rejectUrl: 'https://www.bbc.com/usingthebbc/privacy-policy/',
        },
        cookie: {
          amp: {
            accept: "Emera itkusanywa ry'ibikuranga hanyuma ubandanye",
            reject: "Anka ikusanywa ry'ibikuranga hanyuma ubandanye",
            initial: {
              title: 'Tumenyeshe nimba wemeye ko dukusanya ibikuranda kuri AMP',
              description: {
                first: "Twebwe n'abo dukorana dukoresha ikoranabuhinga, nka ",
                linkText: 'cookies',
                last: ", kandi tugatororokanya amakuru y'ibikorerwa kuri internet kugira tugufashe kworoherwa cane hamwe no kwihitiramwo ivyo uraba hamwe n'abarata ibidandazwa ushaka kubona. Tugusavye kutumenyesha ko uvyemeye.",
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              manage: 'Tunganya integurwa zanje',
            },
            manage: {
              title: 'Tunganya integurwa  ku mpapuro za AMP',
              description: {
                para1:
                  'Izi ntegurwa ziraba gusa impapuro za AMP. Urashobora gusabwa gusubira gutegura mu buryo ubishima iyo ugiye ku mpapuro za BBC zidakoresha AMP.',
                para2:
                  'Urupapuro ruhwahwutse rwa mobile wagiyeko rwatunganijwe hakoreshejwe ubuhinga bwa Google AMP.',
                heading2: 'Gukusanya ibikuranga ni ngombwa cane',
                para3:
                  "Kugira impapuro z'urubuga rwacu zikore, turabika amakuru amwe amwe ku cuma cawe utarinze kubitwemerera.",
                para4: {
                  text: "Soma ibindi vyinshi ku makuru ya nkenerwa tubika ku cuma cawe kugira impapuro z'imbuga zacu zikore neza.",
                  url: 'https://www.bbc.com/usingthebbc/cookies/strictly-necessary-cookies/',
                },
                para5:
                  'Dukoresha ububiko bwawe kugira tubike ku cuma cawe ivyo ushima wemeye.',
                heading3: 'Gukusanya amakuru ku buryo bwo guhitamwo',
                para6:
                  "Iyo wemeye ikusanywa ry'ibikuranga ku mpapuro za AMP uba wemeye yuko uturetse tukakwereka ibirangishwa bikwerekeye iyo uri hanze y'Ubwongereza.",
                para7: {
                  text: "Soma ibindi vyinshi ku kuntu dutegura ibirangishwa bikwerekeye kuri BBC hamwe n'abarangisha dukorana.",
                  url: 'https://www.bbc.com/usingthebbc/cookies/how-does-the-bbc-use-cookies-for-advertising/',
                },
                para8:
                  'Urashobora guhitamwo kutaronswa ibirangishwa bikwerekeye mu gufyonda "Anka ikusanywa ry\'ibikuranga hanyuma ubandanye" aho munsi. Twokumenyesha yuko uzoguma ubona ibirangishwa, ariko ntibizoba bikwerekeye bwite.',
                para9:
                  'Urashobora guhindura izi ntegurwa mu gukanda kuri "Ongera amahitamwo / Ntugurishire ibindanda" mu nyandiko zo munsi igihe cose ushatse.',
              },
            },
          },
          canonical: {
            title: 'Tumenyesha niba wemeye cookies',
            description: {
              uk: {
                first: 'Dukoresha ',
                linkText: 'cookies',
                last: ' kugira woroherwe bishoboka kuri internet. Tugusavye kutumenyesha niba wemeye ibi vyose bijanye na cookies.',
                linkUrl:
                  'https://www.bbc.co.uk/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              international: {
                first: 'Dukoresha ',
                linkText: 'cookies',
                last: ' kugira woroherwe bishoboka kuri internet. Tugusavye kutumenyesha niba wemeye ibi vyose bijanye na cookies.',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
            },
            accept: 'Ego, ndavyemeye',
            reject: 'Oya, njana aho bihindurirwa',
            rejectUrl:
              'https://www.bbc.com/usingthebbc/cookies/how-can-i-change-my-bbc-cookie-settings/',
          },
        },
      },
      media: {
        noJs: 'Ntibishobora gukina mu cuma cawe',
        contentExpired: 'Ibi ntibikiboneka.',
        contentNotYetAvailable: 'Ibi ntibiraboneka ngo bikinwe.',
        audio: 'Amajwi',
        photogallery: 'Amasanamu',
        video: 'Video',
        bbc_gahuza_radio: {
          title: 'Radio BBC Gahuza',
          subtitle:
            'Amakuru y’amahanga, ubusesenguzi, amakuru y’akarere k’ibiyaga bigari, ikinamico, ubuzima, imibereho y’abagore. Kuri FM no kuri internet.',
        },
        listen: 'Umviriza',
        watch: 'Raba',
        listenLive: 'Umviriza live',
        listenNext: 'Umva ibikurikira',
        liveLabel: 'IKIBIRIRAHO',
        nextLabel: 'IBIKURIKIRA',
        previousRadioShow: 'Ikiganiro ca radiyo giheruka',
        nextRadioShow: 'Ikiganiro ca radiyo gikurikira',
        duration: 'Umwanya bimara',
        recentEpisodes: 'Ibiganiro byashise',
        podcastExternalLinks: 'Iyi podcast iraboneka kandi kuri',
        download: 'Pakurura ikiganiro',
        closeVideo: 'Sohoka',
        endOfContentClose: 'Iyi nkuru irangiye. Sohoka',
      },
      socialEmbed: {
        caption: {
          textPrefixVisuallyHidden: 'Insiguro ya video, ',
          text: "Uragaba: Ibitangwa n'izindi mbuga bishobora kubamwo gutangaza",
          articleText: 'Uragaba: BBC ntibazwa ibiva ku zindi mbuga.',
          articleAdditionalText:
            'Ibiri kuri %provider_name% birashobora kubamwo kuranga ibicuruzwa.',
        },
        fallback: {
          text: 'Ibi ntibiboneka',
          linkText: 'Raba ibindi kuri %provider_name%',
          linkTextSuffixVisuallyHidden: ', bivuye ahandi',
          warningText: 'BBC ntibazwa ibivuye ku zindi mbuga.',
        },
        skipLink: {
          text: 'Tambuka %provider_name% ubutumwa',
          endTextVisuallyHidden: 'Impera ya %provider_name% ubutumwa',
        },
        consentBanner: {
          heading: 'Uremeye ibiri kuri [social_media_site]?',
          body: `Iyi nkuru irimwo ivyatanzwe na [social_media_site].  Dukeneye uruhusha rwawe imbere yuko bigushikira, kuko birashobora kuba bikoresha cookies hamwe n'ubundi buhinga.  Wobanza ugasoma aha [social_media_site] [link] amategeko agenga cookie [/link] [link] n'ayagenga ubuzima bwite [/link] imbere yuko wemera. Kugira ubibone hitamwo 'emera hanyuma ubandanye'.`,
          button: 'Emera ubandanye',
        },
      },
      include: {
        errorMessage:
          'Sorry, we can’t display this part of the story on this lightweight mobile page.',
        linkText: 'View the full version of the page to see all the content.',
      },
      topStoriesTitle: "Inkuru iri kw'isonga",
      featuresAnalysisTitle: 'Ivyo BBC Gahuza ibahitiramwo',
      latestMediaTitle: 'Ibiheruka',
      sport: {
        keyEventsTitle: "Ibyabaye by'ingenzi",
        matchSummary: 'Incamake y’umukino',
        assists: 'Imipira yatanze ibitego',
        penalties: 'Penaliti',
        ht: 'Igice cya mbere kirangiye',
        ft: 'Umukino urangiye',
        et: 'Igihe cy’inyongera',
        afterExtraTime: 'Nyuma y’igihe cy’inyongera',
        penaltyAbbreviation: 'PEN',
        ownGoal: 'igitego cyitsinze',
        versus: 'vs',
        kickOff: 'gutangira',
        timeToBeConfirmed: 'Igihe kizemezwa',
        teamToBeConfirmed: 'Ikipe izemezwa',
        afterFullTime: 'nyuma y’igihe cyuzuye',
        atFullTime: 'igihe cyuzuye',
        onPenalties: 'kuri penaliti',
        onAggregate: 'ku giteranyo',
        win: 'itsinda',
        winOnPenalties: {
          prefix: 'itsinda ku penaliti',
          suffix: '',
        },
        worldCupTeamNames: {
          algeria: 'Algeriya',
          argentina: 'Argentina',
          australia: 'Australia',
          austria: 'Austria',
          belgium: 'Ububiligi',
          'bosnia-herzegovina': 'Bosnia na Herzegovina',
          brazil: 'Brasil',
          canada: 'Canada',
          'cape-verde': 'Cabo Verde',
          colombia: 'Colombia',
          croatia: 'Croatia',
          curacao: 'Kurasawo',
          'czech-republic': 'Czechia',
          'dr-congo': 'Republika ya Demokrasi ya Kongo',
          ecuador: 'Ecuador',
          egypt: 'Misiri',
          england: 'Ubwongereza',
          france: 'Ubufaransa',
          germany: 'Ubudage',
          ghana: 'Ghana',
          haiti: 'Haiti',
          iran: 'Irani',
          iraq: 'Irake',
          'ivory-coast': "Côte d'Ivoire",
          japan: 'Ubuyapani',
          jordan: 'Jordan',
          mexico: 'Mexico',
          morocco: 'Maroke',
          netherlands: 'Ubuholandi',
          'new-zealand': 'New Zealand',
          norway: 'Norvege',
          panama: 'Panama',
          paraguay: 'Paraguay',
          portugal: 'Portugal',
          qatar: 'Qatar',
          'saudi-arabia': 'Saudi Arabia',
          scotland: 'Esikotilande',
          senegal: 'Senegal',
          'south-africa': "Afurika y'epfo",
          'south-korea': 'Republika ya Korea',
          spain: 'Espanye',
          sweden: 'Swede',
          switzerland: 'Ubusuwisi',
          tunisia: 'Tunisia',
          turkey: 'Turkey',
          uruguay: 'Uruguay',
          usa: 'USA',
          uzbekistan: 'Uzbekistan',
        },
        tournaments: {
          fifaWorldCup: "Igikombe c'isi ca FIFA",
        },
        stages: {
          groupStage: "Urwego rw'amatsinda",

          last32: 'Igice ca 16 gishira ica nyuma',
          last16: 'Igice ca 8 gishira ica nyuma',
          quarterFinals: 'Igice ca kane gishira ica nyuma',
          semiFinals: 'Igice ca kabiri gishira ica nyuma',
          final: 'Urukino rwa nyuma',
          thirdPlaceFinal: 'Ikibanza ca gatatu',
        },
      },
    },
    mostRead: {
      header: 'Izisomwa na benshi',
      lastUpdated: 'Ibiheruka kuvugururwa:',
      numberOfItems: 5,
      hasMostRead: true,
    },
    radioSchedule: {
      hasRadioSchedule: true,
      header: 'Ibiganiro bishya',
      durationLabel: 'Umwanya bimara %duration%',
    },
    recommendations: {
      header: 'Ibisomwa cane',
      skipLink: {
        text: 'Skip %title% and continue reading',
        endTextVisuallyHidden: 'End of %title%',
      },
    },
    footer: {
      trustProjectLink: {
        href: 'https://www.bbc.com/gahuza/institutional-49283343',
        text: 'Igituma ushobora kwizera BBC News',
      },
      externalLink: {
        href: 'https://www.bbc.com/editorialguidelines/guidance/links-and-feeds',
        text: "Soma ibijanye n'aho duhagaze ku mihora ijana ahandi",
      },
      links: [
        {
          href: 'https://www.bbc.com/gahuza/institutional-35754053',
          text: 'Ingingo zo gukoresha urubuga',
        },
        {
          href: 'https://www.bbc.com/gahuza/institutional-35754055',
          text: 'Ibijanye na BBC',
        },
        {
          href: 'https://www.bbc.com/gahuza/institutional-35754059',
          text: "Ibigenga n'ubuzima bwite",
        },
        {
          href: 'https://www.bbc.com/usingthebbc/cookies/',
          text: 'Cookies',
        },
        {
          href: 'https://www.bbc.co.uk/gahuza/send/u50853291',
          text: 'Vugana na BBC',
        },
        {
          href: 'https://www.bbc.com/ws/languages?xtor=CS1-13-[wsgahuza~N~A39~MBC]-[Owned]&utm_source=mktg',
          text: 'Bona amakuru mu zindi ndimi',
        },
        {
          id: 'COOKIE_SETTINGS',
          href: '#',
          text: 'Do not share or sell my info',
          lang: 'en-GB',
        },
      ],
      copyrightText: 'BBC. BBC ntibazwa ibivuye ku zindi mbuga.',
    },
    timezone: 'GMT',
    navigation: [
      {
        title: "Urupapuro rw'itangiriro",
        url: '/gahuza',
      },
    ],
  },
};

export default withContext(service);
