import { use } from 'react';

import AccountActionButtons from '#app/components/Account/AccountActionButtons';
import Heading from '#app/components/Heading';
import Paragraph from '#app/components/Paragraph';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useViewTracker from '#app/hooks/useViewTracker';
import { UGC_COMPONENT_NAMES } from '../analytics.const';
import fallbackTranslations from '../fallbackTranslations';
import styles from './index.module.scss';

const SignInRequiredScreen = () => {
  const {
    translations: {
      ugc: {
        signInRequiredHeading = fallbackTranslations.signInRequiredHeading,
        signInRequiredDescription = fallbackTranslations.signInRequiredDescription,
      } = {},
    },
  } = use(ServiceContext);
  const formAccessViewTracker = useViewTracker({
    componentName: UGC_COMPONENT_NAMES.FORM_ACCESS,
  });

  return (
    <section className={styles.signInRequired}>
      <Heading
        {...formAccessViewTracker}
        level={1}
        id="content"
        tabIndex={-1}
        size="trafalgar"
        className={styles.heading}
      >
        {signInRequiredHeading}
      </Heading>
      <Paragraph className={styles.description}>
        {signInRequiredDescription}
      </Paragraph>
      <div className={styles.actionButtonsContainer}>
        <AccountActionButtons
          signInComponentName={UGC_COMPONENT_NAMES.SIGN_IN}
          registerComponentName={UGC_COMPONENT_NAMES.REGISTER}
          onLightBackground
        />
      </div>
    </section>
  );
};

export default SignInRequiredScreen;
