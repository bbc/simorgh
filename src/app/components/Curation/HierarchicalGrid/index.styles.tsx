import { css, Theme } from '@emotion/react';
import { GROUP_1_MAX_WIDTH } from '#app/components/ThemeProvider/mediaQueries';
import { themeStyles } from '#app/components/ThemeProvider/oncePerTheme';
import pixelsToRem from '#app/utilities/pixelsToRem';

const styles = themeStyles({
  body: ({ spacings, palette, fontSizes, isDarkUi }: Theme) =>
    css({
      marginTop: 0,
      marginBottom: `${spacings.DOUBLE}rem`,
      color: isDarkUi ? palette.GREY_2 : palette.GREY_10,
      ...fontSizes.longPrimer,
    }),
  item: ({ mq, spacings }: Theme) =>
    css({
      position: 'relative',
      display: 'inline',
      minWidth: 0,
      '.promo-image': {
        'div div:nth-child(2) div': {
          padding: `${spacings.FULL}rem`,
          [mq.GROUP_4_MIN_WIDTH]: {
            padding: '0.75rem',
          },
          '.external-svg': {
            margin: 0,
            [mq.GROUP_4_MIN_WIDTH]: {
              width: `${spacings.TRIPLE}rem`,
              height: `${spacings.TRIPLE}rem`,
            },
          },
          time: {
            marginLeft: `${spacings.FULL}rem`,
            padding: '0',
          },
        },
      },
    }),
  inSituMedia: ({ spacings }: Theme) =>
    css({
      marginBottom: `${spacings.FULL}rem`,
      '.media-container': {
        margin: 0,
      },
      // keep hidden player controls from widening rtl pages on mobile
      '.media-player': {
        overflow: 'hidden',
      },
    }),
  headlineLink: () =>
    css({
      '&::before': {
        display: 'none',
      },
    }),
  list: ({ mq, spacings, isLite }: Theme) =>
    css({
      padding: 0,
      margin: `0 0 ${spacings.QUINTUPLE}rem`,
      display: 'grid',
      gridGap: `${spacings.DOUBLE}rem`,
      gridTemplateColumns: 'repeat(2, 1fr)',
      [mq.GROUP_3_MIN_WIDTH]: {
        gridTemplateColumns: 'repeat(3, 1fr)',
      },
      [mq.GROUP_4_MIN_WIDTH]: {
        gridTemplateColumns: 'repeat(4, 1fr)',
      },

      ...(isLite && {
        gridTemplateColumns: 'unset',

        [mq.GROUP_3_MIN_WIDTH]: {
          gridTemplateColumns: 'unset',
        },
        [mq.GROUP_4_MIN_WIDTH]: {
          gridTemplateColumns: 'unset',
        },

        li: {
          gridColumn: 'unset',
          gridRow: 'unset',
          paddingTop: 0,

          '&::before': {
            display: 'none',
          },
          '.promo-image': {
            display: 'none',
          },
          '.promo-text': {
            width: '100%',
            paddingInlineStart: 0,
          },
        },
      }),
    }),
  inlineIcon: ({ spacings }: Theme) =>
    css({
      display: 'none',
      padding: 0,
      paddingInlineEnd: `${spacings.HALF}rem`,
      marginInlineStart: `-${spacings.HALF}rem`,
      marginInlineEnd: `${spacings.HALF}rem`,
      verticalAlign: 'text-top',
    }),

  metadataAndTopicData: ({ fontSizes, spacings }: Theme) =>
    css({
      ...fontSizes.longPrimer,

      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      columnGap: `${spacings.FULL + spacings.HALF}rem`,
      rowGap: `${spacings.FULL}rem`,
      overflow: 'hidden',
      minWidth: 0,
      '&:focus-within': {
        overflow: 'visible',
        '.promo-timestamp::before': {
          display: 'none',
        },
      },
      '.promo-timestamp': {
        position: 'relative',
        flexShrink: 1,
        minWidth: 0,
        maxWidth: '100%',
        whiteSpace: 'normal',
        overflowWrap: 'anywhere',
        '&::before': {
          content: '""',
          position: 'absolute',
          insetInlineStart: `-${spacings.FULL}rem`,
          top: '50%',
          transform: 'translateY(-50%)',
          width: `${pixelsToRem(2)}rem`,
          height: `${pixelsToRem(2)}rem`,
          borderRadius: '50%',
          backgroundColor: 'currentColor',
          border: `${pixelsToRem(1)}rem solid transparent`,
        },
      },
    }),

  relatedTopicLink: ({ fontSizes, fontVariants, isDarkUi, palette }: Theme) =>
    css({
      ...fontSizes.brevier,
      ...fontVariants.sansRegular,
      color: isDarkUi ? palette.GREY_3 : palette.GREY_6,
      display: 'block',
      flexShrink: 1,
      minWidth: 0,
      maxWidth: '100%',
      margin: 0,
      textDecoration: 'none',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      zIndex: 1,
      '&:hover, &:focus': {
        textDecoration: 'underline',
      },
    }),

  videoCollection: ({ mq, palette, spacings }: Theme) =>
    css({
      '&:first-of-type': {
        [mq.GROUP_3_ONLY]: {
          gridColumn: '1 / -1',
        },
      },
      '&:first-of-type .promo-text': {
        [mq.GROUP_3_MIN_WIDTH]: {
          'h2, h3': {
            fontSize: `${pixelsToRem(22)}rem`,
          },
        },
      },
      '.promo-image': {
        position: 'relative',
        'div div:last-child': {
          position: 'absolute',
          bottom: 0,
          insetInlineStart: 0,
          zIndex: 1,
          div: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: palette.WHITE,
            '.external-svg': {
              position: 'static',
              color: palette.GREY_10,
              filter: 'none',
              [mq.FORCED_COLOURS]: {
                color: 'CanvasText',
                "@supports not ((mask-image: url('')) or (-webkit-mask-image: url('')))":
                  {
                    '@media (prefers-color-scheme: dark)': {
                      filter: 'invert(1)',
                    },
                  },
              },
            },
            time: {
              margin: 0,
              color: palette.GREY_10,
            },
          },
        },
        [mq.GROUP_0_MAX_WIDTH]: {
          width: '100%',
          display: 'inline-block',
          verticalAlign: 'top',
          paddingBottom: `${spacings.FULL}rem`,
        },
      },
      '.promo-text': {
        'h2, h3': {
          paddingBottom: `${spacings.FULL}rem`,
          marginBottom: 0,
          fontWeight: 'bold',
        },
        time: {
          fontSize: `${pixelsToRem(13)}rem`,
          paddingBottom: `${spacings.DOUBLE}rem`,
        },
        [mq.GROUP_2_MIN_WIDTH]: {
          'h2, h3': {
            fontSize: `${pixelsToRem(18)}rem`,
          },
        },
        [mq.GROUP_1_MAX_WIDTH]: {
          'h2, h3': {
            fontSize: `${pixelsToRem(16)}rem`,
          },
        },
        [mq.GROUP_0_MAX_WIDTH]: {
          'h2, h3': {
            fontSize: `${pixelsToRem(15)}rem`,
          },
        },
      },
      '.promo-paragraph': {
        display: 'none',
      },
      '&:first-of-type .promo-paragraph': {
        [mq.GROUP_3_MIN_WIDTH]: {
          display: 'block',
          fontSize: `${pixelsToRem(14)}rem`,
        },
        [mq.GROUP_4_MIN_WIDTH]: {
          display: 'block',
          fontSize: `${pixelsToRem(16)}rem`,
        },
      },
    }),
  videoCollectionList: ({ mq }: Theme) =>
    css({
      display: 'grid',
      listStyleType: 'none',
      padding: 0,
      margin: 0,
      [mq.GROUP_3_MIN_WIDTH]: {
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gap: `${pixelsToRem(16)}rem`,
      },
      [mq.GROUP_4_MIN_WIDTH]: {
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: `${pixelsToRem(16)}rem`,
      },
    }),
});

