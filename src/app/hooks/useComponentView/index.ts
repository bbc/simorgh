import { RefCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_VIEW_THRESHOLD = 0.5;

type UseComponentViewOptions = {
  enabled?: boolean;
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
};

type UseComponentViewResult = {
  isInView: boolean;
  ref: RefCallback<HTMLElement>;
};

const useComponentView = ({
  enabled = true,
  threshold = DEFAULT_VIEW_THRESHOLD,
  rootMargin,
  once = false,
}: UseComponentViewOptions = {}): UseComponentViewResult => {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [isInView, setIsInView] = useState(false);
  const hasBeenInViewRef = useRef(false);

  useEffect(() => {
    if (
      !enabled ||
      !element ||
      (once && hasBeenInViewRef.current) ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      entries => {
        const latestEntry = entries[entries.length - 1];
        const isEntryInView = Boolean(
          latestEntry?.isIntersecting &&
            latestEntry.intersectionRatio >= threshold,
        );

        if (once) {
          if (isEntryInView) {
            hasBeenInViewRef.current = true;
            setIsInView(true);
            observer.disconnect();
          }
        } else {
          setIsInView(isEntryInView);
        }
      },
      {
        threshold: [threshold],
        ...(rootMargin !== undefined && { rootMargin }),
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (!once) {
        setIsInView(false);
      }
    };
  }, [element, enabled, once, rootMargin, threshold]);

  return { isInView, ref: setElement };
};

export default useComponentView;
