import { use } from 'react';
import Heading from '#app/components/Heading';
import ATIAnalytics from '#app/components/ATIAnalytics';
import ChartbeatAnalytics from '#app/components/ChartbeatAnalytics';
import Metadata from '#app/components/Metadata';
import CallToActionLink from '#app/components/CallToActionLink';
import { ExternalSvg } from '#app/components/icons';
import { ServiceContext } from '#app/contexts/ServiceContext';
import TimeStampContainer from '#app/components/TimestampContainer';
import styles from './downloadsPageLayout.module.scss';
import { PageProps } from './types';

const DownloadsPageLayout = ({ service, pageData }: PageProps) => {
  const {
    lang,
    timezone,
    locale,
    altCalendar,
    translations: {
      downloads: {
        instructions = 'You can download and view today’s news.',
        title = 'File Download',
      } = {},
    },
  } = use(ServiceContext);

  const capitalisedService = service[0].toUpperCase() + service.slice(1);
  const description = `${capitalisedService} Downloads`;
  const pageTitle = pageData?.metadata?.pageTitle || '';
  return (
    <>
      <ATIAnalytics />
      <ChartbeatAnalytics title={pageTitle} />
      <Metadata
        title={title}
        lang={lang}
        description={description}
        openGraphType="website"
        hasAmpPage={false}
      />
      <div className={styles.grid}>
        <div className={styles.primaryColumn}>
          <main className={styles.mainContent}>
            <p>{instructions}</p>
            <Heading level={1}>{title}</Heading>
            <ol className={styles.orderedList}>
              {pageData.downloadData?.map(item => (
                <li className={styles.listItem} key={item.fileCreated}>
                  <TimeStampContainer
                    timestamp={item.fileCreated}
                    dateTimeFormat="DD MMMM YYYY"
                    format="D MMMM YYYY"
                    locale={locale}
                    timezone={timezone}
                    altCalendar={altCalendar}
                    padding={false}
                    isRelative={false}
                  />
                  <CallToActionLink
                    className={styles.cta}
                    url={item.files[0].fileLink}
                    download
                    eventTrackingData={{
                      componentName: 'koreanDownloads',
                      campaignID: 'korean_downloads',
                      advertiserID: service,
                    }}
                  >
                    <ExternalSvg
                      path="images/icons/download.svg"
                      className="ws-o-download-icon"
                      width="16"
                      height="16"
                      useCurrentColor
                    />
                    <CallToActionLink.Text shouldUnderlineOnHoverFocus>
                      {item.files[0].fileName}
                      <span>
                        {' '}
                        {(item.files[0].fileSize / 1000000).toFixed(1)}Mb
                      </span>
                    </CallToActionLink.Text>
                  </CallToActionLink>
                </li>
              ))}
            </ol>
          </main>
        </div>
      </div>
    </>
  );
};

export default DownloadsPageLayout;
