import {
  FocusEvent,
  PropsWithChildren,
  Ref,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import clsx from 'clsx';

import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import useComponentView from '#app/hooks/useComponentView';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import { FontVariant, GelFontSize } from '../../models/types/theming';
import ButtonLikeWrapper from './ButtonLikeWrapper';
import CallToActionLinkContext from './CallToActionLinkContext';
import Chevron from './Chevron';
import styles from './index.module.scss';
import Text from './Text';

export const GLOW_DELAY_MS = 2000;

type CallToActionLinkProps = {
  id?: string;
  url: string;
  className?: string;
  eventTrackingData?: EventTrackingData;
  alignWithMargin?: boolean;
  download?: boolean;
  fontVariant?: FontVariant;
  size?: GelFontSize;
  enableGlow?: boolean;
  ref?: Ref<HTMLAnchorElement>;
};

const setRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref) {
    const refObject = ref;
    refObject.current = value;
  }
};

const CallToActionLink = ({
  id,
  url,
  children,
  eventTrackingData,
  alignWithMargin,
  download = false,
  className,
  fontVariant = 'sansBold',
  size = 'pica',
  enableGlow = false,
  ref,
  ...htmlAttributes
}: PropsWithChildren<CallToActionLinkProps>) => {
  const clickTrackerHandler = useClickTrackerHandler(eventTrackingData);
  const [hasGlowed, setHasGlowed] = useState(false);
  const [isGlowCancelled, setIsGlowCancelled] = useState(false);
  const canGlow = enableGlow && !isGlowCancelled;
  const { isInView, ref: componentViewRef } = useComponentView({
    enabled: canGlow && !hasGlowed,
  });

  useEffect(() => {
    if (!canGlow || hasGlowed || !isInView) return undefined;

    const glowTimer = setTimeout(() => {
      setHasGlowed(true);
    }, GLOW_DELAY_MS);

    return () => clearTimeout(glowTimer);
  }, [canGlow, hasGlowed, isInView]);

  const cancelGlowOnKeyboardFocus = (event: FocusEvent<HTMLAnchorElement>) => {
    if (event.currentTarget.matches(':focus-visible')) {
      setIsGlowCancelled(true);
    }
  };

  const mergedRef = useCallback(
    (element: HTMLAnchorElement | null) => {
      componentViewRef(element);
      setRef(ref, element);
    },
    [componentViewRef, ref],
  );

  const callToActionLinkContextValue = useMemo(
    () => ({
      fontVariant,
      size,
      isGlowing: hasGlowed && canGlow,
    }),
    [fontVariant, hasGlowed, canGlow, size],
  );

  if (!url) return null;

  return (
    <a
      ref={mergedRef}
      {...(id && { id })}
      href={url}
      {...(eventTrackingData && clickTrackerHandler)}
      className={clsx(
        styles.link,
        alignWithMargin && styles.alignWithMargin,
        className,
      )}
      download={download}
      {...(enableGlow && { onFocus: cancelGlowOnKeyboardFocus })}
      {...htmlAttributes}
    >
      <CallToActionLinkContext.Provider value={callToActionLinkContextValue}>
        {children}
      </CallToActionLinkContext.Provider>
    </a>
  );
};

CallToActionLink.Chevron = Chevron;
CallToActionLink.ButtonLikeWrapper = ButtonLikeWrapper;
CallToActionLink.Text = Text;

export default CallToActionLink;
