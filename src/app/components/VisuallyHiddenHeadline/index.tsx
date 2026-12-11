import VisuallyHiddenText from '../VisuallyHiddenText';

type HeadlineBlock = {
  model?: {
    blocks?: HeadlineBlock[] | null;
    text?: string | null;
  } | null;
} | null;

export interface VisuallyHiddenHeadlineProps {
  blocks?: HeadlineBlock[] | null;
}

const VisuallyHiddenHeadline = ({ blocks }: VisuallyHiddenHeadlineProps) => {
  const text = blocks?.[0]?.model?.blocks?.[0]?.model?.text;

  if (!text) {
    return null;
  }

  return (
    <VisuallyHiddenText as="h1" id="content" tabIndex={-1}>
      {text}
    </VisuallyHiddenText>
  );
};

export default VisuallyHiddenHeadline;
