const MIN_VIEWED_PERCENT = 0.5;

type ComponentViewStateSetter = (componentHasComeIntoView: boolean) => void;

type InitObserverParams = {
  threshold?: number;
  componentViewStateSetter: ComponentViewStateSetter;
  requireVisibilityThreshold?: boolean;
};

const initObserver = async ({
  threshold = MIN_VIEWED_PERCENT,
  componentViewStateSetter,
  requireVisibilityThreshold = false,
}: InitObserverParams) => {
  const callback = (elements: IntersectionObserverEntry[]) => {
    const someElementsAreInView = elements.some(
      element =>
        element.isIntersecting &&
        (!requireVisibilityThreshold || element.intersectionRatio >= threshold),
    );

    componentViewStateSetter(someElementsAreInView);
  };

  const options = {
    threshold: [threshold],
  };

  return new IntersectionObserver(callback, options);
};

export default initObserver;
