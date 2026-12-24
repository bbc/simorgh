import { use } from 'react';
import styled from '@emotion/styled';
import {
  GEL_GROUP_3_SCREEN_WIDTH_MIN,
  GEL_GROUP_3_SCREEN_WIDTH_MAX,
} from '#psammead/gel-foundations/src/breakpoints';
import {
  GEL_SPACING_DBL,
  GEL_SPACING_TRPL,
} from '#psammead/gel-foundations/src/spacings';
import useViewTracker from '#hooks/useViewTracker';
import StoryPromoList, {
  StoryPromoListItem,
} from '#app/components/StoryPromoList';
import { ServiceContext } from '../../../contexts/ServiceContext';
import CpsOnwardJourney from '../CpsOnwardJourney';
import FrostedGlassPromo from '../../../components/FrostedGlassPromo/lazy';
import styles from './index.module.scss';

const eventTrackingData = {
  block: {
    componentName: 'features',
  },
};

const StoryPromoUlFeatures = styled.ul`
  @media (min-width: ${GEL_GROUP_3_SCREEN_WIDTH_MIN}) and (max-width: ${GEL_GROUP_3_SCREEN_WIDTH_MAX}) {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    column-gap: ${GEL_SPACING_DBL};
    row-gap: ${GEL_SPACING_TRPL};
  }
`;

const PromoListComponent = ({ promoItems, dir = 'ltr', experimentProps }) => {
  const { serviceDatetimeLocale } = use(ServiceContext);

  const eventTrackingDataWithOptimizely = {
    block: {
      ...eventTrackingData.block,
      ...(experimentProps && experimentProps),
    },
  };

  const viewTracker = useViewTracker(eventTrackingDataWithOptimizely.block);

  return (
    <StoryPromoUlFeatures
      as={StoryPromoList}
      className={styles.list}
      role="list"
    >
      {promoItems.map((item, promoIndex) => {
        return (
          <StoryPromoListItem
            key={item.id || item.uri}
            {...viewTracker}
            className={styles.item}
            role="listitem"
          >
            <FrostedGlassPromo
              item={item}
              index={promoIndex}
              dir={dir}
              displayImage
              displaySummary={false}
              serviceDatetimeLocale={serviceDatetimeLocale}
              eventTrackingData={eventTrackingDataWithOptimizely}
              sectionType="features-and-analysis"
            />
          </StoryPromoListItem>
        );
      })}
    </StoryPromoUlFeatures>
  );
};

const PromoComponent = ({ promo, dir = 'ltr', experimentProps }) => {
  const { serviceDatetimeLocale } = use(ServiceContext);

  const eventTrackingDataWithOptimizely = {
    block: {
      ...eventTrackingData.block,
      ...(experimentProps && experimentProps),
    },
  };

  const viewTracker = useViewTracker(eventTrackingDataWithOptimizely.block);

  return (
    <div {...viewTracker}>
      <FrostedGlassPromo
        item={promo}
        dir={dir}
        displayImage
        serviceDatetimeLocale={serviceDatetimeLocale}
        eventTrackingData={eventTrackingDataWithOptimizely}
        sectionType="features-and-analysis"
      />
    </div>
  );
};

const FeaturesAnalysis = ({
  content,
  parentColumns,
  sectionLabelBackground,
  experimentProps = {},
}) => {
  const { translations } = use(ServiceContext);

  const title = translations?.featuresAnalysisTitle ?? 'Features & Analysis';

  return (
    <CpsOnwardJourney
      labelId="features-analysis-heading"
      title={title}
      content={content}
      parentColumns={parentColumns}
      promoComponent={PromoComponent}
      promoListComponent={PromoListComponent}
      columnType="secondary"
      sectionLabelBackground={sectionLabelBackground}
      experimentProps={experimentProps}
    />
  );
};

export default FeaturesAnalysis;