const DesktopBigPromo = css({
  gridColumn: 'span 2',
  gridRow: 'span 4',
  marginTop: '0.5rem',
});

const BigPromo = css({
  gridRow: 'span 3',
  gridColumn: 'span 2',
  marginTop: '0.5rem',
  '.promo-paragraph': {
    display: 'none',
  },
});

const VerticalPromo = css({
  marginTop: '0.5rem',
  gridColumn: 'span 1',
  gridRow: 'span 2',
  '.promo-image': {
    'div div:nth-child(2)': {
      [GROUP_1_MAX_WIDTH]: {
        position: 'relative',
      },
    },
  },
  '.promo-paragraph': {
    display: 'none',
  },
});

const TallPromo = css({
  gridColumn: 'span 1',
  gridRow: 'span 4',
  marginTop: '0.5rem',
  ' .promo-paragraph': {
    display: 'none',
  },
});

const CompactPromo = css({
  gridColumn: 'span 1',
  gridRow: 'span 1',
  paddingTop: '0.5rem',
  marginTop: '0.5rem',
  '.promo-image': {
    display: 'none',
  },
  '.promo-paragraph': {
    display: 'none',
  },
  '.inline-icon': {
    display: 'inline',
  },
  '::before': {
    top: 0,
    content: '""',
    background: '#e6e8ea',
    width: '100%',
    height: `${1 / 16}rem`,
    position: 'absolute',
    left: 0,
  },
});

const HorizontalPromo = css({
  gridColumn: 'span 2',
  gridRow: 'span 1',
  paddingTop: '0.5rem',
  '.promo-paragraph': {
    display: 'none',
  },
  '.promo-image': {
    width: '33%',
    display: 'inline-block',
    verticalAlign: 'top',
    'div div:nth-child(2)': {
      [GROUP_1_MAX_WIDTH]: {
        position: 'relative',
      },
    },
  },
  '.promo-text': {
    width: '67%',
    display: 'inline-block',
    verticalAlign: 'top',
    paddingInlineStart: '0.5rem',
  },
  '::before': {
    top: 0,
    content: '""',
    background: '#e6e8ea',
    width: '100%',
    height: `${1 / 16}rem`,
    position: 'absolute',
    left: 0,
  },
});

export {
  styles,
  DesktopBigPromo,
  BigPromo,
  VerticalPromo,
  TallPromo,
  CompactPromo,
  HorizontalPromo,
};
