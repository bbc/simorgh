import { ArticleFreshness, ATIData } from '#app/components/ATIAnalytics/types';

const HOUR_IN_MS = 60 * 60 * 1000;

export const addArticleFreshnessToUrl = ({
  url,
  freshness,
}: {
  url: string;
  freshness?: ArticleFreshness;
}) => (freshness ? `${url}&experience_presentation=${freshness}` : url);

const getArticleFreshness = ({
  contentType,
  timeUpdated,
  referenceTime = Date.now(),
}: Pick<ATIData, 'contentType' | 'timeUpdated'> & {
  referenceTime?: number;
}): ArticleFreshness | undefined => {
  if (contentType !== 'article' || !timeUpdated) return undefined;

  const age = referenceTime - Date.parse(timeUpdated);

  if (!Number.isFinite(age) || age < 0) return undefined;
  if (age < 24 * HOUR_IN_MS) return 'superFresh';
  if (age < 72 * HOUR_IN_MS) return 'Fresh';

  return 'stale';
};

export default getArticleFreshness;
