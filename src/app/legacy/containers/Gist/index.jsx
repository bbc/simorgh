import { use, useMemo } from 'react';
import styled from '@emotion/styled';
import { useTheme } from '@emotion/react';
import {
  GEL_SPACING_HLF,
  GEL_SPACING_DBL,
  GEL_SPACING_QUAD,
  GEL_SPACING_TRPL,
  GEL_SPACING_HLF_TRPL,
} from '#psammead/gel-foundations/src/spacings';
import { GEL_GROUP_3_SCREEN_WIDTH_MIN } from '#psammead/gel-foundations/src/breakpoints';
import Blocks from '#app/components/Blocks';
import fragment from '#app/components/Fragment';
import InlineSpan from '#app/components/InlineSpan';
import UrlLinkBlock from '#app/components/UrlLinkBlock';
import useViewTracker from '#hooks/useViewTracker';
import useClickTrackerHandler from '#hooks/useClickTrackerHandler';
import useTrackingToggle from '#hooks/useTrackingToggle';
import Text from '#containers/Text';
import { GridItemLarge } from '#components/Grid';
import { RequestContext } from '#contexts/RequestContext';
import { ServiceContext } from '../../../contexts/ServiceContext';
import UnorderedList from '../BulletedList';
import BulletedListItem from '../BulletedListItem';

const GistWrapper = styled.div`
  color: ${props => props.theme.palette.GREY_6};
  border-top: ${GEL_SPACING_HLF} solid ${props => props.theme.palette.POSTBOX};
  background-color: ${({ theme }) =>
    theme.isDarkUi ? theme.palette.GREY_3 : theme.palette.WHITE};
  ${({ dir }) =>
    dir === 'ltr'
      ? `padding: ${GEL_SPACING_TRPL} ${GEL_SPACING_TRPL} 0 ${GEL_SPACING_DBL};`
      : `padding: ${GEL_SPACING_TRPL} ${GEL_SPACING_DBL} 0 ${GEL_SPACING_TRPL};`}
  margin-bottom: ${GEL_SPACING_QUAD};
  @media (min-width: ${GEL_GROUP_3_SCREEN_WIDTH_MIN}) {
    padding: ${GEL_SPACING_QUAD} ${GEL_SPACING_QUAD} 0 ${GEL_SPACING_QUAD};
  }
`;

const GistIntroduction = styled.strong`
  ${({ theme: { fontVariants } }) => fontVariants.sansBold};
  ${({ theme: { fontSizes } }) => fontSizes.doublePica};
  display: inline-block;
  padding-bottom: ${GEL_SPACING_TRPL};
  color: ${({ theme }) => theme.isDarkUi && theme.palette.GREY_8};
`;

const GistList = styled(UnorderedList)`
  margin-bottom: 0;
  padding: 0;

  ul {
    padding: 0;

    & > li {
      color: ${({ theme }) => theme.isDarkUi && theme.palette.GREY_8};

      &::before {
        background-color: ${({ theme }) =>
          theme.isDarkUi && theme.palette.GREY_8};
        border-color: ${({ theme }) => theme.isDarkUi && theme.palette.GREY_8};
      }
    }
  }

  li {
    ${({ theme: { fontVariants } }) => fontVariants.sansRegular};
    ${({ theme: { fontSizes } }) => fontSizes.greatPrimer};
    ${({ direction }) => `padding-${direction}: ${GEL_SPACING_HLF_TRPL};`}
    margin-bottom: ${GEL_SPACING_DBL};

    &:last-child {
      padding-bottom: ${GEL_SPACING_DBL};
    }

    > * {
      color: ${({ theme }) => theme.isDarkUi && theme.palette.GREY_8};

      &:visited {
        color: ${({ theme }) => theme.isDarkUi && theme.palette.GREY_6};
      }
    }
  }

  @media (min-width: ${GEL_GROUP_3_SCREEN_WIDTH_MIN}) {
    ${({ direction }) => `padding-${direction}: ${GEL_SPACING_DBL};`}
    li:last-child {
      padding-bottom: ${GEL_SPACING_QUAD};
    }
  }
`;

const eventTrackingData = { componentName: 'gist' };

const GistLink = ({ locator, ...props }) => {
  const { trackingIsEnabled } = useTrackingToggle('gist');
  const clickTracker = useClickTrackerHandler({
    ...eventTrackingData,
    url: locator,
  });
  return (
    <UrlLinkBlock
      locator={locator}
      {...props}
      {...(trackingIsEnabled && clickTracker)}
    />
  );
};

const GistInline = ({ blocks, language }) => (
  <InlineSpan lang={language}>
    <Blocks
      blocks={blocks}
      componentsToRender={{ fragment, urlLink: GistLink }}
    />
  </InlineSpan>
);

const GistListItem = props => (
  <BulletedListItem
    {...props}
    urlLinkComponent={GistLink}
    inlineComponent={GistInline}
  />
);

const componentsToRender = (dir, bulletPointColour, isLite) => {
  const textRenderers = {
    unorderedList: props => (
      <GistList
        {...props}
        direction={dir === 'rtl' ? 'right' : 'left'}
        bulletPointShape="square"
        bulletPointColour={bulletPointColour}
        listItemComponent={isLite ? undefined : GistListItem}
      />
    ),
  };
  return {
    text: props => <Text {...props} componentsToRender={textRenderers} />,
  };
};

const Gist = ({ blocks }) => {
  const { dir, translations } = use(ServiceContext);
  const { isLite } = use(RequestContext);
  const {
    palette: { GREY_6: bulletPointColour },
  } = useTheme();
  const gistTitle = translations?.gist ?? 'At a glance';
  const viewTracker = useViewTracker(eventTrackingData, 5000);
  const renderers = useMemo(
    () => componentsToRender(dir, bulletPointColour, isLite),
    [dir, bulletPointColour, isLite],
  );
  return (
    <GridItemLarge role="region" aria-labelledby="gist-title">
      <GistWrapper dir={dir} {...(!isLite && viewTracker)}>
        <GistIntroduction id="gist-title">{gistTitle}</GistIntroduction>
        <Blocks blocks={blocks} componentsToRender={renderers} />
      </GistWrapper>
    </GridItemLarge>
  );
};

export default Gist;
