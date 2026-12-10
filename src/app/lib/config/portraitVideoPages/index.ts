import { Services } from '#app/models/types/global';
import {
  PortraitVideoPageConfig,
  PortraitVideoPageData,
  PortraitVideoArticle,
  PortraitVideoTopic,
  PortraitVideoTopics,
} from './types';

type PortraitVideoPageModule = {
  default: PortraitVideoPageConfig;
};

export const MAX_ARTICLES_PER_SLICE = 24;
export const MIN_ARTICLES_PER_SLICE = 6;

const isMissingServiceConfig = (error: unknown, service: Services) =>
  typeof error === 'object' &&
  error !== null &&
  'message' in error &&
  typeof error.message === 'string' &&
  error.message.includes(`Cannot find module './${service}'`);

const isPortraitVideoTopic = (
  topic: PortraitVideoArticle[] | PortraitVideoTopic,
): topic is PortraitVideoTopic =>
  !Array.isArray(topic) &&
  typeof topic.title === 'string' &&
  Array.isArray(topic.items);

const formatArticles = (
  articles: PortraitVideoArticle[],
  config: PortraitVideoPageConfig,
) =>
  [...articles]
    .sort(
      (articleA, articleB) =>
        Date.parse(articleB.published) - Date.parse(articleA.published),
    )
    .slice(0, MAX_ARTICLES_PER_SLICE)
    .map(article => ({
      ...article,
      title: config.formatTitle(article.title),
    }));

export const getPortraitVideoPageData = async (
  service: Services,
  topics: PortraitVideoTopics,
): Promise<PortraitVideoPageData | undefined> => {
  try {
    const { default: config } = (await import(
      `./${service}`
    )) as PortraitVideoPageModule;

    const topicEntries: [
      string,
      PortraitVideoArticle[] | PortraitVideoTopic,
    ][] = Object.values(topics).every(Array.isArray)
      ? Object.entries(config.topicTitles).map(
          ([topicId, title]): [string, PortraitVideoTopic] => [
            topicId,
            {
              title,
              items: Array.isArray(topics[topicId]) ? topics[topicId] : [],
            },
          ],
        )
      : Object.entries(topics);

    return {
      pageTitle: config.pageTitle,
      slices: topicEntries.flatMap(([topicId, topic]) => {
        const resolvedTopic = isPortraitVideoTopic(topic)
          ? topic
          : {
              title: config.topicTitles[topicId],
              items: topic,
            };

        const { title, items } = resolvedTopic;

        if (!title || items.length < MIN_ARTICLES_PER_SLICE) return [];

        return {
          topicId,
          title,
          articles: formatArticles(items, config),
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
