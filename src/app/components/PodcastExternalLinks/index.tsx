/* eslint-disable jsx-a11y/aria-role */
import { type PropsWithChildren, use } from 'react';

import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import useViewTracker from '#app/hooks/useViewTracker';
import idSanitiser from '#app/lib/utilities/idSanitiser';
import styles from './index.module.scss';

interface ExternalLink {
  linkText: string;
  linkUrl: string;
  linkType: string;
}

export interface PodcastExternalLinksProps {
  brandTitle?: string;
  links?: readonly ExternalLink[];
}

const externalLinkTextLangs: Record<string, string> = {
  Spotify: 'en-GB',
  Apple: 'en-GB',
  RSS: 'en-GB',
  Yandex: 'en-GB',
  Castbox: 'en-GB',
  Download: 'en-GB',
};

const eventTrackingData = {
  componentName: 'third-party',
  campaignID: 'player-episode-podcast',
};

const PodcastExternalLink = ({
  linkUrl,
  aria,
  children,
}: PropsWithChildren<{
  linkUrl: string;
  aria: { 'aria-label': string } | { 'aria-labelledby': string };
}>) => {
  const { dir } = use(ServiceContext);
  const clickTrackerRef = useClickTrackerHandler(eventTrackingData);

  return (
    <a
      href={linkUrl}
      dir={dir}
      className={styles.link}
      {...clickTrackerRef}
      {...aria}
    >
      {children}
    </a>
  );
};

const PodcastExternalLinks = ({
  brandTitle,
  links,
}: PodcastExternalLinksProps) => {
  const { translations, dir, lang, externalLinkText } = use(ServiceContext);
  const viewTrackerRef = useViewTracker(eventTrackingData);

  if (!links?.length) return null;

  const title =
    translations?.media?.podcastExternalLinks ??
    'This podcast is also available on';
  const downloadLinkTranslation = translations?.media?.download ?? 'Download';
  const displayLinks = links.map((link, index) =>
    index === links.length - 1 && link.linkType === 'download'
      ? { ...link, linkText: downloadLinkTranslation }
      : link,
  );
  const firstLink = displayLinks[0];

  return (
    <aside
      className={styles.wrapper}
      role="complementary"
      aria-labelledby="third-party-links"
      {...viewTrackerRef}
      data-e2e="podcast-links"
    >
      <h2 className={styles.title} id="third-party-links">
        {title}
      </h2>
      {displayLinks.length > 1 ? (
        <ul className={styles.list} role="list">
          {displayLinks.map(({ linkText, linkUrl }) => (
            <li className={styles.listItem} dir={dir} key={linkText}>
              {/* TalkBack needs the labelled span to group nested text: #9652. */}
              <PodcastExternalLink
                linkUrl={linkUrl}
                aria={{
                  'aria-labelledby': `externalLinkId-${idSanitiser(linkText)}`,
                }}
              >
                <span
                  role="text"
                  id={`externalLinkId-${idSanitiser(linkText)}`}
                >
                  <span lang={externalLinkTextLangs[linkText] || lang}>
                    {linkText}
                  </span>
                  <VisuallyHiddenText>{`, ${brandTitle}${externalLinkText}`}</VisuallyHiddenText>
                </span>
              </PodcastExternalLink>
            </li>
          ))}
        </ul>
      ) : (
        <PodcastExternalLink
          linkUrl={firstLink.linkUrl}
          aria={{
            'aria-label': `${firstLink.linkText}, ${brandTitle} ${externalLinkText}`,
          }}
        >
          <span>
            <span lang={externalLinkTextLangs[firstLink.linkText] || lang}>
              {firstLink.linkText}
            </span>
            <VisuallyHiddenText>{`, ${brandTitle}`}</VisuallyHiddenText>
          </span>
        </PodcastExternalLink>
      )}
    </aside>
  );
};

export default PodcastExternalLinks;
