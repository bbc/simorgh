import { use } from 'react';

import clsx from 'clsx';

import CallToActionLink from '#app/components/CallToActionLink';
import useViewTracker from '#app/hooks/useViewTracker';
import Headings from '#containers/Headings';
import { RequestContext } from '#contexts/RequestContext';
import { ServiceContext } from '#contexts/ServiceContext';
import useToggle from '#hooks/useToggle';
import { ComponentToRenderProps } from '../types';
import componentStyles from './index.module.scss';
import styles from './index.styles';

const ArticleHeadline = (props: ComponentToRenderProps) => {
  const { pathname, isLite, isAmp, isApp } = use(RequestContext);
  const { translations } = use(ServiceContext);
  const eventTrackingData = {
    componentName: 'article-lite-site-link',
  };
  const { enabled: articleLiteSiteLinkEnabled } = useToggle(
    'articleLiteSiteLink',
  );
  const viewTracker = useViewTracker(eventTrackingData);

  const articleDataSavingLinkText =
    translations?.liteSite?.articleDataSavingLinkText ?? 'Data saving version';

  const isCanonical = !(isLite || isAmp || isApp);

  const showArticleLiteSiteLink = isCanonical && articleLiteSiteLinkEnabled;

  return (
    <>
      <Headings
        className={clsx(
          'article-heading',
          showArticleLiteSiteLink && componentStyles.reduceHeadingPadding,
        )}
        {...props}
      />
      {showArticleLiteSiteLink && (
        <div
          css={styles.liteSiteLinkContainer}
          {...viewTracker}
          data-e2e="article-lite-site-link"
        >
          <CallToActionLink
            url={`${pathname}.lite`}
            eventTrackingData={eventTrackingData}
            className={componentStyles.liteSiteLink}
            alignWithMargin
            size="brevier"
          >
            <CallToActionLink.Text>
              {articleDataSavingLinkText}
            </CallToActionLink.Text>
            <CallToActionLink.Chevron />
          </CallToActionLink>
        </div>
      )}
    </>
  );
};

export default ArticleHeadline;
