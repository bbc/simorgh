import MediaLoader from '#app/components/MediaLoader';
import { AvEmbedsPageProps } from './types';
import styles from './AvEmbedsPageLayout.module.scss';
import AvEmbedsMetadata from './AvEmbedsMetadata';

const AvEmbedsPageLayout = ({ pageData }: AvEmbedsPageProps) => (
  <>
    <AvEmbedsMetadata pageData={pageData} />
    <div data-testid="avembeds-mediaplayer">
      <MediaLoader
        blocks={pageData?.mediaBlock}
        className={styles.mediaPlayer}
        embedded
      />
    </div>
  </>
);

export default AvEmbedsPageLayout;
