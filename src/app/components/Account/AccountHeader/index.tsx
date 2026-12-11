import { use } from 'react';

import { AccountIconRounded } from '#app/components/icons';
import Text from '#app/components/Text';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import useViewTracker from '#app/hooks/useViewTracker';
import { AccountContext } from '#contexts/AccountContext';
import { ServiceContext } from '#contexts/ServiceContext';
import styles from './index.module.scss';

export type AccountHeaderVariant = 'legacy' | 'default';

type AccountHeaderProps = {
  variant?: AccountHeaderVariant;
};

const AccountHeader = ({ variant = 'legacy' }: AccountHeaderProps) => {
  const { isSignedIn, signInUrl, settingsUrl, isIdctaAvailable } =
    use(AccountContext);
  const { translations } = use(ServiceContext);

  const clickComponentName = isSignedIn
    ? 'account-header-settings'
    : 'account-header-sign-in';

  const viewTracker = useViewTracker({
    componentName: 'account-header',
  });

  const { onClick: onClickTrack } = useClickTrackerHandler({
    componentName: clickComponentName,
  });

  if (!isIdctaAvailable) return null;

  const href = isSignedIn ? settingsUrl : signInUrl;
  const label = isSignedIn
    ? translations?.account?.forYou
    : translations?.account?.signIn;

  if (!href || !label) return null;

  const isDefaultVariant = variant === 'default';

  return (
    <div
      className={isDefaultVariant ? styles.wrapperDefault : styles.wrapper}
      {...viewTracker}
    >
      <Text
        as="a"
        className={isDefaultVariant ? styles.linkDefault : styles.link}
        href={href}
        fontVariant="sansBold"
        onClick={onClickTrack}
        {...(isDefaultVariant && { 'aria-label': label })}
      >
        <AccountIconRounded
          className={isDefaultVariant ? styles.iconDefault : undefined}
          isDefault={isDefaultVariant}
          isInverted={!isDefaultVariant}
        />
        <span className={styles.label}>{label}</span>
      </Text>
    </div>
  );
};

export default AccountHeader;
