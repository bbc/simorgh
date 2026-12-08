export type PortraitVideoArticle = {
  url: string;
  title: string;
  duration: string;
  published: string;
  imgSrc: string;
  imgAlt: string;
  videoId?: string;
  versionId?: string;
};

export type PortraitVideoTopics = Record<string, PortraitVideoArticle[]>;

export type PortraitVideoSlice = {
  topicId: string;
  title: string;
  articles: PortraitVideoArticle[];
};

export type PortraitVideoPageConfig = {
  pageTitle: string;
  topicTitles: Record<string, string>;
  formatTitle: (title: string) => string;
};

export type PortraitVideoPageData = {
  pageTitle: string;
  slices: PortraitVideoSlice[];
};
