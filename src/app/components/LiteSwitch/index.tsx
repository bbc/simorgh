import clsx from 'clsx';
import { RequestContext } from '#app/contexts/RequestContext';
import { use } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { PageTypes } from '#app/models/types/global';
import {
  AV_EMBEDS,
  AUDIO_PAGE,
  DOWNLOADS_PAGE,
  ERROR_PAGE,
  LIVE_TV_PAGE,
  MEDIA_ARTICLE_PAGE,
  MY_NEWS_PAGE,
  OFFLINE_PAGE,
  UGC_PAGE,
  UNKNOWN_PAGE,
} from '#app/routes/utils/pageTypes';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import styles from './index.module.scss';

const DEFAULT_TRANSLATIONS = {
  textOnly: 'Text-only Site',
  fullSite: 'Full Version',
};

const ignoreList = [
  MEDIA_ARTICLE_PAGE,
  ERROR_PAGE,
  AV_EMBEDS,
  DOWNLOADS_PAGE,
  UGC_PAGE,
  LIVE_TV_PAGE,
  OFFLINE_PAGE,
  UNKNOWN_PAGE,
  MY_NEWS_PAGE,
  AUDIO_PAGE,
] as PageTypes[];

export default () => {
  const { canonicalLink, isLite, pageType } = use(RequestContext);
  const {
    translations: { liteSite },
  } = use(ServiceContext);

  const clickTrackerHandler = useClickTrackerHandler({
    componentName: `switch-to-${isLite ? 'canonical' : 'lite'}`,
  });

  if (ignoreList.includes(pageType)) {
    return null;
  }

  const textOnly = liteSite?.switch?.textOnly ?? DEFAULT_TRANSLATIONS.textOnly;
  const fullSite = liteSite?.switch?.fullSite ?? DEFAULT_TRANSLATIONS.fullSite;

  const liteUrl = new URL(canonicalLink);
  liteUrl.pathname += '.lite';
  const liteLink = liteUrl.toString();

  const text = isLite ? fullSite : textOnly;

  return (
    <a
      className={clsx(styles.navLink, 'focusIndicatorRemove')}
      href={isLite ? canonicalLink : liteLink}
      {...(isLite && { 'data-ignore-lite': true })}
      {...(isLite && { 'data-opt-out-lite': true })}
      {...(isLite && { 'data-e2e': 'to-main-site' })}
      {...clickTrackerHandler}
    >
      <span className={styles.navContainer}>{text}</span>
    </a>
  );
};
