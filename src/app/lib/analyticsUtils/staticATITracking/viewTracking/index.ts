/* istanbul ignore next */
export default () => {
  const MIN_VIEWED_PERCENT = 0.5;
  const VIEWED_DURATION_MS = 1000;
  const options = { threshold: MIN_VIEWED_PERCENT };
  const STATIC_REVERB_VIEW_TRACKING = 'data-static-reverb-view';
  const firedURLs: string[] = [];
  const timers = new Map<Element, ReturnType<typeof setTimeout>>();

  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const { target } = entry;
        const customDuration = target.getAttribute(
          'data-static-reverb-view-duration',
        );
        if (
          entry.isIntersecting &&
          (!customDuration || entry.intersectionRatio >= MIN_VIEWED_PERCENT)
        ) {
          if (timers.has(target)) return;
          const reverbUrl = target.getAttribute(
            STATIC_REVERB_VIEW_TRACKING,
          ) as string;
          const duration = Number(customDuration) || VIEWED_DURATION_MS;

          const timer = setTimeout(() => {
            if (!firedURLs.includes(reverbUrl)) {
              window.processClientDeviceAndSendStaticBeacon({ reverbUrl });
              firedURLs.push(reverbUrl);
            }
            timers.delete(target);
            observer.unobserve(target);
          }, duration);
          if (customDuration) timers.set(target, timer);
        } else if (customDuration) {
          clearTimeout(timers.get(target));
          timers.delete(target);
        }
      });
    }, options);

    const targets = document.querySelectorAll(
      `[${STATIC_REVERB_VIEW_TRACKING}]`,
    );
    targets.forEach(target => observer.observe(target));
  }
};
