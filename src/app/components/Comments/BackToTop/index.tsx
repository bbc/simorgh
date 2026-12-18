import { UpArrowIcon } from '#app/components/icons';
import Button from '../Button';
import { useComments } from '../context';
import { focusElement } from '../helpers';
import { SECTION_HEADING_ID } from '../ids';
import styles from './index.module.scss';

const BackToTop = () => {
  const { translations } = useComments();

  const goToTop = () => {
    document
      .getElementById(SECTION_HEADING_ID)
      ?.scrollIntoView({ block: 'start' });
    focusElement({ elementId: SECTION_HEADING_ID, preventScroll: true });
  };

  return (
    <Button
      className={styles.button}
      endIcon={<UpArrowIcon />}
      onClick={goToTop}
    >
      {translations.backToTop}
    </Button>
  );
};

export default BackToTop;
