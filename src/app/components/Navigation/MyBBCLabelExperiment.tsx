// EXPERIMENT: Brasil My BBC label. Delete this file when it ends.
import { PropsWithChildren, ReactNode } from 'react';
import Experiment from '#app/components/Experiment';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import useViewTracker from '#app/hooks/useViewTracker';
import {
  MY_BBC_LABEL,
  MY_BBC_LABEL_EXPERIMENT_NAME,
  MY_BBC_LABEL_EXPERIMENT_VARIANT,
} from '#app/hooks/useMyNewsLabelTranslations/config';
import { NAVIGATION_TRACKING_COMPONENT } from './config';

type ClickTracker = ReturnType<typeof useClickTrackerHandler>;

const MASTHEAD_COMPONENT = 'brasil-my-news-masthead';

export const isBrasilMyNewsUrl = (url: string) => {
  try {
    const { hostname, pathname } = new URL(url, 'https://www.bbc.com');
    const isBbcHost = [
      'www.bbc.com',
      'bbc.com',
      'www.bbc.co.uk',
      'bbc.co.uk',
    ].includes(hostname);

    return isBbcHost && pathname.replace(/\/$/, '') === '/portuguese/my-news';
  } catch {
    return false;
  }
};

export type MyNewsTracking = {
  /** Piano component name of the navigation the link is in. */
  componentName: string;
  isStickyNavActive: boolean;
};

type MyNewsNavItemProps = MyNewsTracking & {
  title: string;
  /** The navigation's own click tracker, for users not in the experiment. */
  clickTracker: ClickTracker;
  render: (clickTracker: ClickTracker, label: string) => ReactNode;
};

const TrackedMyNewsNavItem = ({
  componentName,
  isStickyNavActive,
  label,
  render,
}: Omit<MyNewsNavItemProps, 'title' | 'clickTracker'> & { label: string }) => {
  const clickTracker = useClickTrackerHandler({
    componentName,
    optimizelyComponentName: MASTHEAD_COMPONENT,
    trackRepeatClicks: true,
    // It also counts towards the sticky nav click metric.
    ...(isStickyNavActive && {
      additionalOptimizelyEvents: [`${NAVIGATION_TRACKING_COMPONENT}-clicks`],
    }),
  });

  return render(clickTracker, label);
};

/** The My News link, relabelled and tracked for users in the experiment. */
export const MyNewsNavItem = ({
  title,
  clickTracker,
  render,
  ...tracking
}: MyNewsNavItemProps) => (
  <Experiment name={MY_BBC_LABEL_EXPERIMENT_NAME}>
    {variation =>
      variation ? (
        <TrackedMyNewsNavItem
          {...tracking}
          label={
            variation === MY_BBC_LABEL_EXPERIMENT_VARIANT ? MY_BBC_LABEL : title
          }
          render={render}
        />
      ) : (
        render(clickTracker, title)
      )
    }
  </Experiment>
);

const MastheadRow = ({
  isInExperiment,
  className,
  children,
}: PropsWithChildren<{ isInExperiment: boolean; className?: string }>) => {
  const viewTracker = useViewTracker({ componentName: MASTHEAD_COMPONENT });

  return (
    <div className={className} {...(isInExperiment && viewTracker)}>
      {children}
    </div>
  );
};

/** The row holding the My News link, with a view tracker for the experiment. */
export const MyBBCMastheadRow = ({
  isEligible,
  className,
  children,
}: PropsWithChildren<{ isEligible: boolean; className?: string }>) =>
  isEligible ? (
    <Experiment name={MY_BBC_LABEL_EXPERIMENT_NAME}>
      {variation => (
        <MastheadRow isInExperiment={variation !== null} className={className}>
          {children}
        </MastheadRow>
      )}
    </Experiment>
  ) : (
    <div className={className}>{children}</div>
  );
