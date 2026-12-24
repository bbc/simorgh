import { getArticleId } from '#app/routes/utils/constructPageFetchUrl';

type Props = {
  enabled?: boolean;
  isAmp: boolean;
  isApp: boolean;
  isLite: boolean;
  pathname: string;
  articleType?: string;
};

const isLiteArticleOnwardJourneyEnabled = ({
  enabled,
  isAmp,
  isApp,
  isLite,
  pathname,
  articleType,
}: Props) =>
  enabled === true &&
  isLite &&
  !isAmp &&
  !isApp &&
  articleType === 'article' &&
  Boolean(getArticleId(pathname));

export default isLiteArticleOnwardJourneyEnabled;
