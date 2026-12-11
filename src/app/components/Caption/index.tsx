// biome-ignore-all lint/a11y/useValidAriaRole: role="text" groups related caption text for screen readers.
import { use } from 'react';

import clsx from 'clsx';

import { ServiceContext } from '#app/contexts/ServiceContext';
import Blocks from '#app/legacy/containers/Blocks';
import { OptimoBlock } from '#app/models/types/optimo';
import DecoratedInline from '../DecoratedInline';
import DecoratedInlineLink from '../DecoratedInlineLink';
import Fragment from '../Fragment';
import Text from '../Text';
import VisuallyHiddenText from '../VisuallyHiddenText';
import textStyles from './index.module.scss';
import styles from './index.style';

const componentsToRender = {
  fragment: Fragment,
  urlLink: DecoratedInlineLink,
  inline: DecoratedInline,
};

type BlockModel = { blocks?: OptimoBlock[] };

const chooseOffscreenText = (
  mediaType: string,
  videoCaption: string,
  imageCaption: string,
  audioCaption: string,
  defaultText: string,
) => {
  switch (mediaType) {
    case 'video':
      return videoCaption;
    case 'image':
      return imageCaption;
    case 'audio':
      return audioCaption;
    default:
      return defaultText;
  }
};

const renderParagraph = (block: OptimoBlock) => {
  const paragraphBlock = (block?.model as BlockModel)?.blocks ?? null;

  if (!paragraphBlock) return null;

  return (
    <span data-testid="caption-paragraph" key={paragraphBlock?.[0]?.id ?? null}>
      <Blocks blocks={paragraphBlock} componentsToRender={componentsToRender} />
    </span>
  );
};

const renderCaption = (
  paragraphBlocks: OptimoBlock[],
  offscreenText: string,
  dir: string,
  className?: string,
) => (
  <Text
    className={clsx(textStyles.caption, className)}
    css={styles.captionStyles}
    size="longPrimer"
    fontVariant="sansRegular"
    as="figcaption"
    dir={dir}
  >
    <span role="text">
      {offscreenText && (
        <VisuallyHiddenText>{offscreenText}</VisuallyHiddenText>
      )}
      {paragraphBlocks.map((block: OptimoBlock) => renderParagraph(block))}
    </span>
  </Text>
);

const CaptionContainer = ({ block, type, className }: Props) => {
  const {
    imageCaptionOffscreenText,
    videoCaptionOffscreenText,
    defaultCaptionOffscreenText,
    audioCaptionOffscreenText,
    dir,
  } = use(ServiceContext);

  const offscreenText = chooseOffscreenText(
    type,
    videoCaptionOffscreenText,
    imageCaptionOffscreenText,
    audioCaptionOffscreenText,
    defaultCaptionOffscreenText,
  );

  const paragraphBlocks = (
    block?.model as {
      blocks?: { model?: BlockModel }[];
    }
  )?.blocks?.[0]?.model?.blocks;

  if (!paragraphBlocks) return null;

  return renderCaption(paragraphBlocks, offscreenText, dir, className);
};

type Props = {
  block: OptimoBlock;
  type: string;
  className?: string;
};

export default CaptionContainer;
