import { OEmbedData } from '#app/components/Embeds/types';
import {
  MediaBlock,
  MediaCollection,
  PortraitClipMediaBlock,
} from '#app/components/MediaLoader/types';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import { LiveRadioTipoBlock } from '#app/models/types/media';
import { RadioScheduleData } from '#app/models/types/radioSchedule';
import { MostReadData } from '../../components/MostRead/types';

// This maps to the Summary type definition from the BFF
interface BaseSummary {
  imageUrl: string;
  link: string;
  imageAlt: string;
  description?: string;
  title: string;
  id?: string;
  type: string;
  firstPublished?: string | number;
  lastPublished?: string | number;
  duration?: string | number;
  isLive?: boolean;
  position?: number;
}

export type RelatedTopicLink = {
  url: string;
  scheme?: string;
  host?: string;
  path?: string;
};

export type RelatedTopic = {
  link: RelatedTopicLink;
  title: string;
};

export interface Summary extends BaseSummary {
  mediaType?: 'audio' | 'video' | 'photogallery';
  lazy?: boolean;
  headingLevel?: number;
  readTime?: number;
  eventTrackingData?: EventTrackingData;
  visualProminence?: VisualProminence | string;
  isPortraitImage?: boolean;
  inSituMedia?: MediaBlock[];
  relatedTopic?: RelatedTopic | null;
}

export const VISUAL_STYLE = {
  NONE: 'NONE',
  BANNER: 'BANNER',
  COLLECTION: 'COLLECTION',
  LINKS: 'LINKS',
  FEED: 'FEED',
  RANKED: 'RANKED',
  INSITU: 'INSITU',
} as const;

export const VISUAL_PROMINENCE = {
  MINIMUM: 'MINIMUM',
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  MAXIMUM: 'MAXIMUM',
} as const;

export const INTENT = {
  MEDIA_PLAYER: 'MEDIA_PLAYER',
} as const;

export type VisualStyle = keyof typeof VISUAL_STYLE;

export type VisualProminence = keyof typeof VISUAL_PROMINENCE;

export type Intent = keyof typeof INTENT;

// This maps to the Curation type definition in the BFF
export interface BaseCuration {
  summaries?: Summary[];
  visualStyle?: VisualStyle | string;
  visualProminence: VisualProminence | string;
  intent?: Intent | string;
  curationId?: string;
  title?: string;
  link?: string;
  position: number;
  activePage?: number;
  pageCount?: number;
  curationType?: string;
  mostRead?: MostReadData;
  radioSchedule?: RadioScheduleData[];
  embed?: OEmbedData;
  portraitVideo?: {
    blocks: PortraitClipMediaBlock[];
  };
  contentType?: string;
  pageTitle?: string;
  mediaCollection?: (MediaCollection | LiveRadioTipoBlock)[];
  associatedContent?: {
    uri?: string;
  };
  isVideoCollection?: boolean;
}

export interface Curation extends BaseCuration {
  topStoriesTitle?: string;
  curationLength?: number;
  nthCurationByStyleAndProminence?: number;
  renderVisuallyHiddenH2Title?: boolean;
}
