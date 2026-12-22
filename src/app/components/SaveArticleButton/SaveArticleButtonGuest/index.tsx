import { use, useState } from 'react';

import { createPortal } from 'react-dom';

import AccountSignInModal from '#app/components/Account/AccountSignInModal';
import SaveButton from '#app/components/SaveButton';
import { AccountContext } from '#app/contexts/AccountContext';
import { RequestContext } from '#app/contexts/RequestContext';
import useClickTracker from '#app/hooks/useClickTrackerHandler';
import useHydrationDetection from '#app/hooks/useHydrationDetection';
import useViewTracker from '#app/hooks/useViewTracker';
import parseRoute from '#app/routes/utils/parseRoute';
import { ServiceContext } from '#contexts/ServiceContext';

const SaveArticleButtonGuest = () => {
  const { translations } = use(ServiceContext);
  const { pathname } = use(RequestContext);
  const { assetId: articleId } = parseRoute(pathname);
  const { signInUrl, registerUrl } = use(AccountContext);
  const isHydrated = useHydrationDetection();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { saveArticleButton } = translations || {};

  const label = isHydrated
    ? saveArticleButton?.save
    : saveArticleButton?.loading;

  const viewTracker = useViewTracker({
    componentName: 'save-article-button-guest-view',
  });

  const { onClick: onClickTrack } = useClickTracker({
    componentName: 'save-article-button-guest-click-save',
    itemTracker: {
      resourceId: articleId,
    },
  });

  if (!saveArticleButton) return null;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClickTrack?.(e);
    setIsModalOpen(true);
  };

  return (
    <>
      <SaveButton
        onClick={handleClick}
        visualLabel={label ?? ''}
        accessibleLabel={label ?? ''}
        testId="save-article-btn-guest"
        isLoading={!isHydrated}
        {...viewTracker}
      />
      {isModalOpen &&
        createPortal(
          <AccountSignInModal
            onClose={() => setIsModalOpen(false)}
            signInUrl={signInUrl}
            registerUrl={registerUrl}
          />,
          document.body,
        )}
    </>
  );
};

export default SaveArticleButtonGuest;
