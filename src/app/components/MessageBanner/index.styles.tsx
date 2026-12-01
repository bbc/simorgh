import { css, Theme } from '@emotion/react';

const IMAGE_WIDTH = 184;
const IMAGE_WIDTH_GROUP_3_MIN_WIDTH = 224;
const IMAGE_WIDTH_GROUP_4_MIN_WIDTH = 360;
// 16:9 aspect-ratio height of the desktop image, used to reserve enough
// `.card` height so the absolutely positioned image can't protrude above
// the gradient background when the heading/description are short or
// absent (WS-3540).
const IMAGE_HEIGHT_GROUP_4_MIN_WIDTH = (IMAGE_WIDTH_GROUP_4_MIN_WIDTH * 9) / 16;

const styles = {
  IMAGE_WIDTH,
  IMAGE_WIDTH_GROUP_3_MIN_WIDTH,
  IMAGE_WIDTH_GROUP_4_MIN_WIDTH,
  card: ({ mq }: Theme) =>
    css({
      height: 'auto',
      background:
        'radial-gradient(circle at 20% 90%, #A20219, #180109 60%, #500115 90%)',
      paddingLeft: '1rem',
      paddingRight: '1rem',
      [mq.GROUP_3_MIN_WIDTH]: {
        background:
          'linear-gradient(-120deg, #A20219 0%, #180109 54%, #180109 90%)',
      },
      [mq.FORCED_COLOURS]: {
        border: '0.1875rem solid transparent',
      },
    }),
  cardDesktop: ({ mq }: Theme) =>
    css({
      [mq.GROUP_4_MIN_WIDTH]: {
        position: 'relative',
        minHeight: `${IMAGE_HEIGHT_GROUP_4_MIN_WIDTH}px`,
      },
    }),
  textWrap: ({ mq }: Theme) =>
    css({
      [mq.GROUP_3_ONLY]: {
        width: '66%',
      },
      [mq.GROUP_4_MIN_WIDTH]: {
        width: '75%',
      },
    }),
  // Narrower than the default GROUP_4_MIN_WIDTH width above, to leave room for
  // the larger desktop image and prevent text/CTA overlap (WS-3540).
  textWrapDesktop: ({ mq }: Theme) =>
    css({
      [mq.GROUP_4_MIN_WIDTH]: {
        width: '60%',
      },
    }),
  paragraph: ({ palette }: Theme) =>
    css({
      paddingBottom: '1rem',
      color: palette.WHITE,
    }),
  image: ({ mq }: Theme) =>
    css({
      maxWidth: `${IMAGE_WIDTH}px`,
      [mq.GROUP_3_MIN_WIDTH]: {
        maxWidth: `${IMAGE_WIDTH_GROUP_3_MIN_WIDTH}px`,
        insetInlineEnd: 0,
        position: 'absolute',
      },

      img: { objectPosition: 'top' },
    }),

  // Larger desktop image, aligned with the News banner presentation
  // (WS-3540). `insetBlockEnd: 0` anchors it to the bottom of `.card` (its
  // positioned ancestor, see cardDesktop above) explicitly, rather than
  // relying on the flex row's alignment for its static position.
  imageDesktop: ({ mq }: Theme) =>
    css({
      [mq.GROUP_4_MIN_WIDTH]: {
        maxWidth: `${IMAGE_WIDTH_GROUP_4_MIN_WIDTH}px`,
        insetBlockEnd: 0,

        img: { objectFit: 'contain', objectPosition: 'bottom' },
      },
    }),
  flex: ({ mq }: Theme) =>
    css({
      display: 'flex',
      flexDirection: 'column-reverse',
      alignItems: 'center',
      [mq.GROUP_3_MIN_WIDTH]: {
        display: 'flex',
        flexDirection: 'row-reverse',
        justifyContent: 'start',
        alignItems: 'flex-end',
        position: 'relative',
      },
    }),
  flexDesktop: ({ mq }: Theme) =>
    css({
      [mq.GROUP_4_MIN_WIDTH]: {
        position: 'static',
      },
    }),
};
export default styles;
