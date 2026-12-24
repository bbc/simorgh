import { use } from 'react';
import { Helmet } from 'react-helmet';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import Heading from '#app/components/Heading';
import SkipLinkWrapper from '#app/components/SkipLinkWrapper';
import serviceNumerals from '#app/components/MostRead/utilities/getServiceNumerals';
import constructReverbUrl from '#app/lib/analyticsUtils/staticATITracking/constructReverbUrl';
import {
  CLICK_EVENT,
  VIEW_EVENT,
} from '#app/lib/analyticsUtils/analytics.const';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import SERVICES from '#lib/config/services';
import getLiteDateConfig from './getLiteDateConfig';
import getLiteOnwardJourneyScript from './getLiteOnwardJourneyScript';
import {
  CONFIG_ATTRIBUTE,
  CONTAINER_ATTRIBUTE,
  DYNAMIC_CLASS_NAMES,
  LIST_ATTRIBUTE,
  LiteOnwardJourneyContainerConfig,
  LiteOnwardJourneyKind,
  LiteOnwardJourneySection,
  SECTION_ATTRIBUTE,
  SectionTracking,
  TRACKING_PLACEHOLDERS,
} from './types';
import styles from './index.module.scss';

type Props = {
  kind: LiteOnwardJourneyKind;
  articleId: string;
};

const MOST_READ_LIMIT = 5;
const RECOMMENDATIONS_LIMIT = 4;

const BFF_JOURNEY: Record<LiteOnwardJourneyKind, string> = {
  topStoriesAndFeatures: 'topStoriesAndFeatures',
  latestMedia: 'latestMedia',
  mostRead: 'mostRead',
  recommendations: 'mostRead',
};

const getClasses = () =>
  DYNAMIC_CLASS_NAMES.reduce<Record<string, string>>(
    (classes, name) => ({ ...classes, [name]: styles[name] }),
    {},
  );

const getEndpoint = ({
  kind,
  service,
  variant,
}: {
  kind: LiteOnwardJourneyKind;
  service: string;
  variant?: string | null;
}) => {
  const url = new URL(`${getEnvConfig().WEB_CDN_URL}/fd/simorgh-bff`);
  url.searchParams.set('onwardJourney', BFF_JOURNEY[kind]);
  url.searchParams.set('service', service);
  if (variant) url.searchParams.set('variant', variant);
  return url.toString();
};

const useSectionTracking = ({
  componentName,
  groupType,
  groupName,
  itemType,
  isItemTracked,
}: {
  componentName: string;
  groupType?: string;
  groupName?: string;
  itemType?: string;
  isItemTracked: boolean;
}): SectionTracking => {
  const groupTracker = groupType
    ? {
        ...(groupName && { name: groupName }),
        type: groupType,
        itemCount: Number(TRACKING_PLACEHOLDERS.itemCount),
      }
    : undefined;
  const eventTrackingData: EventTrackingData = {
    componentName,
    ...(groupTracker && { groupTracker }),
  };
  const clickTrackingData: EventTrackingData =
    isItemTracked && itemType
      ? {
          ...eventTrackingData,
          itemTracker: {
            type: itemType,
            text: TRACKING_PLACEHOLDERS.text,
            position: Number(TRACKING_PLACEHOLDERS.position),
            resourceId: TRACKING_PLACEHOLDERS.resourceId,
          },
        }
      : eventTrackingData;

  return {
    click: constructReverbUrl({
      eventTrackingData: clickTrackingData,
      eventType: CLICK_EVENT,
    }),
    view: constructReverbUrl({
      eventTrackingData,
      eventType: VIEW_EVENT,
    }),
  };
};

const SectionPlaceholder = ({
  section,
  headingId,
  title,
  className,
}: {
  section: LiteOnwardJourneySection;
  headingId: string;
  title: string;
  className?: string;
}) => (
  <section
    hidden
    className={className ?? styles.section}
    aria-labelledby={headingId}
    data-testid={
      {
        topStories: 'top-stories',
        features: 'features',
        latestMedia: 'latest-media',
        mostRead: undefined,
        recommendations: undefined,
      }[section]
    }
    data-e2e={section === 'mostRead' ? 'most-read' : undefined}
    {...{ [SECTION_ATTRIBUTE]: section }}
  >
    <Heading level={2} size="greatPrimer" id={headingId}>
      {title}
    </Heading>
    <ul className={styles.list} role="list" {...{ [LIST_ATTRIBUTE]: '' }} />
  </section>
);

