import { getArticleId } from '#app/routes/utils/constructPageFetchUrl';

type Props = {
  enabled?: boolean;
  isAmp: boolean;
  isApp: boolean;
  isLite: boolean;
  pathname: string;
  articleType?: string;
};

const isAmpArticleOnwardJourneyEnabled = ({
  enabled,
  isAmp,
  isApp,
  isLite,
  pathname,
  articleType,
}: Props) =>
  enabled === true &&
  isAmp &&
  !isApp &&
  !isLite &&
  articleType === 'article' &&
  Boolean(getArticleId(pathname));

export default isAmpArticleOnwardJourneyEnabled;
