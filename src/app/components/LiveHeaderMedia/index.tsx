import { memo, use, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import Text from '#app/components/Text';
import {
  EventMapping,
  MediaCollection,
} from '#app/components/MediaLoader/types';
import MediaLoader, { BumpLoader } from '#app/components/MediaLoader';
import filterForBlockType from '#app/lib/utilities/blockHandlers';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { RequestContext } from '#app/contexts/RequestContext';
import useViewTracker from '#app/hooks/useViewTracker';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import { EventTrackingMetadata } from '#app/models/types/eventTracking';
import { regexPunctuationSymbols } from '#app/lib/utilities/idSanitiser';
import { service as newsConfig } from '#lib/config/services/news';
import styles from './index.module.scss';
import WARNING_LEVELS from '../MediaLoader/configs/warningLevels';
import VisuallyHiddenText from '../VisuallyHiddenText';
import { Close, Play } from '../icons';

type WarningItem = {
  // eslint-disable-next-line camelcase
  warning_code: string;
  // eslint-disable-next-line camelcase
  short_description: string;
};

type LiveHeaderMediaProps = {
  mediaCollection: MediaCollection[] | null;
  clickCallback?: () => void;
};

const DEFAULT_WATCH__NOW = 'Watch Live';
const DEFAULT_CLOSE_VIDEO = 'Close video';
const DEFAULT_NO_JS_MESSAGE = newsConfig.default.translations.media.noJs;

const MemoizedMediaPlayer = memo(MediaLoader);

const LiveHeaderMedia = ({
  mediaCollection,
  clickCallback = () => null,
}: LiveHeaderMediaProps) => {
  const { translations } = use(ServiceContext);
  const { isLite, nonce } = use(RequestContext);
  const [showMedia, setShowMedia] = useState(false);
  const [hasOpenedMedia, setHasOpenedMedia] = useState(false);
  const shouldPlayWhenReady = useRef(false);
  const playerIdRef = useRef<string | undefined>(undefined);
  // The player is only mounted once the reader first opens the media, so it
  // won't exist yet on that first click. Play it once its playlist has loaded.
  const eventMapping: EventMapping = useMemo(
    () => ({
      playlistLoaded: () => {
        if (!shouldPlayWhenReady.current || !playerIdRef.current) return;

        window.mediaPlayers?.[playerIdRef.current]?.play();
        shouldPlayWhenReady.current = false;
      },
    }),
    [],
  );

  const eventTrackingData: EventTrackingMetadata = {
    componentName: 'live-header-media',
  };

  const { onClick: clickTrackerHandler } =
    useClickTrackerHandler(eventTrackingData);
  const viewTracker = useViewTracker(eventTrackingData);

  let warningLevel = WARNING_LEVELS.NO_WARNING;

  if (isLite || mediaCollection == null || mediaCollection.length === 0) {
    return null;
  }

  const {
    media: {
      watch = DEFAULT_WATCH__NOW,
      closeVideo = DEFAULT_CLOSE_VIDEO,
      noJs = DEFAULT_NO_JS_MESSAGE,
    },
  } = translations;

  const mediaItem = filterForBlockType(mediaCollection, 'liveMedia');

  const {
    model: {
      synopses: { short },
      version: { vpid, warnings },
    },
  } = mediaItem;
  playerIdRef.current = vpid;

  const titleHasPunctuation = regexPunctuationSymbols.test(
    short.trim().slice(-1),
  );

  if (warnings) {
    const { warning } = warnings;
    const highestWarning = warning.reduce(
      (maxWarning: WarningItem, currWarning: WarningItem) => {
        const maxWarningCode = WARNING_LEVELS[maxWarning.warning_code];
        const currWarningCode = WARNING_LEVELS[currWarning.warning_code];
        if (currWarningCode > maxWarningCode) {
          return currWarning;
        }
        return maxWarning;
      },
    );

    warningLevel = WARNING_LEVELS[highestWarning.warning_code];
  }

  const clickToggleMedia = () => {
    const mediaPlayer = window.mediaPlayers?.[vpid];
    if (showMedia) {
      shouldPlayWhenReady.current = false;
      mediaPlayer?.pause();
      setShowMedia(false);
    } else {
      const shouldPlay = warningLevel < WARNING_LEVELS.L1;
      shouldPlayWhenReady.current = shouldPlay;
      setHasOpenedMedia(true);
      setShowMedia(true);
      if (shouldPlay && mediaPlayer) {
        mediaPlayer.play();
        shouldPlayWhenReady.current = false;
      }
    }

    clickCallback();
  };

  const handleClick = (e: React.MouseEvent<HTMLElement, MouseEvent>) => {
    if (clickTrackerHandler) clickTrackerHandler(e);
    clickToggleMedia();
  };

  const description = (
    <Text
      size="pica"
      fontVariant="sansBold"
      as="span"
      className={clsx(
        styles.mediaDescription,
        showMedia ? styles.closeMediaDescription : styles.openMediaDescription,
        'hoverStylesText',
      )}
    >
      {showMedia && <VisuallyHiddenText>{closeVideo}, </VisuallyHiddenText>}
      <Text size="pica" fontVariant="sansBold" as="span">
        {short}
      </Text>
    </Text>
  );

  return (
    <>
      <noscript className={styles.nojs}>
        <p>{description}</p>
        <strong>{noJs}</strong>
      </noscript>
      <div className={styles.componentContainer} {...viewTracker}>
        <button
          type="button"
          onClick={e => handleClick(e)}
          data-testid="watch-now-close-button"
          className={clsx(
            'focusIndicatorInvert',
            showMedia ? styles.closeButton : styles.openButton,
            styles.mediaButton,
          )}
        >
          <div>
            {description}
            {warnings && (
              <Text
                as="span"
                size="brevier"
                fontVariant="sansRegular"
                className={styles.guidanceMessage}
                data-testid="warning-message"
              >
                <VisuallyHiddenText>
                  {titleHasPunctuation ? ' ' : ', '}
                </VisuallyHiddenText>
                {warnings.warning_text}
              </Text>
            )}
          </div>
          {!showMedia && (
            <div className={clsx('hoverStylesCTA', styles.watchLiveCta)}>
              <Text
                className={styles.watchLiveCtaText}
                size="greatPrimer"
                fontVariant="sansBold"
              >
                <Play isInverted />
                {!warnings && <VisuallyHiddenText>, </VisuallyHiddenText>}
                {watch}
              </Text>
            </div>
          )}
          {showMedia && (
            <div className={styles.closeContainer}>
              <Close isInverted />
            </div>
          )}
        </button>
        <div className={showMedia ? styles.mediaLoader : styles.hideComponent}>
          {/* Load RequireJS upfront so it is ready when the player mounts */}
          <BumpLoader nonce={nonce} />
          {hasOpenedMedia && (
            <MemoizedMediaPlayer
              blocks={mediaCollection}
              uniqueId={vpid}
              eventMapping={eventMapping}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default LiveHeaderMedia;
