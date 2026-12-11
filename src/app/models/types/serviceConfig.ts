import { CollapsibleNavigationSection } from '#app/components/CollapsibleNavigation/types';
import { PromotionalBannerConfig } from '#app/components/PromotionalBanner/index.types';
import {
  Services,
  ServicesWithNoVariants,
  SerbianService,
  ChineseService,
  ZhongwenService,
  UkrainianService,
  UzbekService,
  Direction,
  Variants,
  Navigation,
} from './global';
import { Translations } from './translations';

export type DefaultServiceConfig = {
  [_key in ServicesWithNoVariants['variant']]: ServiceConfig;
};

export type SerbianConfig = {
  [_key in SerbianService['variant']]: ServiceConfig;
};

export type ChineseConfig = {
  [_key in ChineseService['variant']]: ServiceConfig;
};

export type ZhongwenConfig = {
  [_key in ZhongwenService['variant']]: ServiceConfig;
};

export type UkrainianConfig = {
  [_key in UkrainianService['variant']]: ServiceConfig;
};

// Uzbek originally only supported Cyrillic script, so its config had a single 'default' entry.
// When Latin transliteration was introduced, 'cyr' and 'lat' variants were added and 'default'
// was kept as a legacy alias for the Cyrillic config. It is not a routable URL variant —
// UzbekService['variant'] covers only the two routable variants: 'cyr' and 'lat'.
export type UzbekConfig = {
  default: ServiceConfig;
} & {
  [_key in UzbekService['variant']]: ServiceConfig;
};

export type ServiceConfig = {
  lang: string;
  articleAuthor: string;
  articleTimestampPrefix?: string;
  articleTimestampSuffix?: string;
  atiAnalyticsAppName: string;
  atiAnalyticsProducerId: string;
  atiAnalyticsProducerName?: string;
  chartbeatDomain: string;
  brandName: string;
  product: string;
  serviceLocalizedName?: string;
  defaultImage: string;
  defaultImageAltText: string;
  dir: Direction;
  externalLinkText: string;
  imageCaptionOffscreenText: string;
  videoCaptionOffscreenText: string;
  audioCaptionOffscreenText: string;
  defaultCaptionOffscreenText: string;
  imageCopyrightOffscreenText: string;
  locale: string;
  isoLang?: string | null;
  datetimeLocale: string;
  serviceDatetimeLocale?: string;
  datetimeMonthDayFormat?: string;
  service: Services;
  serviceName: string;
  serviceLang?: string;
  languageName: string;
  altCalendar?: {
    formatDate: (gregorianMoment: unknown) => string | null;
  };
  twitterCreator: string;
  twitterSite: string;
  noBylinesPolicy?: string | null;
  publishingPrinciples?: string | null;
  isTrustProjectParticipant: boolean;
  script: object;
  manifestPath?: string;
  swPath?: string;
  homePageTitle: string;
  passportHomes?: string[];
  iTunesAppId?: number;
  showAdPlaceholder: boolean;
  showRelatedTopics: boolean;
  podcastPromo?: PodcastPromo;
  disclaimer?: {
    para1: {
      text: string;
      url: string;
      isExternal: boolean;
    };
    para2: string;
  };
  translations: Translations;
  mostRead: MostRead;
  radioSchedule?: RadioSchedule;
  recommendations?: Recommendations;
  footer: Footer;
  collapsibleNavigation?: CollapsibleNavigationSection[];
  navigation?: Navigation[];
  scriptLink?: {
    text: string;
    variant: Variants;
  };
  timezone: string;
  liveRadioOverrides?: {
    masterBrand: {
      [key: string]: string;
    };
  };
  googleSiteVerification?: string;
  promotionalBanner?: PromotionalBannerConfig;
  electionBanner?: {
    title?: string;
    heights?: {
      desktop: number;
      tablet: number;
      mobile: number;
    };
    electionThingIds?: string[];
    electionCurationIds?: string[];
    iframeSrc?: string;
    iframeDevSrc?: string;
    assocPressIframeSrc?: string;
  };
  articleMessageBanners?: ArticleMessageBannerConfig[];
  electionResults?: {
    // About-tag thingIds of articles that show the native election results banner
    thingIds: string[];
    // Optional link for the 'LIVE updates' call to action
    liveLink?: string;
  };
  resonanceEnabled?: boolean;
};

export type ArticleMessageBannerConfig = {
  thingIds: string[];
  linkHref: string;
  heading: string;
  linkText: string;
  description?: string;
  image?: string;
};

export type PodcastPromo = {
  title: string;
  brandTitle: string;
  brandDescription: string;
  image: {
    src: string;
    alt: string;
  };
  linkLabel: {
    text: string;
    href: string;
  };
  skipLink?: {
    text: string;
    endTextVisuallyHidden: string;
  };
};

export interface MostRead {
  header: string;
  lastUpdated: string;
  numberOfItems: number;
  hasMostRead: boolean;
}

export interface RadioSchedule {
  hasRadioSchedule?: boolean;
  frequenciesPageUrl?: string;
  frequenciesPageLabel?: string;
  header?: string;
  durationLabel?: string;
}

export interface Recommendations {
  header?: string;
  skipLink?: {
    text: string;
    endTextVisuallyHidden: string;
  };
}

export interface FooterLink {
  href: string;
  text: string;
  id?: string | null;
  lang?: string;
}

export interface Footer {
  trustProjectLink?: FooterLink;
  externalLink?: FooterLink;
  links?: FooterLink[];
  extraLinks?: FooterLink[];
  copyrightText?: string;
  collectiveNewsroomText?: string;
}
