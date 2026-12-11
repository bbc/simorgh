import { use, useCallback } from 'react';

import { Global } from '@emotion/react';

import AccountActionButtons from '#app/components/Account/AccountActionButtons';
import Heading from '#app/components/Heading';
import { Close } from '#app/components/icons';
import Paragraph from '#app/components/Paragraph';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import useDismissOnOutsideInteraction from '#app/hooks/useDismissOnOutsideInteraction';
import useTrappedFocus from '#app/hooks/useTrappedFocus';
import useViewTracker from '#app/hooks/useViewTracker';
import textStyles from './index.module.scss';
import styles from './index.styles';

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

  return (
    <>
      <Global styles={styles.bodyOverflowHidden} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-sign-in-modal-title"
        css={styles.modal}
        {...viewTracker}
      >
        <div aria-hidden="true" css={styles.backdrop} />
        <div ref={containerRef} css={styles.modalContainer}>
          <div aria-hidden="true" css={styles.imageSection} />
          <div css={styles.textSection}>
            <Heading
              id="account-sign-in-modal-title"
              level={2}
              size="trafalgar"
              className={textStyles.title}
              css={styles.title}
            >
              {title}
            </Heading>
            <Paragraph
              size="bodyCopy"
              className={textStyles.description}
              css={styles.description}
            >
              {description}
            </Paragraph>
            <div css={styles.actionsContainer}>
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
            css={styles.closeButton}
            aria-label={closeLabel}
          >
            <Close css={styles.closeButtonIcon} />
          </button>
        </div>
      </div>
    </>
  );
};

export default AccountSignInModal;
