import latinWithDiacritics from '../../../components/ThemeProvider/fontScripts/latinWithDiacritics';
import '#psammead/moment-timezone-include/tz/GMT';
import withContext from '../../../contexts/utils/withContext';
import 'moment/locale/fr';
import { DefaultServiceConfig } from '../../../models/types/serviceConfig';

export const service: DefaultServiceConfig = {
  default: {
    lang: `fr`,
    articleAuthor: 'https://www.facebook.com/bbcnews',
    articleTimestampPrefix: 'Mise à jour',
    articleTimestampSuffix: '',
    atiAnalyticsAppName: 'news-afrique',
    atiAnalyticsProducerId: '3',
    atiAnalyticsProducerName: 'AFRIQUE',
    chartbeatDomain: 'afrique.bbc.co.uk',
    brandName: 'BBC News Afrique',
    product: 'BBC News',
    serviceLocalizedName: 'Afrique',
    defaultImage:
      'https://static.files.bbci.co.uk/ws/simorgh-assets/public/afrique/images/metadata/poster-1024x576.png',
    defaultImageAltText: 'BBC News Afrique',
    dir: `ltr`,
    externalLinkText: ', externe',
    imageCaptionOffscreenText: 'Légende image, ',
    videoCaptionOffscreenText: 'Légende vidéo, ',
    audioCaptionOffscreenText: 'Légende audio, ',
    defaultCaptionOffscreenText: 'Légende, ',
    imageCopyrightOffscreenText: 'Crédit photo, ',
    locale: `fr`,
    // valid ISO 639-1 code - this is not the same as lang! see explanation in #3405
    isoLang: 'fr',
    datetimeLocale: `fr`,
    service: 'afrique',
    serviceName: 'Afrique',
    languageName: 'French',
    twitterCreator: '@bbcafrique',
    twitterSite: '@bbcafrique',
    noBylinesPolicy:
      'https://www.bbc.com/afrique/institutionelles-49283281#authorexpertise',
    publishingPrinciples:
      'https://www.bbc.com/afrique/institutionelles-49283281',
    isTrustProjectParticipant: true,
    script: latinWithDiacritics,
    manifestPath: '/afrique/manifest.json',
    swPath: '/sw.js',
    homePageTitle: 'Accueil',
    showAdPlaceholder: true,
    showRelatedTopics: true,
    electionBanner: {
      assocPressIframeSrc:
        'https://interactives.apelections.org/election-results/customers/layouts/organization-layouts/published/108620/33244.html',
      title: 'Élections de 2026 aux États-Unis',
      electionThingIds: ['19994837-27b8-463f-965d-fbb0ac1622a3'],
      electionCurationIds: [
        'urn:bbc:vivo:curation:92e189ac-6957-4846-9a80-85c1d1c9b18e',
      ],
    },
    podcastPromo: {
      title: 'Promotion WhatsApp',
      brandTitle: 'BBC Afrique est sur WhatsApp',
      brandDescription: 'Des informations vérifiées à portée de main',
      image: {
        src: 'https://ichef.bbc.co.uk/images/ic/$recipe/p0lp89nq.jpg',
        alt: `BBC News Afrique Whatsapp : L'information sur votre téléphone`,
      },
      linkLabel: {
        text: 'Cliquez ici et abonnez-vous !',
        href: 'https://www.whatsapp.com/channel/0029Vb5lcPBIHphLRjicWN1K',
      },
      skipLink: {
        text: 'Ignorer %title% et continuer la lecture',
        endTextVisuallyHidden: 'Fin de %title%',
      },
    },
    translations: {
      electionResultsBanner: {
        statesCounted: '{returned} États sur {total} dépouillés',
        spread: 'Répartition',
        live: 'En direct',
        liveUpdates: 'mises à jour',
        howItWorks: 'Comment fonctionne cette élection',
        lastUpdated: 'Dernière mise à jour : {{date}} heure locale (GMT+1)',
        resultsAwaiting: 'Résultats en attente',
        results: 'Results',
        winner: 'Vainqueur',
        dataDisputed: 'Disputed results',
        dataNotAvailable: 'The data is currently unavailable',
        tieCondition: 'No clear winner',
        seeFullResults: 'See full results',
        spreadDescription: '{achieved} of {total} states',
        title: 'Résultats de la présidentielle nigériane 2027',
        votes: 'Votes',
      },
      and: 'et',
      readTime: {
        readTimePrefix: 'Temps de lecture',
        minute: 'min',
      },
      pagination: {
        page: 'Page',
        previousPage: 'Page précédente',
        nextPage: 'Page suivante',
        pageXOfY: 'Page {x} de {y}',
      },
      ads: {
        advertisementLabel: 'Publicités',
      },
      seeAll: 'Tout voir',
      home: 'Accueil',
      topicDiscovery: {
        heading: 'Découvrir davantage',
        moreAboutTopic: 'Plus sur {topic}',
        fetchErrorMessage: 'Échec du chargement. Veuillez réessayer',
      },
      googlePreferredSource: {
        linkText: 'Ajouter comme source préférée sur Google',
      },
      continueReading: 'Continuer la lecture',
      currentPage: 'Page en cours',
      skipLinkText: 'Aller au contenu',
      skipContent: {
        text: 'Ignorer %title% et continuer',
        endTextVisuallyHidden: 'Fin de %title%',
      },
      relatedContent: 'Lire plus',
      relatedTopics: 'Sujets associés',
      showMore: 'Afficher plus',
      moreOnThis: '',
      navMenuText: 'Rubriques',
      liteSite: {
        onboardingMessage:
          'Vous visualisez une version texte de ce site web qui utilise moins de données. Voir la version principale du site, avec toutes les images et vidéos.',
        toMainSite: 'Me rediriger vers le site principal',
        informationPage: 'En savoir plus sur cette version économe en données',
        informationPageLink:
          'https://www.bbc.com/afrique/articles/c861e868x5eo',
        dataSaving: 'Lire uniquement le texte pour utiliser moins de données',
        articleDataSavingLinkText:
          'Lire uniquement le texte pour utiliser moins de données',
        switch: {
          textOnly: 'Site texte uniquement',
          fullSite: 'Version complète',
        },
      },
      mediaAssetPage: {
        mediaPlayer: 'Lecteur média',
        audioPlayer: 'Lecteur audio',
        videoPlayer: 'Lecteur vidéo',
      },
      liveExperiencePage: {
        liveLabel: 'En direct',
        liveCoverage: 'En direct',
        breaking: 'Urgent',
        postedAt: 'Posté à',
        summary: 'Points clés',
        shareButtonText: 'Partager',
        refreshButtonText: 'Dernier message',
        visuallyHiddenButtonText: 'Nouveau message disponible',
      },
      downloads: {
        instructions: 'You can download and view today’s news.',
        title: 'File Download',
      },
      gist: 'Points clés',
      error: {
        404: {
          statusCode: '404',
          title: 'La page ne peut pas être trouvée',
          message:
            "Désolé, nous ne pouvons pas afficher la page que vous cherchez. Essayez s'il vous plaît:",
          solutions: [
            "Double vérification de l'url",
            "Cliquez sur le bouton d'actualisation de votre navigateur",
            "Recherche de cette page à l'aide de la barre de recherche de la BBC",
          ],
          callToActionFirst:
            "Vous pouvez également consulter le page d'accueil du site ",
          callToActionLinkText: 'BBC News Afrique',
          callToActionLast: '',
          callToActionLinkUrl: 'https://www.bbc.com/afrique',
        },
        500: {
          statusCode: '500',
          title: 'Erreur interne du serveur',
          message:
            "Désolé, nous sommes actuellement dans l'impossibilité d'afficher la page que vous recherchez. Essayez s'il vous plaît:",
          solutions: [
            "Cliquez sur le bouton d'actualisation de votre navigateur",
            'Revenir plus tard',
          ],
          callToActionFirst:
            "Vous pouvez également consulter le page d'accueil du site ",
          callToActionLinkText: 'BBC News Afrique',
          callToActionLast: '',
          callToActionLinkUrl: 'https://www.bbc.com/afrique',
        },
      },
      consentBanner: {
        privacy: {
          title:
            'Nous avons mis à jour nos politiques de confidentialité et de cookies',
          description: {
            uk: {
              first:
                "Nous avons apporté d'importants changements à notre politique de confidentialité et de cookies et nous voulons que vous sachiez ce que cela signifie pour vous et vos données.",
              linkText: null,
              last: null,
              linkUrl: null,
            },
            international: {
              first:
                "Nous avons apporté d'importants changements à notre politique de confidentialité et de cookies et nous voulons que vous sachiez ce que cela signifie pour vous et vos données.",
              linkText: null,
              last: null,
              linkUrl: null,
            },
          },
          accept: 'OK',
          reject: 'Découvrez ce qui a changé',
          rejectUrl: 'https://www.bbc.com/usingthebbc/privacy-policy/',
        },
        cookie: {
          amp: {
            accept: 'Accepter la collecte de données et continuer.',
            reject: 'Rejeter la collecte de données et continuer.',
            initial: {
              title:
                "Faites nous savoir que vous êtes d'accord pour la collecte de données  sur cette page (AMP)",
              description: {
                first:
                  'Nous et nos partenaires utilisons des technologies, comme ',
                linkText: 'cookies',
                last: ", et collectons des données de navigation pour vous offrir la meilleure expérience en ligne et pour personnaliser le contenu et la publicité qui vous sont présentés. Veuillez nous faire savoir si vous êtes d'accord.",
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              manage: 'Gérer mes paramêtres',
            },
            manage: {
              title: 'Gérer les paramêtres de consentement sur les pages AMP',
              description: {
                para1:
                  "Ces paramêtres s'appliquent aux pages AMP seulement. On peut vous demander de définir ces préférences encore quand vous visitez une page non AMP de la BBC.",
                para2:
                  'La page mobile légère que vous avez visitée a été construite en utilisant la technologie AMP de Google.',
                heading2: 'Une collecte de données strictement nécessaire',
                para3:
                  'Pour que nos pages web fonctionnent, nous stockons certaines informations limitées sur votre appareil sans votre consentement.',
                para4: {
                  text: 'En savoir plus sur les informations essentielles que nous stockons sur votre appareil pour faire fonctionner nos pages web.',
                  url: 'https://www.bbc.com/usingthebbc/cookies/strictly-necessary-cookies/',
                },
                para5:
                  'Nous utilisons le stockage local pour enregistrer vos préférences de consentement sur votre appareil.',
                heading3: 'Collecte de données optionnelles',
                para6:
                  'Lorsque vous consentez à la collecte de données sur les pages AMP, vous nous autorisez à afficher des publicités personnalisées qui vous concernent lorsque vous êtes en dehors du Royaume-Uni.',
                para7: {
                  text: 'En savoir plus sur la façon dont nous personnalisons les publicités à la BBC et chez nos partenaires publicitaires.',
                  url: 'https://www.bbc.com/usingthebbc/cookies/how-does-the-bbc-use-cookies-for-advertising/',
                },
                para8:
                  'Vous pouvez choisir de ne pas recevoir d\'annonces personnalisées en cliquant sur "Refuser la collecte de données et continuer" ci-dessous. Veuillez noter que vous verrez toujours des annonces, mais qu\'elles ne seront pas personnalisées pour vous.',
                para9:
                  'Vous pouvez à tout moment modifier ces paramètres en cliquant sur "Choix de la publicité / Ne pas vendre mes informations" dans le pied de page.',
              },
            },
          },
          canonical: {
            title: 'Faites-nous savoir que vous acceptez les cookies',
            description: {
              uk: {
                first: 'Nous utilisons ',
                linkText: 'cookies',
                last: ' pour vous offrir la meilleur expérience en ligne. Veuillez nous faire savoir si vous acceptez tous ces cookies.',
                linkUrl:
                  'https://www.bbc.co.uk/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              international: {
                first: 'Nous utilisons ',
                linkText: 'cookies',
                last: ' pour vous offrir la meilleur expérience en ligne. Veuillez nous faire savoir si vous acceptez tous ces cookies.',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
            },
            accept: "Oui, j'accepte",
            reject: 'Non, dirigez-moi vers les réglages',
            rejectUrl:
              'https://www.bbc.com/usingthebbc/cookies/how-can-i-change-my-bbc-cookie-settings/',
          },
        },
      },
      media: {
        noJs: 'Pour regarder ce contenu, veuillez activer JavaScript ou essayer un autre navigateur.',
        contentExpired: "Ce contenu n'est pas disponible",
        contentNotYetAvailable: 'Ce programme ne peut être joué maintenant.',
        audio: 'Audio',
        photogallery: 'Galerie de photos',
        video: 'Vidéo',
        bbc_afrique_radio: {
          title: 'BBC Afrique Radio',
          subtitle: 'Infos, musique et sports',
        },
        bbc_afrique_tv: {
          title: 'Cash Éco',
          subtitle:
            'Cash éco vous propose chaque jour un résumé de l’actualité économique et financière.',
        },
        listen: 'Ecoutez',
        watch: 'Suivez',
        listenLive: 'Suivre le direct',
        liveLabel: 'EN DIRECT',
        nextLabel: 'SUIVANT',
        previousRadioShow: 'Emission de radio précédente',
        nextRadioShow: 'Emission de radio suivante',
        duration: 'Durée',
        recentEpisodes: 'Editions Précédentes',
        closeVideo: 'Sortir',
        endOfContentClose: 'Fin de ce contenu. Sortir',
      },
      socialEmbed: {
        caption: {
          textPrefixVisuallyHidden: 'Légende vidéo, ',
          text: 'Attention: le contenu externe peut contenir des messages publicitaires',
          articleText:
            "Attention: La BBC n'est pas responsable du contenu des sites externes.",
          articleAdditionalText:
            'Le contenu du site %provider_name% peut contenir des publicités.',
        },
        fallback: {
          text: "Ce contenu n'est pas disponible",
          linkText: 'Voir plus sur %provider_name%',
          linkTextSuffixVisuallyHidden: ', lien externe',
          warningText:
            "La BBC n'est pas responsable du contenu des sites externes.",
        },
        skipLink: {
          text: 'Ignorer %provider_name% publication',
          endTextVisuallyHidden: 'Fin de %provider_name% publication',
        },
        consentBanner: {
          heading: 'Autoriser le contenu de [social_media_site]?',
          body: `This article contains content provided by [social_media_site].  We ask for your permission before anything is loaded, as they may be using cookies and other technologies.  You may want to read the [social_media_site] [link] cookie policy [/link] and [link] privacy policy [/link] before accepting. To view this content choose 'accept and continue'.`,
        },
      },
      include: {
        errorMessage: `Désolé, nous ne pouvons pas afficher cette partie de l'article sur cette page mobile légère.`,
        linkText:
          'Consultez la version complète de la page pour voir tout le contenu.',
      },
      topStoriesTitle: 'À la une',
      featuresAnalysisTitle: 'Le choix de la rédaction',
      sport: {
        keyEventsTitle: 'Faits marquants',
        matchSummary: 'Résumé du match',
        assists: 'Passes décisives',
        penalties: 'Tirs au but',
        ht: 'Mi-temps',
        ft: 'Fin du match',
        et: 'Prolongation',
        afterExtraTime: 'Après prolongation',
        penaltyAbbreviation: 'PEN',
        ownGoal: 'but contre son camp',
        venue: 'Stade',
        attendance: 'Affluence',
        versus: 'contre',
        kickOff: 'coup d’envoi',
        timeToBeConfirmed: 'Heure à confirmer',
        teamToBeConfirmed: 'Équipe à confirmer',
        afterFullTime: 'après le temps réglementaire',
        atFullTime: 'à la fin du temps réglementaire',
        onPenalties: 'aux tirs au but',
        onAggregate: 'sur l’ensemble des matchs',
        win: 'gagne',
        winOnPenalties: {
          prefix: 'gagne',
          suffix: 'aux tirs au but',
        },
        worldCupTeamNames: {
          algeria: 'Algérie',
          argentina: 'Argentine',
          australia: 'Australie',
          austria: 'Autriche',
          belgium: 'Belgique',
          'bosnia-herzegovina': 'Bosnie-Herzégovine',
          brazil: 'Brésil',
          canada: 'Canada',
          'cape-verde': 'Cap-Vert',
          colombia: 'Colombie',
          croatia: 'Croatie',
          curacao: 'Curaçao',
          'czech-republic': 'Rép. tchèque',
          'dr-congo': 'RD du Congo',
          ecuador: 'Équateur',
          egypt: 'Égypte',
          england: 'Angleterre',
          france: 'France',
          germany: 'Allemagne',
          ghana: 'Ghana',
          haiti: 'Haïti',
          iran: 'Iran',
          iraq: 'Iraq',
          'ivory-coast': "Côte d'Ivoire",
          japan: 'Japon',
          jordan: 'Jordanie',
          mexico: 'Mexique',
          morocco: 'Maroc',
          netherlands: 'Pays-Bas',
          'new-zealand': 'Nouvelle-Zélande',
          norway: 'Norvège',
          panama: 'Panama',
          paraguay: 'Paraguay',
          portugal: 'Portugal',
          qatar: 'Qatar',
          'saudi-arabia': 'Arabie saoudite',
          scotland: 'Écosse',
          senegal: 'Sénégal',
          'south-africa': 'Afrique du Sud',
          'south-korea': 'Rép. de Corée',
          spain: 'Espagne',
          sweden: 'Suède',
          switzerland: 'Suisse',
          tunisia: 'Tunisie',
          turkey: 'Turquie',
          uruguay: 'Uruguay',
          usa: 'États-Unis',
          uzbekistan: 'Ouzbékistan',
        },
        tournaments: {
          fifaWorldCup: 'Coupe du Monde FIFA',
        },
        stages: {
          groupStage: 'Phase de poules',
          last32: '16èmes de finale',
          last16: '8èmes de finale',
          quarterFinals: 'Quarts de finale',
          semiFinals: 'Demi-finales',
          thirdPlaceFinal: 'Troisième place',
          final: 'Finale',
        },
      },
    },
    mostRead: {
      header: 'Les plus populaires',
      lastUpdated: 'Dernière mise à jour:',
      numberOfItems: 5,
      hasMostRead: true,
    },
    radioSchedule: {
      hasRadioSchedule: true,
      header: 'Journaux et Magazines',
      durationLabel: 'Durée %duration%',
    },
    recommendations: {
      header: 'Les plus lus',
      skipLink: {
        text: 'Skip %title% and continue reading',
        endTextVisuallyHidden: 'End of %title%',
      },
    },
    footer: {
      trustProjectLink: {
        href: 'https://www.bbc.com/afrique/institutionelles-49283281',
        text: 'Pourquoi vous pouvez faire confiance à BBC News',
      },
      externalLink: {
        href: 'https://www.bbc.com/editorialguidelines/guidance/links-and-feeds',
        text: 'Découvrez notre approche en matière de liens externes.',
      },
      links: [
        {
          href: 'https://www.bbc.com/afrique/institutionelles-36826639',
          text: "Conditions d'utilisation",
        },
        {
          href: 'https://www.bbc.com/afrique/institutionelles-36826641',
          text: 'A propos de la BBC',
        },
        {
          href: 'https://www.bbc.com/afrique/institutionelles-36826642',
          text: 'Politique de confidentialité',
        },
        {
          href: 'https://www.bbc.com/usingthebbc/cookies/',
          text: 'Cookies',
        },
        {
          href: 'https://www.bbc.co.uk/afrique/send/u50853159',
          text: 'Contactez la BBC',
        },
        {
          href: 'https://www.bbc.com/afrique.lite',
          text: 'Lire en version allégée',
        },
        {
          href: 'https://www.bbc.com/ws/languages',
          text: 'Autres langues',
        },
        {
          id: 'COOKIE_SETTINGS',
          href: '#',
          text: 'Do not share or sell my info',
          lang: 'en-GB',
        },
      ],
      copyrightText:
        "BBC. La BBC n'est pas responsable du contenu des sites externes.",
    },
    timezone: 'GMT',
    navigation: [
      {
        title: 'Accueil',
        url: '/afrique',
      },
    ],
  },
};

export default withContext(service);
