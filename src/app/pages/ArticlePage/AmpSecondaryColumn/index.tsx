import { use } from 'react';
import { Helmet } from 'react-helmet';
import {
  AMP_LIST_JS,
  AMP_MUSTACHE_JS,
  AMP_SCRIPT_JS,
} from '#app/lib/amp/boilerplate';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import generateCSPHash from '#app/components/MostRead/utilities/generateCSPHash';
import LiveLabel from '#app/components/LiveLabel';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import { mediaIcons } from '#app/components/icons/shared';
import getRemoteDataScript from './getRemoteDataScript';
import getDateConfig from './dateConfig';
import styles from './index.module.scss';

const AmpSecondaryColumn = () => {
  const { isAmp, service, variant } = use(RequestContext);
  const {
    translations,
    serviceDatetimeLocale,
    datetimeLocale,
    datetimeMonthDayFormat,
    timezone,
    altCalendar,
  } = use(ServiceContext);

  if (!isAmp) return null;

  const { WEB_CDN_URL, SIMORGH_ICHEF_BASE_URL } = getEnvConfig();
  const endpoint = new URL('/fd/simorgh-bff', WEB_CDN_URL);
  endpoint.searchParams.set('onwardJourney', 'topStoriesAndFeatures');
  endpoint.searchParams.set('service', service);
  if (variant) endpoint.searchParams.set('variant', variant);

  const script = getRemoteDataScript({
    endpoint: endpoint.toString(),
    dateConfig: getDateConfig({
      locale: serviceDatetimeLocale || datetimeLocale || 'en-GB',
      timezone: timezone || 'Europe/London',
      monthDayFormat: datetimeMonthDayFormat,
      altCalendar,
    }),
    imageBaseUrl: SIMORGH_ICHEF_BASE_URL || 'https://ichef.bbci.co.uk',
  });

  return (
    <amp-script
      id="amp-secondary-column-data"
      script="amp-secondary-column-script"
    >
      <Helmet
        script={[
          {
            id: 'amp-secondary-column-script',
            type: 'text/plain',
            target: 'amp-script',
            innerHTML: script,
          },
        ]}
      />
      <Helmet>
        {AMP_LIST_JS}
        {AMP_MUSTACHE_JS}
        {AMP_SCRIPT_JS}
        <meta
          name="amp-script-src"
          content={generateCSPHash({
            script,
            sha: 'sha384',
            encoding: 'utf8',
            base: 'base64',
          })}
        />
      </Helmet>
      <amp-list
        src="amp-script:amp-secondary-column-data.getRemoteData"
        items="items"
        max-items={1}
        layout="responsive"
        width="300"
        height="300"
        aria-live="off"
      >
        <template
          // @ts-expect-error AMP templates use a type attribute
          type="amp-mustache"
        >
          {'{{#hasTopStories}}'}
          <section
            aria-labelledby="amp-top-stories-heading"
            className={styles.section}
            data-e2e="top-stories-heading"
          >
            <h2 id="amp-top-stories-heading" className={styles.heading}>
              {translations?.topStoriesTitle ?? 'Top Stories'}
            </h2>
            <ul className={styles.list}>
              {'{{#topStories}}'}
              <li className={styles.topStory}>
                <h3 className={styles.title}>
                  <a href="{{href}}">
                    {'{{#isVideo}}'}
                    <span className={styles.mediaIcon} aria-hidden="true">
                      {mediaIcons.video}
                    </span>
                    {'{{/isVideo}}'}
                    {'{{#isAudio}}'}
                    <span className={styles.mediaIcon} aria-hidden="true">
                      {mediaIcons.audio}
                    </span>
                    {'{{/isAudio}}'}
                    {'{{#isLive}}'}
                    <LiveLabel>{'{{headline}}'}</LiveLabel>
                    {'{{/isLive}}'}
                    {'{{^isLive}}'}
                    {'{{#hasVideoLabel}}'}
                    <VisuallyHiddenText>
                      {`${translations.media.video}, `}
                    </VisuallyHiddenText>
                    {'{{/hasVideoLabel}}'}
                    {'{{#hasAudioLabel}}'}
                    <VisuallyHiddenText>
                      {`${translations.media.listen}, `}
                    </VisuallyHiddenText>
                    {'{{/hasAudioLabel}}'}
                    {'{{#isPhotoGallery}}'}
                    <VisuallyHiddenText>
                      {`${translations.media.photogallery}, `}
                    </VisuallyHiddenText>
                    {'{{/isPhotoGallery}}'}
                    {'{{headline}}'}
                    {'{{#durationText}}'}
                    <VisuallyHiddenText>
                      {`, ${translations.media.duration} {{durationText}}`}
                    </VisuallyHiddenText>
                    {'{{/durationText}}'}
                    {'{{/isLive}}'}
                  </a>
                </h3>
                {'{{#date}}'}
                <time dateTime="{{datetime}}" className={styles.timestamp}>
                  {'{{date}}'}
                </time>
                {'{{/date}}'}
              </li>
              {'{{/topStories}}'}
            </ul>
          </section>
          {'{{/hasTopStories}}'}
          {'{{#hasFeatures}}'}
          <section
            aria-labelledby="amp-features-analysis-heading"
            className={styles.section}
            data-e2e="features-analysis-heading"
          >
            <h2 id="amp-features-analysis-heading" className={styles.heading}>
              {translations?.featuresAnalysisTitle ?? 'Features & Analysis'}
            </h2>
            <ul className={styles.list}>
              {'{{#features}}'}
              <li className={styles.feature}>
                <amp-img
                  src="{{image}}"
                  srcSet="{{imageSrcSet}}"
                  sizes="(min-width: 1008px) 400px"
                  alt="{{alt}}"
                  width={'{{imageWidth}}' as unknown as number}
                  height={'{{imageHeight}}' as unknown as number}
                  layout="responsive"
                  fallback=""
                />
                <h3 className={styles.title}>
                  <a href="{{href}}">
                    {'{{#isLive}}'}
                    <LiveLabel>{'{{headline}}'}</LiveLabel>
                    {'{{/isLive}}'}
                    {'{{^isLive}}'}
                    {'{{headline}}'}
                    {'{{/isLive}}'}
                  </a>
                </h3>
                {'{{#date}}'}
                <time dateTime="{{datetime}}" className={styles.timestamp}>
                  {'{{date}}'}
                </time>
                {'{{/date}}'}
              </li>
              {'{{/features}}'}
            </ul>
          </section>
          {'{{/hasFeatures}}'}
        </template>
        <button type="button" className={styles.overflow} {...{ overflow: '' }}>
          {translations.showMore ?? 'Show more'}
        </button>
      </amp-list>
    </amp-script>
  );
};

export default AmpSecondaryColumn;
