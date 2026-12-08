import { use } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import { UGC_COMPONENT_NAMES } from '../analytics.const';
import styles from './styles';
import fallbackTranslations from '../fallbackTranslations';

const Submit = () => {
  const {
    translations: {
      ugc: { submitButton = fallbackTranslations.submitButton } = {},
    },
  } = use(ServiceContext);

  const clickTracker = useClickTrackerHandler({
    componentName: UGC_COMPONENT_NAMES.FORM_SUBMIT,
    // Let the form submit without the tracker preventing the default click.
    isDismissal: true,
  });

  return (
    <button {...clickTracker} css={styles.submit} type="submit">
      {submitButton}
    </button>
  );
};

export default Submit;
