import { use } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import styles from './index.module.scss';
import fallbackTranslations from '../fallbackTranslations';

const Submit = () => {
  const {
    translations: {
      ugc: { submitButton = fallbackTranslations.submitButton } = {},
    },
  } = use(ServiceContext);

  return (
    <button className={styles.submit} type="submit">
      {submitButton}
    </button>
  );
};

export default Submit;
