import { Services } from '#app/models/types/global';
import {
  PortraitVideoPageConfig,
  PortraitVideoPageData,
  PortraitVideoTopics,
} from './types';

type PortraitVideoPageModule = {
  default: PortraitVideoPageConfig;
};

export const MAX_ARTICLES_PER_SLICE = 24;

const isMissingServiceConfig = (error: unknown, service: Services) =>
  typeof error === 'object' &&
  error !== null &&
  'message' in error &&
  typeof error.message === 'string' &&
  error.message.includes(`Cannot find module './${service}'`);

export const getPortraitVideoPageData = async (
  service: Services,
  topics: PortraitVideoTopics,
): Promise<PortraitVideoPageData | undefined> => {
  try {
    const { default: config } = (await import(
      `./${service}`
    )) as PortraitVideoPageModule;

    return {
      pageTitle: config.pageTitle,
      slices: Object.entries(config.topicTitles).flatMap(([topicId, title]) => {
        const articles = topics[topicId];

        if (!articles?.length) return [];

        return {
          topicId,
          title,
          articles: [...articles]
            .sort(
              (articleA, articleB) =>
                Date.parse(articleB.published) - Date.parse(articleA.published),
            )
            .slice(0, MAX_ARTICLES_PER_SLICE)
            .map(article => ({
              ...article,
              title: config.formatTitle(article.title),
            })),
        };
      }),
    };
  } catch (error) {
    if (isMissingServiceConfig(error, service)) return undefined;

    throw error;
  }
};

export type {
  PortraitVideoArticle,
  PortraitVideoPageData,
  PortraitVideoTopics,
} from './types';
