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
        // biome-ignore lint/security/noDangerouslySetInnerHtml: AMP analytics requires inline JSON.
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
