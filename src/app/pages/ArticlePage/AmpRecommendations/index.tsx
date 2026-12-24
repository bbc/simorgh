import { createElement, use } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { RequestContext } from '#app/contexts/RequestContext';
import useToggle from '#app/hooks/useToggle';
import Heading from '#app/components/Heading';
import SkipLinkWrapper from '#app/components/SkipLinkWrapper';
import AmpJourney from './AmpJourney';
import getRemoteDataScript, { getEndpoint } from './getRemoteDataScript';
import styles from './index.module.scss';

const AmpRecommendations = ({ articleId }: { articleId: string }) => {
  const { service, variant, isAmp } = use(RequestContext);
  const { recommendations, mostRead, dir, translations } = use(ServiceContext);
  const { enabled } = useToggle('midArticleOnwardJourney');
  const { enabled: clientSideOjs } = useToggle('clientSideOjs');

  if (!isAmp || !enabled || !clientSideOjs || !mostRead?.hasMostRead) {
    return null;
  }

  const title = recommendations?.header ?? 'Most read';
  const script = getRemoteDataScript({
    endpoint: getEndpoint({ onwardJourney: 'mostRead', service, variant }),
    articleId,
  });
  const skipLink = recommendations?.skipLink ?? {
    text: 'Skip %title% and continue reading',
    endTextVisuallyHidden: 'End of %title%',
  };

  return (
    <AmpJourney
      id="amp-recommendations"
      script={script}
      title={translations.showMore ?? title}
    >
      <section
        className={styles.section}
        dir={dir}
        role="region"
        aria-labelledby="recommendations-heading"
        data-e2e="recommendations-heading"
        tabIndex={-1}
      >
        <SkipLinkWrapper
          {...skipLink}
          terms={{ '%title%': title }}
          endTextId="end-of-recommendations"
        >
          <Heading level={2} size="greatPrimer" id="recommendations-heading">
            {title}
          </Heading>
          <ul className={styles.list} role="list">
            {'{{#items}}'}
            <li className={styles.item}>
              {'{{#image}}'}
              <div className={styles.image}>
                {createElement('amp-img', {
                  src: '{{src}}',
                  alt: '{{alt}}',
                  width: '{{width}}',
                  height: '{{height}}',
                  layout: 'responsive',
                  attribution: '{{copyright}}',
                })}
              </div>
              {'{{/image}}'}
              <a className={styles.link} href="{{href}}">
                {'{{title}}'}
              </a>
            </li>
            {'{{/items}}'}
          </ul>
        </SkipLinkWrapper>
      </section>
    </AmpJourney>
  );
};

export default AmpRecommendations;
