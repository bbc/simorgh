import { use } from 'react';
import ElectionBanner from '#app/components/ElectionBanner';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useToggle from '#app/hooks/useToggle';
import { ElectionResults } from '#app/models/types/elections';
import ArticleElectionResults from '#app/pages/ArticlePage/ArticleElectionResults';
import './index.scss';

// The homepage isn't tied to specific content, so unlike Article/Topic pages
// it doesn't need isElectionBannerVisible's tag-matching: it's eligible
// whenever the toggle is on and there are BFF results or an Associated Press banner.
type Props = {
  results?: ElectionResults | null;
};

const HomePageElectionBanner = ({ results }: Props) => {
  const { electionBanner } = use(ServiceContext);
  const { isLite } = use(RequestContext);
  const { enabled: electionBannerEnabled } = useToggle('electionBanner');

  if (isLite) return null;

  if (electionBannerEnabled && results) {
    return (
      <div className="home-page-election-results">
        <ArticleElectionResults results={results} />
      </div>
    );
  }

  const shouldShowElectionBanner = Boolean(
    electionBannerEnabled && electionBanner?.assocPressIframeSrc,
  );

  if (!shouldShowElectionBanner) return null;

  return (
    <ElectionBanner
      overrideClassnames={{ assocPressWrapper: 'home-page-election-banner' }}
    />
  );
};

export default HomePageElectionBanner;
