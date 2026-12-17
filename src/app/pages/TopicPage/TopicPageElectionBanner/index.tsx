import { use } from 'react';
import ElectionBanner from '#app/components/ElectionBanner';
import isElectionBannerVisible from '#app/components/ElectionBanner/utilities';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useToggle from '#app/hooks/useToggle';
import { ElectionResults } from '#app/models/types/elections';
import ArticleElectionResults from '#app/pages/ArticlePage/ArticleElectionResults';
import './index.scss';

type Props = {
  curationIds: string[];
  results?: ElectionResults | null;
};

// Results from the BFF show whenever the toggle is on. Otherwise the Associated Press
// banner is eligible when one of the page's curations matches the service's configured ones.
const TopicPageElectionBanner = ({ curationIds, results }: Props) => {
  const { electionBanner } = use(ServiceContext);
  const { isLite } = use(RequestContext);
  const { enabled: electionBannerEnabled } = useToggle('electionBanner');

  if (isLite) return null;

  if (electionBannerEnabled && results) {
    return <ArticleElectionResults results={results} variant="topic" />;
  }

  const shouldShowElectionBanner =
    Boolean(electionBanner?.assocPressIframeSrc) &&
    isElectionBannerVisible({
      curationIds,
      electionBannerEnabled,
      electionCurationIds: electionBanner?.electionCurationIds,
    });

  if (!shouldShowElectionBanner) return null;

  return (
    <ElectionBanner
      overrideClassnames={{
        assocPressWrapper: 'topic-page-election-banner',
        title: 'topic-page-election-banner-title',
      }}
    />
  );
};

export default TopicPageElectionBanner;
