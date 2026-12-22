import { use, useCallback, useEffect, type CSSProperties } from 'react';
import { Close } from '#app/components/icons';
import useTrappedFocus from '#app/hooks/useTrappedFocus';
import useDismissOnOutsideInteraction from '#app/hooks/useDismissOnOutsideInteraction';
import { ServiceContext } from '#app/contexts/ServiceContext';
import Heading from '#app/components/Heading';
import Paragraph from '#app/components/Paragraph';
import AccountActionButtons from '#app/components/Account/AccountActionButtons';
import useViewTracker from '#app/hooks/useViewTracker';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import styles from './index.module.scss';

type ImageSectionStyle = CSSProperties & {
  '--mobile-image': string;
  '--tablet-image': string;
  '--desktop-image': string;
};

const getImageSectionStyle = (): ImageSectionStyle => {
  const {
    SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN,
    SIMORGH_PUBLIC_STATIC_ASSETS_PATH,
  } = getEnvConfig();
  const imagesPath = `${SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN}${SIMORGH_PUBLIC_STATIC_ASSETS_PATH}images`;

  return {
    '--mobile-image': `url(${imagesPath}/news_mobile_image.webp)`,
    '--tablet-image': `url(${imagesPath}/news_tablet_image.webp)`,
    '--desktop-image': `url(${imagesPath}/news_desktop_image.webp)`,
  };
};

const useBodyScrollLock = () => {
  useEffect(() => {
    const { style } = document.body;
    const previousOverflow = style.overflow;
    style.overflow = 'hidden';

    return () => {
      style.overflow = previousOverflow;
    };
  }, []);
};

type AccountSignInModalProps = {
  onClose: () => void;
  context?: 'saveArticle' | 'followTopic';
  signInUrl?: string | undefined;
  registerUrl?: string | undefined;
};

const AccountSignInModal = ({
  onClose,
  context = 'saveArticle',
}: AccountSignInModalProps) => {
  const { containerRef, firstElementRef, lastElementRef } = useTrappedFocus<
    HTMLDivElement,
    HTMLAnchorElement,
    HTMLButtonElement
  >();

  const { translations } = use(ServiceContext);
  const modalTranslations = translations.accountSignInModal;
  const copy =
    context === 'followTopic'
      ? modalTranslations?.followTopic
      : modalTranslations;
  const { title = '', description = '' } = copy ?? {};
  const { closeLabel = 'Close' } = modalTranslations ?? {};

  const viewTracker = useViewTracker({
    componentName: 'account-sign-in-modal',
  });

  const { onClick: onCloseClickTrack } = useClickTrackerHandler({
    componentName: 'account-sign-in-modal-close',
  });

  const handleClose = useCallback(
    (event?: React.MouseEvent | MouseEvent | KeyboardEvent) => {
      onCloseClickTrack?.(event);
      onClose();
    },
    [onCloseClickTrack, onClose],
  );

  useDismissOnOutsideInteraction({
    onDismiss: handleClose,
    containerRef,
  });

  useBodyScrollLock();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-sign-in-modal-title"
      className={styles.modal}
      {...viewTracker}
    >
      <div aria-hidden="true" className={styles.backdrop} />
      <div ref={containerRef} className={styles.modalContainer}>
        <div
          aria-hidden="true"
          className={styles.imageSection}
          style={getImageSectionStyle()}
        />
        <div className={styles.textSection}>
          <Heading
            id="account-sign-in-modal-title"
            level={2}
            size="trafalgar"
            className={styles.title}
          >
            {title}
          </Heading>
          <Paragraph size="bodyCopy" className={styles.description}>
            {description}
          </Paragraph>
          <div className={styles.actionsContainer}>
            <AccountActionButtons
              signInRef={firstElementRef}
              signInAccessibleLabel={
                translations?.account?.signInAccessibleLabel
              }
              signInComponentName="account-sign-in-modal-sign-in"
              registerComponentName="account-sign-in-modal-register"
            />
          </div>
        </div>
        <button
          ref={lastElementRef}
          type="button"
          onClick={handleClose}
          className={styles.closeButton}
          aria-label={closeLabel}
        >
          <Close className={styles.closeButtonIcon} />
        </button>
      </div>
    </div>
  );
};

export default AccountSignInModal;
