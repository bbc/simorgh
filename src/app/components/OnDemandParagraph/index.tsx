import Paragraph from '#app/components/Paragraph';
import styles from './index.module.scss';

export interface OnDemandParagraphProps {
  idAttr?: string | null;
  text?: string | null;
  testid?: string;
}

const OnDemandParagraph = ({
  idAttr,
  text,
  testid = '',
}: OnDemandParagraphProps) => {
  if (!text) return null;

  return (
    <Paragraph
      legacy
      className={styles.paragraph}
      {...(idAttr && { id: idAttr })}
      {...(testid && { 'data-testid': testid })}
    >
      {text}
    </Paragraph>
  );
};

export default OnDemandParagraph;
