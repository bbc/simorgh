import { use } from 'react';
import Heading from '#app/components/Heading';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { RequestContext } from '#app/contexts/RequestContext';
import useToggle from '#app/hooks/useToggle';
import AmpJourney from '#app/pages/ArticlePage/AmpRecommendations/AmpJourney';
import { getEndpoint } from '#app/pages/ArticlePage/AmpRecommendations/getRemoteDataScript';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import { mediaIcons } from '#app/components/icons/shared';
import getRemoteDataScript from './getRemoteDataScript';
import styles from './index.module.scss';

const AmpLatestMedia = ({ articleId }: { articleId: string }) => {
  const { service, variant, isAmp } = use(RequestContext);
  const {
    translations,
    dir,
    datetimeLocale,
    datetimeMonthDayFormat,
    timezone,
    altCalendar,
  } = use(ServiceContext);
  const { enabled } = useToggle('clientSideOjs');

  if (!isAmp || !enabled) return null;

  const title = translations.latestMediaTitle ?? 'Latest';
  const script = getRemoteDataScript({
    endpoint: getEndpoint({
      onwardJourney: 'latestMedia',
      service,
      variant,
    }),
    articleId,
    locale: datetimeLocale,
    timezone,
    monthDayFormat: datetimeMonthDayFormat,
    altCalendar,
    media: {
      audio: translations.media.listen ?? translations.media.audio,
      video: translations.media.video,
      duration: translations.media.duration ?? '',
    },
  });

  return (
    <AmpJourney
      id="amp-latest-media"
      script={script}
      title={translations.showMore ?? title}
    >
      <section
        className={styles.section}
        dir={dir}
        role="region"
        aria-labelledby="latest-media-heading"
        tabIndex={-1}
      >
        <Heading level={2} size="greatPrimer" id="latest-media-heading">
          {title}
        </Heading>
        <ul className={styles.list} role="list">
          {'{{#items}}'}
          <li className={styles.item}>
            {'{{#image}}'}
            <div className={styles.image}>
              {'{{#portrait}}'}
              <amp-img
                src="{{src}}"
                alt=""
                layout="fill"
                {...{ class: styles.blurredBackground }}
                aria-hidden="true"
              />
              {'{{/portrait}}'}
              <amp-img
                src="{{src}}"
                alt="{{alt}}"
                width={240}
                height={135}
                layout="responsive"
                {...{ class: styles.promoImage }}
                data-portrait="{{portrait}}"
              />
              <span className={styles.indicator} aria-hidden="true">
                {'{{#isVideo}}'}
                {mediaIcons.video}
                {'{{/isVideo}}{{#isAudio}}'}
                {mediaIcons.audio}
                {'{{/isAudio}}'}
                {'{{#duration}}'}
                <time dateTime="{{iso}}">{'{{text}}'}</time>
                {'{{/duration}}'}
              </span>
            </div>
            {'{{/image}}'}
            <div className={styles.text}>
              <Heading level={3} size="pica" fontVariant="serifMedium">
                <a className={styles.link} href="{{href}}">
                  <VisuallyHiddenText>{'{{mediaType}}, '}</VisuallyHiddenText>
                  {'{{title}}'}
                  {'{{#duration}}'}
                  <VisuallyHiddenText>{'{{accessible}}'}</VisuallyHiddenText>
                  {'{{/duration}}'}
                </a>
              </Heading>
              {'{{#timestamp}}'}
              <time className={styles.timestamp} dateTime="{{iso}}">
                {'{{text}}'}
              </time>
              {'{{/timestamp}}'}
            </div>
          </li>
          {'{{/items}}'}
        </ul>
      </section>
    </AmpJourney>
  );
};

export default AmpLatestMedia;
