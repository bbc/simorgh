import Heading from '#app/components/Heading';
import Text from '#app/components/Text';
import useMyNewsLabelTranslations from '#app/hooks/useMyNewsLabelTranslations';
import AccountActionButtons from '#app/components/Account/AccountActionButtons';
import styles from './index.module.scss';
import headingStyles from '../headings.module.scss';

const MyNewsPageGuest = () => {
  const translations = useMyNewsLabelTranslations();

  return (
    <>
      <Heading
        id="content"
        tabIndex={-1}
        level={1}
        className={headingStyles.guestHeading}
        size="paragon"
      >
        {translations?.myNews?.guestTitle}
      </Heading>
      <Text size="longPrimer">{translations?.myNews?.guestDescription}</Text>
      <div className={styles.actionButtonsContainer}>
        <AccountActionButtons
          registerComponentName="my-news-register-link"
          signInComponentName="my-news-guest-sign-in-link"
          onLightBackground
        />
      </div>
    </>
  );
};

export default MyNewsPageGuest;
