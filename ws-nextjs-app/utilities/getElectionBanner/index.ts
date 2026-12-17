import { ElectionResults } from '#app/models/types/elections';
import { Services } from '#app/models/types/global';
import isLocal from '#app/lib/utilities/isLocal';
import isTest from '#app/lib/utilities/isTest';
import localElectionResults from '#app/pages/ArticlePage/ArticleElectionResults/fixtures';

// TEMPORARY: the BFF doesn't send homepage or topic election results yet, so
// preview the banner with fixture data. Never used on live.
const LOCAL_PREVIEW_SERVICES: Services[] = ['hausa', 'pidgin'];
const TEST_PREVIEW_SERVICES: Services[] = ['hausa'];

const shouldPreviewFixture = (service: Services) =>
  (isLocal() && LOCAL_PREVIEW_SERVICES.includes(service)) ||
  (isTest() && TEST_PREVIEW_SERVICES.includes(service));

type Props = {
  electionBanner?: ElectionResults | null;
  service: Services;
};

const getElectionBanner = ({ electionBanner, service }: Props) =>
  electionBanner ??
  (shouldPreviewFixture(service) ? localElectionResults : null);

export default getElectionBanner;
