/* eslint-disable jsx-a11y/aria-role */
import { use } from 'react';

import { css, Theme } from '@emotion/react';
import moment from 'moment';
import path from 'ramda/src/path';

import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import isMediaType from '#app/lib/utilities/isMedia';
import { RequestContext } from '../../../contexts/RequestContext';
import { ServiceContext } from '../../../contexts/ServiceContext';
import Promo from '../../../legacy/components/Promo';
import formatDuration from '../../../lib/utilities/formatDuration';
import { Summary } from '../../../models/types/curationData';
import LiveLabel from '../../LiveLabel';
import MediaLoader from '../../MediaLoader';
import isLiveMedia from '../../MediaLoader/utils/isLiveMedia';
import VisuallyHiddenText from '../../VisuallyHiddenText';
import { CurationGridProps } from '../types';
import { DESKTOP, MOBILE, SMALL, TABLET } from './dataStructures';
import { styles } from './index.styles';

const getStyles = (
  promoCount: number,
  i: number,
  mq: Theme['mq'],
  desktopOnly = false,
) => {
  return css({
    ...(!desktopOnly && {
      [mq.GROUP_1_MAX_WIDTH]: {
        ...SMALL[promoCount - 1][i],
      },
      [mq.GROUP_2_ONLY]: {
        ...MOBILE[promoCount - 1][i],
      },
      [mq.GROUP_3_ONLY]: {
        ...TABLET[promoCount - 1][i],
      },
    }),
    [mq.GROUP_4_MIN_WIDTH]: {
      ...DESKTOP[promoCount - 1][i],
    },
  });
};

