import Heading from '#app/components/Heading';
import legacyHeadingStyles from '#app/components/Heading/legacy.module.scss';
import Paragraph from '#app/components/Paragraph';
import RadioScheduleContainer from '#containers/RadioSchedule';
import ComscoreAnalytics from '#app/components/ComscoreAnalytics';
import Grid, { GelPageGrid } from '#components/Grid';
import MediaLoader from '#app/components/MediaLoader';
import { ContentType } from '#app/components/ChartbeatAnalytics/types';
import ATIAnalytics from '../../components/ATIAnalytics';
import ChartbeatAnalytics from '../../components/ChartbeatAnalytics';
import MetadataContainer from '../../components/Metadata';
import LinkedData from '../../components/LinkedData';
import { LiveRadioPageProps } from './types';

const LiveRadioPage = ({ pageData }: { pageData: LiveRadioPageProps }) => {
  const {
    language,
    name,
    summary,
    heading,
    bodySummary,
    radioScheduleData,
    mediaBlock,
  } = pageData;

  const hasRadioScheduleData = Boolean(radioScheduleData);
  return (
    <>
      <ATIAnalytics />
      <ChartbeatAnalytics
        mediaPageType="Radio"
        title={name}
        contentType={
          pageData?.metadata.atiAnalytics?.contentType as ContentType
        }
      />
      <ComscoreAnalytics />
      <MetadataContainer
        title={name}
        lang={language}
        description={summary}
        openGraphType="website"
        hasAmpPage={false}
      />
      <LinkedData type="RadioChannel" seoTitle={name} />
      {/* @ts-expect-error: Legacy grid expects `children` to be passed as props. However, due to coding best practices, we must nest children between the opening and closing tags */}
      <GelPageGrid
        as="main"
        role="main"
        columns={{
          group0: 6,
          group1: 6,
          group2: 6,
          group3: 6,
          group4: 8,
          group5: 20,
        }}
        enableGelGutters
      >
        {/* @ts-expect-error: Legacy grid expects `children` to be passed as props. However, due to coding best practices, we must nest children between the opening and closing tags */}
        <Grid
          item
          startOffset={{
            group0: 1,
            group1: 1,
            group2: 1,
            group3: 1,
            group4: 2,
            group5: 5,
          }}
          columns={{
            group0: 6,
            group1: 6,
            group2: 6,
            group3: 6,
            group4: 6,
            group5: 12,
          }}
          margins={{ group0: true, group1: true, group2: true, group3: true }}
        >
          <Heading
            id="content"
            tabIndex={-1}
            level={1}
            size="canon"
            fontVariant="serifMedium"
            className={legacyHeadingStyles.headline}
          >
            {heading}
          </Heading>
          <Paragraph legacy>{bodySummary}</Paragraph>
          <MediaLoader blocks={mediaBlock} />
        </Grid>
      </GelPageGrid>
      {hasRadioScheduleData && (
        <RadioScheduleContainer
          initialData={radioScheduleData}
          toggleName="liveRadioSchedule"
          eventTrackingData={{ componentName: 'radio-schedule' }}
        />
      )}
    </>
  );
};

export default LiveRadioPage;
