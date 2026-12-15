import Paragraph from '#app/components/Paragraph';
import styles from './index.module.scss';

const OnDemandParagraphContainer = ({ idAttr = null, text, testid = '' }) => {
  if (!text) return null;

  return (
    <Paragraph
      legacy
      className={styles.paragraph}
      id={idAttr}
      {...(testid && { 'data-testid': testid })}
    >
      {text}
    </Paragraph>
  );
};

export default OnDemandParagraphContainer;
