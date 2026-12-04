import { use } from 'react';

import styled from '@emotion/styled';

import useViewTracker from '#app/hooks/useViewTracker';
import { GRID_SUPPORT_QUERY } from '#app/lib/cssFeatureQueries.const';
import { GEL_GROUP_3_SCREEN_WIDTH_MIN } from '#psammead/gel-foundations/src/breakpoints';
import {
  GEL_SPACING,
  GEL_SPACING_DBL,
} from '#psammead/gel-foundations/src/spacings';
import Grid from '#psammead/psammead-grid/src';
import { ServiceContext } from '../../../contexts/ServiceContext';
import ProgramCard from './ProgramCard';
import StartTime from './StartTime';

const StartTimeWrapper = styled.div`
  padding-bottom: ${GEL_SPACING};
`;

// Reset default of <ul> style
const StyledGrid = styled(Grid)`
  padding: 0;
  margin: 0;
  @media (max-width: ${GEL_GROUP_3_SCREEN_WIDTH_MIN}) {
    padding: 0;
  }
`;

// Using flex-box on browsers that do not support grid will break grid fallback defined in psammead-grid
const StyledFlexGrid = styled(Grid)`
  @supports (${GRID_SUPPORT_QUERY}) {
    display: flex;
    flex-direction: column;
  }
  position: relative;
  padding-bottom: ${GEL_SPACING_DBL};
`;

const schedulesGridProps = {
  enableGelGutters: true,
  columns: {
    group0: 4,
    group1: 4,
    group2: 6,
    group3: 6,
    group4: 8,
    group5: 8,
  },
  margins: {
    group0: true,
    group1: true,
    group2: true,
  },
};

const programGridProps = {
  item: true,
  columns: {
    group0: 4,
    group1: 4,
    group2: 6,
    group3: 3,
    group4: 2,
    group5: 2,
  },
};

const RadioSchedule = ({ schedule, ...props }) => {
  const { dir } = use(ServiceContext);

  const {
    eventTrackingData = {
      componentName: 'radio-schedule',
    },
  } = props;

  const eventTrackingDataExtended = {
    ...eventTrackingData,
    groupTracker: {
      ...eventTrackingData?.groupTracker,
      itemCount: schedule.length,
    },
  };

  const viewTracker = useViewTracker(eventTrackingDataExtended);

  return (
    <StyledGrid
      forwardedAs="ul"
      dir={dir}
      {...schedulesGridProps}
      role="list"
      {...viewTracker}
    >
      {schedule.map(({ id, ...program }, index) => (
        <StyledFlexGrid
          dir={dir}
          parentColumns={schedulesGridProps.columns}
          parentEnableGelGutters
          {...programGridProps}
          key={id}
          as="li"
          data-e2e={program.state}
          role="listitem"
        >
          <StartTimeWrapper key="start-time">
            <StartTime timestamp={program.startTime} />
          </StartTimeWrapper>
          <ProgramCard
            key="program-card"
            {...props}
            eventTrackingData={eventTrackingDataExtended}
            position={index}
            program={program}
            id={id} // This ID is a temporary fix for the a11y nested span's bug experienced in TalkBack, refer to the following issue: https://github.com/bbc/simorgh/issues/9652
          />
        </StyledFlexGrid>
      ))}
    </StyledGrid>
  );
};

export default RadioSchedule;
