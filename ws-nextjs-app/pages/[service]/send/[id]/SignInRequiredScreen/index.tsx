import { use } from 'react';
import AccountActionButtons from '#app/components/Account/AccountActionButtons';
import Heading from '#app/components/Heading';
import Paragraph from '#app/components/Paragraph';
import { ServiceContext } from '#app/contexts/ServiceContext';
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

  return (
    <section className={styles.signInRequired}>
      <Heading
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
          signInComponentName="ugc-sign-in-required-sign-in"
          registerComponentName="ugc-sign-in-required-register"
          onLightBackground
        />
      </div>
    </section>
  );
};

export default SignInRequiredScreen;
