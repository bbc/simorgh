import styles from './index.module.scss';

interface Props {
  apid: string;
  section: string;
}

const AmpNielsenAnalytics = ({ apid, section }: Props) => (
  <div className={styles.displayWrapper}>
    <amp-analytics type="nielsen">
      <script
        type="application/json"
        /* eslint-disable-next-line react/no-danger */
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            vars: {
              apid,
              section,
              apv: '1.0',
              type: 'static',
              segC: 'BBC - Google AMP',
            },
          }),
        }}
      />
    </amp-analytics>
  </div>
);

export default AmpNielsenAnalytics;
