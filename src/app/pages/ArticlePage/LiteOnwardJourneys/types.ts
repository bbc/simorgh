export type LiteOnwardJourneyKind =
  | 'topStoriesAndFeatures'
  | 'latestMedia'
  | 'mostRead'
  | 'recommendations';

export type LiteOnwardJourneySection =
  | 'topStories'
  | 'features'
  | 'latestMedia'
  | 'mostRead'
  | 'recommendations';

export type SectionTracking = { click: string; view: string };

export type LiteOnwardJourneyContainerConfig = {
  kind: LiteOnwardJourneyKind;
  url: string;
  articleId: string;
  limit?: number;
  classes: Record<string, string>;
  tracking: Partial<Record<LiteOnwardJourneySection, SectionTracking>>;
};

export const CONTAINER_ATTRIBUTE = 'data-lite-oj';
export const CONFIG_ATTRIBUTE = 'data-lite-oj-config';
export const SECTION_ATTRIBUTE = 'data-lite-oj-section';
export const LIST_ATTRIBUTE = 'data-lite-oj-list';

export const TRACKING_PLACEHOLDERS = {
  text: 'LITEOJTEXT',
  resourceId: 'LITEOJID',
  position: '987654321',
  itemCount: '987654322',
};

export const DYNAMIC_CLASS_NAMES = [
  'item',
  'content',
  'rank',
  'link',
  'promoHeading',
  'live',
  'livePulse',
  'liveText',
  'visuallyHidden',
  'mediaInfo',
  'timestamp',
] as const;
