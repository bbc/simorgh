import { ElectionResults } from '#app/models/types/elections';
import isLocal from '#app/lib/utilities/isLocal';
import localElectionResults from '#app/pages/ArticlePage/ArticleElectionResults/fixtures';

// The BFF doesn't send homepage or topic election results yet, so preview the banner locally
const getElectionBanner = (electionBanner?: ElectionResults | null) =>
  electionBanner ?? (isLocal() ? localElectionResults : null);

export default getElectionBanner;
