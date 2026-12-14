import { use } from 'react';
import Curation from '#app/components/Curation';
import Heading from '#app/components/Heading';
import Paragraph from '#app/components/Paragraph';
import MetadataContainer from '#app/components/Metadata';
import LinkedData from '#app/components/LinkedData';
import ATIAnalytics from '#app/components/ATIAnalytics';
import ChartbeatAnalytics from '#app/components/ChartbeatAnalytics';
import { ContentType } from '#app/components/ChartbeatAnalytics/types';
import ComscoreAnalytics from '#containers/ComscoreAnalytics';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { LIVE_RADIO_PAGE } from '#app/routes/utils/pageTypes';
import { LiveRadioTipoPageData } from './types';
import styles from './LiveRadioTipoLayout.module.scss';

export default function LiveRadioTipoLayout({
  pageData,
}: {
  pageData: LiveRadioTipoPageData;
}) {
  const { lang } = use(ServiceContext);
  const { title, description, curations = [], metadata } = pageData;

  return (
    <>
      <ATIAnalytics />
      <ChartbeatAnalytics
        mediaPageType="Radio"
        title={title}
        contentType={metadata?.atiAnalytics?.contentType as ContentType}
      />
      <ComscoreAnalytics />
      <MetadataContainer
        title={title}
        lang={lang}
        description={description}
        openGraphType="website"
        hasAmpPage={false}
      />
      <LinkedData
        type="RadioChannel"
        seoTitle={title}
        description={description}
      />
      <main role="main" className={styles.main}>
        <Heading id="content" level={1} tabIndex={-1}>
          {title}
        </Heading>
        <Paragraph>{description}</Paragraph>
        {curations.map(
          ({
            curationId,
            position,
            summaries,
            title: curationTitle,
            link,
            associatedContent: { uri } = {},
            ...curationProps
          }) => (
            <Curation
              key={`${curationId}-${position}`}
              summaries={summaries || []}
              title={curationTitle}
              position={position}
              link={link || uri}
              curationLength={curations.length}
              renderVisuallyHiddenH2Title={position === 0}
              curationId={curationId}
              pageType={LIVE_RADIO_PAGE}
              {...curationProps}
            />
          ),
        )}
      </main>
    </>
  );
}