const HiearchicalGrid = ({
  summaries,
  headingLevel,
  isFirstCuration,
  eventTrackingData,
  showRelatedTopic,
  isVideoCollection = false,
}: CurationGridProps) => {
  const { isAmp } = use(RequestContext);
  const { translations } = use(ServiceContext);
  const audioTranslation = path(['media', 'audio'], translations);
  const videoTranslation = path(['media', 'video'], translations);
  const photoGalleryTranslation = path(['media', 'photogallery'], translations);
  const durationTranslation = path(['media', 'duration'], translations);
  if (!summaries || summaries.length < 3) return null;

  const promoItems = summaries.slice(0, 12);

  const buildPromoEventTrackingData = (promo: Summary, i: number) => {
    const itemTracker = {
      type: 'hierarchical-curation-grid-promo',
      text: promo.title,
      position: i + 1,
      resourceId: promo.id,
      ...(promo.type && { mediaType: promo.type }),
      ...(promo.duration && {
        duration: moment.duration(promo.duration, 'seconds').asMilliseconds(),
      }),
    };
    return {
      itemTracker,
      ...eventTrackingData,
    };
  };

  const getClickTrackerHandler = useClickTrackerHandler;

  return (
    <div data-testid="hierarchical-grid">
      <ul
        role="list"
        css={[isVideoCollection ? styles.videoCollectionList : styles.list]}
        data-testid="topic-promos"
      >
        {promoItems.map((promo, i) => {
          const duration = moment.duration(promo.duration, 'seconds');
          const separator = ',';
          const formattedDuration = formatDuration({ duration, separator });
          const durationString = `, ${durationTranslation} ${formattedDuration}`;
          const useLargeImages = i === 0 && promoItems.length >= 3;
          const isFirstPromo = i === 0;
          const lazyLoadImages = !(isFirstPromo && isFirstCuration);
          const fetchpriority =
            isFirstPromo && isFirstCuration ? 'high' : undefined;
          const isMedia = isMediaType(promo.type);
          const typeTranslated =
            (promo.type === 'audio' && `${audioTranslation}, `) ||
            (promo.type === 'video' && `${videoTranslation}, `) ||
            (promo.type === 'photogallery' && `${photoGalleryTranslation}, `);
          const { isLive, relatedTopic } = promo;
          const relatedTopicToShow =
            showRelatedTopic &&
            promo.type === 'article' &&
            relatedTopic?.title?.trim() &&
            relatedTopic.link?.url
              ? relatedTopic
              : null;

          const promoEventTrackingData = buildPromoEventTrackingData(promo, i);
          const clickTrackerHandler = getClickTrackerHandler(
            promoEventTrackingData,
          );

          const relatedTopicEventTrackingData = {
            ...promoEventTrackingData,
            itemTracker: {
              ...promoEventTrackingData.itemTracker,
              type: 'hierarchical-curation-grid-topic',
              text: relatedTopic?.title,
            },
          };

          const relatedTopicClickTrackerHandler = getClickTrackerHandler(
            relatedTopicEventTrackingData,
          );

          const inSituMediaBlocks =
            !isAmp && promo.inSituMedia?.length ? promo.inSituMedia : null;
          const isLiveInSituMedia = Boolean(
            inSituMediaBlocks && isLiveMedia(inSituMediaBlocks),
          );
          const showLiveLabel = Boolean(isLive || isLiveInSituMedia);
          const showDuration =
            !showLiveLabel &&
            promo.duration &&
            ['video', 'audio'].includes(promo.type);
          const linkCss = inSituMediaBlocks ? styles.headlineLink : undefined;
          const mediaHeadline = (
            <>
              <VisuallyHiddenText data-testid="visually-hidden-text">
                {typeTranslated}
              </VisuallyHiddenText>
              <Promo.MediaIcon
                className="inline-icon"
                type={promo.type}
                css={styles.inlineIcon}
              />
              {promo.title}
              {showDuration && (
                <VisuallyHiddenText>{durationString}</VisuallyHiddenText>
              )}
            </>
          );
          const promoText = (
            <>
              <Promo.Heading
                as={`h${headingLevel}`}
                css={(theme: Theme) => ({
                  color: theme.palette.GREY_10,
                  ...(i === 0 && theme.fontSizes.paragon),
                })}
              >
                {isMedia ? (
                  <Promo.A
                    href={promo.link}
                    aria-labelledby={promo.id}
                    css={linkCss}
                    {...clickTrackerHandler}
                  >
                    {showLiveLabel ? (
                      <LiveLabel
                        id={promo.id}
                        className={isFirstPromo ? 'first-promo' : undefined}
                      >
                        {mediaHeadline}
                      </LiveLabel>
                    ) : (
                      <span id={promo.id} role="text">
                        {mediaHeadline}
                      </span>
                    )}
                  </Promo.A>
                ) : (
                  <Promo.A
                    href={promo.link}
                    css={linkCss}
                    {...clickTrackerHandler}
                  >
                    {showLiveLabel ? (
                      <LiveLabel
                        {...(isFirstPromo
                          ? {
                              className: 'first-promo',
                            }
                          : undefined)}
                      >
                        {promo.title}
                      </LiveLabel>
                    ) : (
                      promo.title
                    )}
                  </Promo.A>
                )}
              </Promo.Heading>
              <Promo.Body className="promo-paragraph" css={styles.body}>
                {promo.description}
              </Promo.Body>
              {!showLiveLabel ? (
                <div css={styles.metadataAndTopicData}>
                  {relatedTopicToShow && (
                    <a
                      href={relatedTopicToShow.link.url}
                      css={styles.relatedTopicLink}
                      {...relatedTopicClickTrackerHandler}
                    >
                      {relatedTopicToShow.title}
                    </a>
                  )}
                  <Promo.Timestamp className="promo-timestamp">
                    {promo.lastPublished}
                  </Promo.Timestamp>
                </div>
              ) : null}
            </>
          );

          return (
            <li
              key={promo.id}
              css={({ mq }: Theme) => [
                styles.item,
                isVideoCollection && styles.videoCollection,
                getStyles(promoItems.length, i, mq, isVideoCollection),
              ]}
            >
              {inSituMediaBlocks ? (
                <div>
                  <div css={styles.inSituMedia}>
                    {/* use the same one-tap player setup as a media article without its high preload */}
                    <MediaLoader
                      blocks={inSituMediaBlocks}
                      uniqueId={`in-situ-${promo.id || i}`}
                      loadPlayerOnInitialRender
                      holdingImageURL={promo.imageUrl}
                    />
                  </div>
                  <div className="promo-text">{promoText}</div>
                </div>
              ) : (
                <Promo className="">
                  <Promo.Image
                    useLargeImages={useLargeImages}
                    src={promo.imageUrl || null}
                    alt={promo.imageAlt}
                    lazyLoad={lazyLoadImages}
                    fetchPriority={fetchpriority}
                    isAmp={isAmp}
                    isPortraitImage={promo.isPortraitImage}
                    {...(isVideoCollection && { mobileSize: '100vw' })}
                    {...(isVideoCollection &&
                      i === 0 && { tabletSize: '100vw' })}
                  >
                    {isMedia && (
                      <Promo.MediaIcon type={promo.type}>
                        {showDuration ? promo.duration : ''}
                      </Promo.MediaIcon>
                    )}
                  </Promo.Image>
                  {promoText}
                </Promo>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
export default HiearchicalGrid;