const RecommendationsPlaceholder = () => {
  const { recommendations } = use(ServiceContext);
  const title = recommendations?.header ?? 'Most read';
  const skipLink = recommendations?.skipLink ?? {
    text: 'Skip %title% and continue reading',
    endTextVisuallyHidden: 'End of %title%',
  };

  return (
    <section
      hidden
      className={styles.recommendations}
      role="region"
      aria-labelledby="recommendations-heading"
      tabIndex={-1}
      {...{ [SECTION_ATTRIBUTE]: 'recommendations' }}
    >
      <SkipLinkWrapper
        {...skipLink}
        terms={{ '%title%': title }}
        endTextId="end-of-recommendations"
      >
        <Heading level={2} size="greatPrimer" id="recommendations-heading">
          {title}
        </Heading>
        <ul className={styles.list} role="list" {...{ [LIST_ATTRIBUTE]: '' }} />
      </SkipLinkWrapper>
    </section>
  );
};

const LiteOnwardJourney = ({ kind, articleId }: Props) => {
  const { service, variant } = use(RequestContext);
  const { translations, recommendations, mostRead, dir, lang } =
    use(ServiceContext);

  const mostReadTracking = useSectionTracking({
    componentName: 'most-read',
    groupType: 'most-read',
    itemType: 'most-read-promo',
    isItemTracked: true,
  });
  const recommendationsTitle = recommendations?.header ?? 'Most read';
  const recommendationsTracking = useSectionTracking({
    componentName: 'midarticle-mostread',
    groupName: recommendationsTitle,
    groupType: 'midarticle-mostread',
    itemType: 'midarticle-mostread-promo',
    isItemTracked: true,
  });
  const topStoriesTracking = useSectionTracking({
    componentName: 'top-stories',
    isItemTracked: false,
  });
  const featuresTracking = useSectionTracking({
    componentName: 'features',
    isItemTracked: false,
  });
  const latestMediaTracking = useSectionTracking({
    componentName: 'latest',
    isItemTracked: false,
  });

  const trackingByKind: Record<
    LiteOnwardJourneyKind,
    LiteOnwardJourneyContainerConfig['tracking']
  > = {
    topStoriesAndFeatures: {
      topStories: topStoriesTracking,
      features: featuresTracking,
    },
    latestMedia: { latestMedia: latestMediaTracking },
    mostRead: { mostRead: mostReadTracking },
    recommendations: { recommendations: recommendationsTracking },
  };

  const limitByKind: Partial<Record<LiteOnwardJourneyKind, number>> = {
    mostRead: mostRead?.numberOfItems ?? MOST_READ_LIMIT,
    recommendations: RECOMMENDATIONS_LIMIT,
  };

  const config: LiteOnwardJourneyContainerConfig = {
    kind,
    url: getEndpoint({ kind, service, variant }),
    articleId,
    limit: limitByKind[kind],
    classes: getClasses(),
    tracking: trackingByKind[kind],
  };

  return (
    <div
      hidden
      dir={dir}
      lang={lang}
      data-testid={`lite-onward-journey-${kind}`}
      {...{
        [CONTAINER_ATTRIBUTE]: kind,
        [CONFIG_ATTRIBUTE]: JSON.stringify(config),
      }}
    >
      {kind === 'topStoriesAndFeatures' && (
        <>
          <SectionPlaceholder
            section="topStories"
            headingId="top-stories-heading"
            title={translations.topStoriesTitle ?? 'Top Stories'}
          />
          <SectionPlaceholder
            section="features"
            headingId="features-analysis"
            title={translations.featuresAnalysisTitle ?? 'Features & Analysis'}
          />
        </>
      )}
      {kind === 'latestMedia' && (
        <SectionPlaceholder
          section="latestMedia"
          headingId="latest-media-heading"
          title={translations.latestMediaTitle ?? 'Latest'}
        />
      )}
      {kind === 'mostRead' && (
        <SectionPlaceholder
          section="mostRead"
          headingId="Most-Read"
          title={mostRead?.header ?? 'Most read'}
        />
      )}
      {kind === 'recommendations' && <RecommendationsPlaceholder />}
    </div>
  );
};

export const LiteOnwardJourneyScripts = () => {
  const { service } = use(RequestContext);
  const {
    translations,
    mostRead,
    serviceDatetimeLocale,
    datetimeLocale,
    datetimeMonthDayFormat,
    timezone,
    altCalendar,
  } = use(ServiceContext);
  const { media } = translations;
  const liveLabel = media.liveLabel ?? 'LIVE';

  const script = getLiteOnwardJourneyScript({
    services: SERVICES,
    numerals: serviceNumerals(service),
    text: {
      liveLabel,
      liveLabelIsEnglish: liveLabel === 'LIVE',
      video: media.video,
      audio: media.listen ?? media.audio,
      photogallery: media.photogallery,
      duration: media.duration ?? '',
      lastUpdated: mostRead?.lastUpdated ?? '',
    },
    date: getLiteDateConfig({
      locale: serviceDatetimeLocale || datetimeLocale || 'en-GB',
      timezone: timezone || 'Europe/London',
      monthDayFormat: datetimeMonthDayFormat,
      altCalendar,
    }),
  });

  return (
    <Helmet
      script={[
        {
          type: 'text/javascript',
          innerHTML: script,
        },
      ]}
    />
  );
};

export default LiteOnwardJourney;
