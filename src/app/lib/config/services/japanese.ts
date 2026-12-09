import noAscendersOrDescenders from '../../../components/ThemeProvider/fontScripts/noAscOrDesc';
import '#psammead/moment-timezone-include/tz/Asia/Tokyo';
import 'moment/locale/ja';
import withContext from '../../../contexts/utils/withContext';
import { DefaultServiceConfig } from '../../../models/types/serviceConfig';

export const service: DefaultServiceConfig = {
  default: {
    lang: `ja`,
    articleAuthor: `https://www.facebook.com/bbcnews/`,
    articleTimestampPrefix: '更新',
    articleTimestampSuffix: '',
    atiAnalyticsAppName: 'news-japanese',
    atiAnalyticsProducerId: '56',
    atiAnalyticsProducerName: 'JAPANESE',
    chartbeatDomain: 'japanese.bbc.co.uk',
    brandName: 'BBCニュース',
    product: 'BBC News',
    serviceLocalizedName: 'ニュース',
    defaultImage:
      'https://static.files.bbci.co.uk/ws/simorgh-assets/public/japanese/images/metadata/poster-1024x576.png',
    defaultImageAltText: 'BBCニュース',
    dir: `ltr`,
    externalLinkText: ' は外部ページです',
    imageCaptionOffscreenText: '画像説明, ',
    videoCaptionOffscreenText: '動画説明, ',
    audioCaptionOffscreenText: '音声説明, ',
    defaultCaptionOffscreenText: 'キャプション, ',
    imageCopyrightOffscreenText: '画像提供, ',
    locale: `ja-JP`,
    // valid ISO 639-1 code - this is not the same as lang! see explanation in #3405
    isoLang: 'ja',
    datetimeLocale: `ja`,
    datetimeMonthDayFormat: 'M月D日',
    service: 'japanese',
    serviceName: 'Japan',
    languageName: 'Japanese',
    twitterCreator: '@bbcnewsjapan',
    twitterSite: '@bbcnewsjapan',
    noBylinesPolicy:
      'https://www.bbc.com/japanese/help-49677253#authorexpertise',
    publishingPrinciples: 'https://www.bbc.com/japanese/help-49677253',
    isTrustProjectParticipant: true,
    script: noAscendersOrDescenders,
    manifestPath: '/japanese/manifest.json',
    swPath: '/sw.js',
    homePageTitle: '最新ニュース',
    showAdPlaceholder: true,
    showRelatedTopics: true,
    translations: {
      and: 'と',
      readTime: {
        readTimePrefix: 'この記事は約',
        minute: '分で読めます',
      },
      pagination: {
        page: 'ページ',
        previousPage: '前に戻る',
        nextPage: '次へ',
        pageXOfY: 'ページ {x} ／ {y}',
      },
      ads: {
        advertisementLabel: '広告',
      },
      seeAll: '全ての記事を見る',
      home: 'ホーム',
      topicDiscovery: {
        heading: 'もっと見る',
        moreAboutTopic: '{topic} についてもっと',
        fetchErrorMessage: '読み込みに失敗しました。もう一度お試しください',
      },
      googlePreferredSource: {
        linkText: 'Googleで優先ソースとして追加',
      },
      currentPage: '現在のページ',
      skipLinkText: 'コンテンツへ移動',
      skipContent: {
        text: '%title%をスキップして続行',
        endTextVisuallyHidden: '%title%の終了',
      },
      relatedContent: '関連コンテンツ',
      relatedTopics: '関連トピックス',
      showMore: 'もっと見る',
      moreOnThis: '',
      navMenuText: 'ジャンル',
      mediaAssetPage: {
        mediaPlayer: 'メディアプレイヤー',
        audioPlayer: '音声プレイヤー',
        videoPlayer: '動画プレイヤー',
      },
      liveExperiencePage: {
        liveLabel: '実況中',
        liveCoverage: '関連実況',
        breaking: '速報',
        postedAt: '投稿時間',
        summary: '要点',
        shareButtonText: '共有する',
        refreshButtonText: '最新の投稿',
        visuallyHiddenButtonText: '新しい投稿があります',
      },
      downloads: {
        instructions: 'You can download and view today’s news.',
        title: 'File Download',
      },
      gist: '要点',
      error: {
        404: {
          statusCode: '404',
          title: 'ページが見つかりません',
          message:
            'お探しのページが見つかりません。こちらを開いてみてください:',
          solutions: [
            'URLを確認',
            'ブラウザのページ更新ボタンを押す',
            'BBC検索バーを使ってこのページを探す',
          ],
          callToActionFirst: 'あるいは ',
          callToActionLinkText: 'BBCニュース　ホームページ',
          callToActionLast: ' をご覧ください',
          callToActionLinkUrl: 'https://www.bbc.com/japanese',
        },
        500: {
          statusCode: '500',
          title: '"内部サーバーエラー"',
          message:
            '申し訳ありません。お探しのページは現在開くことができません。こちらをお試しください:',
          solutions: ['ブラウザのページ更新ボタンを押す', '後でまた開く'],
          callToActionFirst: 'あるいは ',
          callToActionLinkText: 'BBCニュース　ホームページ',
          callToActionLast: 'をご覧ください',
          callToActionLinkUrl: 'https://www.bbc.com/japanese',
        },
      },
      consentBanner: {
        privacy: {
          title: '個人情報とクッキーの方針を更新しました',
          description: {
            uk: {
              first:
                '本サイトの個人情報とクッキーに関する方針に重要な変更を加えました。これがあなたとあなたの情報にどう関わるか、こちらで説明します。',
              linkText: null,
              last: null,
              linkUrl: null,
            },
            international: {
              first:
                '本サイトの個人情報とクッキーに関する方針に重要な変更を加えました。これがあなたとあなたの情報にどう関わるか、こちらで説明します。',
              linkText: null,
              last: null,
              linkUrl: null,
            },
          },
          accept: 'OK',
          reject: '変更点を見る',
          rejectUrl: 'https://www.bbc.com/usingthebbc/privacy-policy/',
        },
        cookie: {
          amp: {
            accept: 'データ取得に同意して続ける',
            reject: 'データ取得を拒否して続ける',
            initial: {
              title: 'AMPのデータ取得に同意するか教えてください。',
              description: {
                first: '本サイトおよび提携サイトは ',
                linkText: 'クッキー',
                last: ' などの技術を使用し、あなたに最高のオンライン体験をご提供するためネット閲覧データを集め、あなたにあつらえてパーソナライズしたコンテンツや広告を表示します。これに同意するかお知らせください。',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              manage: '設定を管理する',
            },
            manage: {
              title: 'AMPの同意設定を管理する',
              description: {
                para1:
                  'こちらの設定はAMPのページにのみ使われます。AMPではないBBC.com上のページを開いた際には再度、環境設定を要求される場合があります。',
                para2:
                  '閲覧いただいた軽量化モバイルページはGoogle AMP技術を使って構築されています。',
                heading2: '必要不可欠なデータ取得',
                para3:
                  'サイト上ページの機能維持のため、読者の方の同意なしでご使用端末について限定的な情報を保存しています。',
                para4: {
                  text: 'サイト上のページを機能させるため保存する、読者の使用端末に関する必要不可欠な情報について、さらに読む。',
                  url: 'https://www.bbc.com/usingthebbc/cookies/strictly-necessary-cookies/',
                },
                para5:
                  '読者の使用端末の同意設定をローカル･ストレージに保存しています。',
                heading3: 'データ取得オプション',
                para6:
                  'AMPページ上のデータ取得に同意した場合、イギリス国外において、読者の関心に関連するパーソナライズ広告の表示に同意したことになります。',
                para7: {
                  text: 'BBCのパーソナライズ広告と広告パートナーについてもっと読む。',
                  url: 'https://www.bbc.com/usingthebbc/cookies/how-does-the-bbc-use-cookies-for-advertising/',
                },
                para8:
                  'パーソナライズ広告を拒否する場合はこの下の「データ取得を拒否して続ける」をクリックしてください。この場合、広告の表示は続きますが、パーソナライズはされません。',
                para9:
                  '広告の設定は、ページ最下部のフッターにある「広告について選ぶ／私の情報を第三者に提供しない」をいつでも選んで変更することができます。',
              },
            },
          },
          canonical: {
            title: 'クッキー使用に同意するか教えてください',
            description: {
              uk: {
                first: '本サイトでは最高のオンライン体験をご提供するため ',
                linkText: 'クッキー',
                last: ' を使用しています。すべてのクッキー使用に同意するか教えてください。',
                linkUrl:
                  'https://www.bbc.co.uk/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
              international: {
                first: '本サイトでは最高のオンライン体験をご提供するため ',
                linkText: 'クッキー',
                last: ' を使用しています。すべてのクッキー使用に同意するか教えてください。',
                linkUrl:
                  'https://www.bbc.com/usingthebbc/cookies/what-do-i-need-to-know-about-cookies/',
              },
            },
            accept: 'はい、同意します',
            reject: 'いいえ、設定ページを開いてください',
            rejectUrl:
              'https://www.bbc.com/usingthebbc/cookies/how-can-i-change-my-bbc-cookie-settings/',
          },
        },
      },
      media: {
        noJs: 'お使いの端末ではメディアプレイバックはご利用になれません',
        contentExpired: 'このコンテンツはもうご利用いただけません。',
        contentNotYetAvailable: 'このコンテンツはまだ再生できません。',
        audio: '音声',
        photogallery: '写真ギャラリー',
        video: 'ビデオ',
        listen: '聴く',
        watch: '観る',
        liveLabel: '生放送',
        nextLabel: '次の番組へ',
        previousRadioShow: '前のラジオ番組',
        nextRadioShow: '次のラジオ番組',
        duration: '所要時間',
        recentEpisodes: 'さらに',
        closeVideo: '閉じる',
        endOfContentClose: 'このコンテンツの終わり。閉じる',
      },
      socialEmbed: {
        caption: {
          textPrefixVisuallyHidden: '動画説明, ',
          text: 'ご注意：外部コンテンツには広告が含まれるかもしれません',
          articleText: 'ご注意: BBCは外部サイトの内容に責任を負いません。.',
          articleAdditionalText:
            '%provider_name%には広告が含まれる場合があります。',
        },
        fallback: {
          text: 'このコンテンツは開けません',
          linkText: '%provider_name%でさらに見る',
          linkTextSuffixVisuallyHidden: ', は外部ページです',
          warningText: 'BBCは外部サイトの内容に責任を負いません。',
        },
        skipLink: {
          text: '%provider_name% の投稿を飛ばす',
          endTextVisuallyHidden: '%provider_name% の投稿の終わり',
        },
        consentBanner: {
          heading: `[social_media_site] のコンテンツを表示しますか？`,
          body: `この記事には[social_media_site] 提供の内容が含まれます。クッキーや他の技術が使われている可能性があるため、あらゆる外部コンテンツ読み込みの前に、読者の方の同意をおたずねしています。同意する前に、 [social_media_site] の[link] クッキー方針[/link] および[link] プライバシー方針 [/link] を確認することも可能です。このコンテンツを見るには「同意して続ける」を選んでください。`,
          button: '同意して続ける',
        },
      },
      include: {
        errorMessage:
          'Sorry, we can’t display this part of the story on this lightweight mobile page.',
        linkText: 'View the full version of the page to see all the content.',
      },
      topStoriesTitle: 'トップ記事',
      featuresAnalysisTitle: '読み物・解説',
      latestMediaTitle: '最新動画',
      sport: {
        keyEventsTitle: '主な出来事',
        assists: 'アシスト',
        penalties: 'PK',
        ht: '前半終了',
        ft: '試合終了',
        et: '延長戦',
        afterExtraTime: '延長戦後',
        penaltyAbbreviation: 'PK',
        ownGoal: 'オウンゴール',
        versus: '対',
        kickOff: 'キックオフ',
        timeToBeConfirmed: '時間未定',
        teamToBeConfirmed: 'チーム未定',
        afterFullTime: '試合終了後',
        atFullTime: '試合終了時',
        onPenalties: 'PK戦で',
        onAggregate: '合計で',
        win: '勝利',
        winOnPenalties: {
          prefix: 'はPK戦で',
          suffix: 'で勝利',
        },
        worldCupTeamNames: {
          algeria: 'アルジェリア',
          argentina: 'アルゼンチン',
          australia: 'オーストラリア',
          austria: 'オーストリア',
          belgium: 'ベルギー',
          'bosnia-herzegovina': 'ボスニア・ヘルツェゴビナ',
          brazil: 'ブラジル',
          canada: 'カナダ',
          'cape-verde': 'カーボベルデ',
          colombia: 'コロンビア',
          croatia: 'クロアチア',
          curacao: 'キュラソー',
          'czech-republic': 'チェコ',
          'dr-congo': 'コンゴ民主共和国',
          ecuador: 'エクアドル',
          egypt: 'エジプト',
          england: 'イングランド',
          france: 'フランス',
          germany: 'ドイツ',
          ghana: 'ガーナ',
          haiti: 'ハイチ',
          iran: 'イラン',
          iraq: 'イラク',
          'ivory-coast': 'コートジボワール',
          japan: '日本',
          jordan: 'ヨルダン',
          mexico: 'メキシコ',
          morocco: 'モロッコ',
          netherlands: 'オランダ',
          'new-zealand': 'ニュージーランド',
          norway: 'ノルウェー',
          panama: 'パナマ',
          paraguay: 'パラグアイ',
          portugal: 'ポルトガル',
          qatar: 'カタール',
          'saudi-arabia': 'サウジアラビア',
          scotland: 'スコットランド',
          senegal: 'セネガル',
          'south-africa': '南アフリカ',
          'south-korea': '韓国',
          spain: 'スペイン',
          sweden: 'スウェーデン',
          switzerland: 'スイス',
          tunisia: 'チュニジア',
          turkey: 'トルコ',
          uruguay: 'ウルグアイ',
          usa: 'アメリカ合衆国',
          uzbekistan: 'ウズベキスタン',
        },
        tournaments: {
          fifaWorldCup: 'FIFAワールドカップ',
        },
        stages: {
          groupStage: 'グループステージ',
          last32: 'ベスト32',
          last16: 'ベスト16',
          quarterFinals: '準々決勝',
          semiFinals: '準決勝',
          final: '決勝',
          thirdPlaceFinal: '3位決定',
        },
      },
    },
    mostRead: {
      header: '注目の記事',
      lastUpdated: '最終更新:',
      numberOfItems: 10,
      hasMostRead: true,
    },
    radioSchedule: {
      hasRadioSchedule: false,
    },
    recommendations: {
      header: '読まれた記事ランキング',
      skipLink: {
        text: 'Skip %title% and continue reading',
        endTextVisuallyHidden: 'End of %title%',
      },
    },
    weather: {
      title: '天気',
      defaultLocation: '1850147',
    },
    footer: {
      trustProjectLink: {
        href: 'https://www.bbc.com/japanese/help-49677253',
        text: 'BBCニュースが信頼できる理由',
      },
      externalLink: {
        href: 'https://www.bbc.com/japanese/help-33991539',
        text: '本サイトの外部リンク方針はこちら',
      },
      links: [
        {
          href: 'https://www.bbc.com/japanese/help-33991540',
          text: '利用条件',
        },
        {
          href: 'https://www.bbcworldnews-japan.com/about_us/',
          text: 'BBCについて',
        },
        {
          href: 'https://www.bbc.com/japanese/help-33991542',
          text: '個人情報取り扱い方針',
        },
        {
          href: 'https://www.bbc.com/usingthebbc/cookies/',
          text: 'クッキー',
        },
        {
          href: 'https://www.bbc.co.uk/contact',
          text: 'BBC に連絡する',
        },
        {
          href: 'https://www.bbc.com/ws/languages',
          text: 'BBCニュースを他言語で読む',
        },
        {
          id: 'COOKIE_SETTINGS',
          href: '#',
          text: 'Do not share or sell my info',
          lang: 'en-GB',
        },
      ],
      copyrightText: 'BBC.　BBCは外部サイトの内容に責任を負いません。',
    },
    timezone: 'Asia/Tokyo',
    navigation: [
      {
        title: 'ホーム',
        url: '/japanese',
      },
    ],
  },
};

export default withContext(service);
