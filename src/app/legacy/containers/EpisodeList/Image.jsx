import { use } from 'react';

import styled from '@emotion/styled';
import omit from 'ramda/src/omit';

import Image from '#app/components/Image';
import { mediaIcons } from '#app/components/icons/shared';
import pixelsToRem from '#app/utilities/pixelsToRem';
import {
  GEL_GROUP_2_SCREEN_WIDTH_MIN,
  GEL_GROUP_3_SCREEN_WIDTH_MIN,
} from '#psammead/gel-foundations/src/breakpoints';
import {
  GEL_SPACING,
  GEL_SPACING_DBL,
  GEL_SPACING_HLF,
} from '#psammead/gel-foundations/src/spacings';
import { RequestContext } from '../../../contexts/RequestContext';
import { withEpisodeContext } from './helpers';

const Wrapper = styled.div`
  display: inline-block;
  position: relative;
  width: 4.375rem;
  ${({ dir }) => `margin-${dir === 'ltr' ? 'right' : 'left'}: ${GEL_SPACING};`}
  @media (min-width: ${GEL_GROUP_2_SCREEN_WIDTH_MIN}) {
    width: 7.5rem;
  }
  @media (min-width: ${GEL_GROUP_3_SCREEN_WIDTH_MIN}) {
    ${({ dir }) =>
      `margin-${dir === 'ltr' ? 'right' : 'left'}: ${GEL_SPACING_DBL};`}
    width: 14.375rem;
  }
`;

const LitePlayWrapper = withEpisodeContext(styled.div`
  padding: ${GEL_SPACING_HLF};
  @media (min-width: ${GEL_GROUP_2_SCREEN_WIDTH_MIN}) {
    padding: ${GEL_SPACING};
  }
  .external-svg {
    margin: 0 0 ${pixelsToRem(1)}px 0;
    height: 0.6rem;
    width: 0.7rem;
    color: ${props => props.theme.palette.WHITE};
    @supports not ((mask-image: url('')) or (-webkit-mask-image: url(''))) {
      filter: invert(1);
    }
    @media screen and (forced-colors: active) {
      color: linkText;
      @supports not ((mask-image: url('')) or (-webkit-mask-image: url(''))) {
        filter: none;
        @media (prefers-color-scheme: dark) {
          filter: invert(1);
        }
      }
    }
  }
`);

const PlayWrapper = withEpisodeContext(styled.div`
  background-color: ${props => props.theme.palette.EBON};
  padding: ${GEL_SPACING_HLF};
  @media (min-width: ${GEL_GROUP_2_SCREEN_WIDTH_MIN}) {
    padding: ${GEL_SPACING};
  }

  .external-svg {
    margin: 0 0 1px 0;
    height: 0.6rem;
    width: 0.7rem;
    color: ${props => props.theme.palette.WHITE};
    @supports not ((mask-image: url('')) or (-webkit-mask-image: url(''))) {
      filter: invert(1);
    }
    @media screen and (forced-colors: active) {
      color: linkText;
      @supports not ((mask-image: url('')) or (-webkit-mask-image: url(''))) {
        filter: none;
        @media (prefers-color-scheme: dark) {
          filter: invert(1);
        }
      }
    }
  }

  @media (min-width: ${GEL_GROUP_2_SCREEN_WIDTH_MIN}) {
    position: absolute;
    bottom: 0;
  }
`);

const DurationWrapper = withEpisodeContext(styled.span`
  ${({ theme: { fontSizes } }) => fontSizes.minion};
  ${({ theme: { fontVariants } }) => fontVariants.sansRegular};
  color: ${props => props.theme.palette.WHITE};
  ${({ dir }) =>
    dir === 'rtl'
      ? `padding: 0 ${GEL_SPACING_HLF} 0 0;`
      : `padding: 0 0 0 ${GEL_SPACING_HLF};`}
`);

const EpisodeImage = props => {
  const { duration = '', alt = '', dir } = props;

  const { isLite } = use(RequestContext);

  const selectImgProps = omit([
    'alt',
    'duration',
    'classname',
    'script',
    'service',
    'dir',
  ]);

  return isLite ? (
    <div>
      <LitePlayWrapper aria-hidden="true">
        {mediaIcons.video}
        {duration && <DurationWrapper>{duration}</DurationWrapper>}
      </LitePlayWrapper>
    </div>
  ) : (
    <Wrapper dir={dir}>
      <Image alt={alt} aspectRatio={[16, 9]} {...selectImgProps(props)} />
      <PlayWrapper aria-hidden="true">
        {mediaIcons.video}
        {duration && <DurationWrapper>{duration}</DurationWrapper>}
      </PlayWrapper>
    </Wrapper>
  );
};

export default withEpisodeContext(EpisodeImage);
