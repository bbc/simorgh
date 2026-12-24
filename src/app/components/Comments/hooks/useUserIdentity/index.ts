import { useEffect, useState } from 'react';
import { CommentsService, IdentityState } from '../../types';

type UseUserIdentityParams = {
  service: CommentsService;
  isEnabled: boolean;
};

const IDLE_IDENTITY: IdentityState = { status: 'idle' };

const useUserIdentity = ({ service, isEnabled }: UseUserIdentityParams) => {
  const [identity, setIdentity] = useState<IdentityState>({
    status: 'loading',
  });

  useEffect(() => {
    if (!isEnabled) return undefined;

    let isActive = true;

    service
      .getUserIdentity()
      .then(userIdentity => {
        if (!isActive) return;

        if (userIdentity?.isBanned) {
          setIdentity({ status: 'banned' });
        } else if (userIdentity?.id) {
          setIdentity({ status: 'ready', userId: userIdentity.id });
        } else {
          setIdentity({ status: 'error' });
        }
      })
      .catch(() => {
        if (isActive) setIdentity({ status: 'error' });
      });

    return () => {
      isActive = false;
    };
  }, [service, isEnabled]);

  return isEnabled ? identity : IDLE_IDENTITY;
};

export default useUserIdentity;
