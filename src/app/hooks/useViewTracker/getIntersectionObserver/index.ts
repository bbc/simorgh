const MIN_VIEWED_PERCENT = 0.5;

type ComponentViewStateSetter = (componentHasComeIntoView: boolean) => void;

type InitObserverParams = {
  threshold?: number;
  componentViewStateSetter: ComponentViewStateSetter;
  requireVisibilityThreshold?: boolean;
  onVisibilityLoss?: () => void;
};

const initObserver = async ({
  threshold = MIN_VIEWED_PERCENT,
  componentViewStateSetter,
  requireVisibilityThreshold = false,
  onVisibilityLoss,
}: InitObserverParams) => {
  const callback = (elements: IntersectionObserverEntry[]) => {
    if (requireVisibilityThreshold) {
      const latestStates = new Map<Element, boolean>();
      elements.forEach(element => {
        const isVisible =
          element.isIntersecting && element.intersectionRatio >= threshold;
        if (!isVisible) onVisibilityLoss?.();
        latestStates.set(element.target, isVisible);
      });
      componentViewStateSetter([...latestStates.values()].some(Boolean));
      return;
    }

    const someElementsAreInView = elements.some(
      element => element.isIntersecting,
    );

    componentViewStateSetter(someElementsAreInView);
  };

  const options = {
    threshold: [threshold],
  };

  return new IntersectionObserver(callback, options);
};

export default initObserver;
