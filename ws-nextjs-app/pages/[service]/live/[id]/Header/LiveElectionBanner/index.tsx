import ElectionBanner from '#app/components/ElectionBanner';
import ArticleElectionResults from '#app/pages/ArticlePage/ArticleElectionResults';
import { ElectionResults } from '#app/models/types/elections';
import styles from './index.module.scss';

type Props = {
  results?: ElectionResults | null;
  showLiveLabel?: boolean;
};

// Live page composition: renders the BFF-driven results banner when the page
// data includes it, otherwise the iframe ElectionBanner with the style
// overrides this page needs.
const LiveElectionBanner = ({ results, showLiveLabel = true }: Props) =>
  results ? (
    <ArticleElectionResults
      results={results}
      variant="live"
      showLiveLabel={showLiveLabel}
    />
  ) : (
    <div className={styles.background}>
      <ElectionBanner
        overrideClassnames={{
          wrapper: styles.wrapper,
          assocPressWrapper: styles.assocPressWrapper,
          iframe: styles.iframe,
          title: styles.title,
        }}
      />
    </div>
  );

export default LiveElectionBanner;
