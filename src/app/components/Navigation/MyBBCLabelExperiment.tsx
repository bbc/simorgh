import React, { ReactNode, use } from 'react';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import useViewTracker from '#app/hooks/useViewTracker';
import Experiment from '#app/components/Experiment';
import {
  ExperimentContext,
  ExperimentContextProps,
} from '#app/contexts/ExperimentContext';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import {
  MY_BBC_LABEL,
  MY_BBC_LABEL_EXPERIMENT_NAME,
  MY_BBC_LABEL_EXPERIMENT_VARIANT,
} from '#app/hooks/useMyNewsLabelTranslations/config';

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

export type MastheadViewTracker = ReturnType<typeof useViewTracker> | undefined;

const MyNewsMastheadViewTracker = ({
  isBucketed,
  outerExperiment,
  children,
}: {
  isBucketed: boolean;
  outerExperiment: ExperimentContextProps;
  children: (viewTracker: MastheadViewTracker) => ReactNode;
}) => {
  const viewTracker = useViewTracker({
    componentName: 'brasil-my-news-masthead',
  });

  // Only the masthead view belongs to My BBC; the rest of the nav keeps the
  // experiment it's rendered under.
  return (
    <ExperimentContext value={outerExperiment}>
      {children(isBucketed ? viewTracker : undefined)}
    </ExperimentContext>
  );
};

// Above the switch between the normal and sticky trees, so the masthead keeps
// one view tracker and sends one view per page.
export const MyNewsMastheadTracking = ({
  children,
}: {
  children: (viewTracker: MastheadViewTracker) => ReactNode;
}) => {
  const outerExperiment = use(ExperimentContext);

  return (
    <Experiment name={MY_BBC_LABEL_EXPERIMENT_NAME}>
      {variation => (
        <MyNewsMastheadViewTracker
          isBucketed={variation !== null}
          outerExperiment={outerExperiment}
        >
          {children}
        </MyNewsMastheadViewTracker>
      )}
    </Experiment>
  );
};

type MyNewsItemProps = {
  Li: React.ElementType;
  clickTracker: ReturnType<typeof useClickTrackerHandler>;
  eventTrackingData: EventTrackingData;
  [liProp: string]: unknown;
};

type MyNewsListItemProps = React.PropsWithChildren<
  MyNewsItemProps & { isBucketed: boolean }
>;

// Rendered inside the My BBC <Experiment>, so its clicks are attributed to it.
const MyNewsListItem = ({
  Li,
  isBucketed,
  clickTracker,
  eventTrackingData,
  children,
  ...liProps
}: MyNewsListItemProps) => {
  const myNewsClickTracker = useClickTrackerHandler(eventTrackingData);

  return (
    <Li
      {...liProps}
      clickTracker={isBucketed ? myNewsClickTracker : clickTracker}
    >
      {children}
    </Li>
  );
};

type MyNewsNavItemProps = MyNewsItemProps & { title: string };

/** The My News nav link, labelled and attributed by the My BBC experiment. */
export const MyNewsNavItem = ({ title, ...props }: MyNewsNavItemProps) => (
  <Experiment name={MY_BBC_LABEL_EXPERIMENT_NAME}>
    {variation => (
      <MyNewsListItem {...props} isBucketed={variation !== null}>
        {variation === MY_BBC_LABEL_EXPERIMENT_VARIANT ? MY_BBC_LABEL : title}
      </MyNewsListItem>
    )}
  </Experiment>
);
