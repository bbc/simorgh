import { ReactNode } from 'react';
import Spinner from '#app/components/Spinner';
import Button from '../Button';
import Notice from '../Notice';
import { useCommentsTranslations } from '../translations';
import styles from './index.module.scss';

type AsyncButtonProps = {
  id: string;
  label: string;
  ariaLabel?: string;
  icon: ReactNode;
  isLoading: boolean;
  isDisabled?: boolean;
  isSlow?: boolean;
  errorTitle?: string;
  onClick: () => void;
};

const AsyncButton = ({
  id,
  label,
  ariaLabel,
  icon,
  isLoading,
  isDisabled = false,
  isSlow = false,
  errorTitle,
  onClick,
}: AsyncButtonProps) => {
  const { slowRequestWarning, tryAgain } = useCommentsTranslations();

  return (
    <div className={styles.container}>
      <Button
        id={id}
        className={styles.button}
        aria-label={ariaLabel}
        aria-disabled={isLoading || undefined}
        disabled={isDisabled && !isLoading}
        endIcon={isLoading ? <Spinner /> : icon}
        onClick={isLoading ? undefined : onClick}
      >
        {label}
      </Button>
      <div aria-live="assertive">
        {isLoading && isSlow && (
          <Notice variant="warning" title={slowRequestWarning} />
        )}
      </div>
      <div aria-live="assertive">
        {errorTitle && (
          <Notice variant="error" title={errorTitle} message={tryAgain} />
        )}
      </div>
    </div>
  );
};

export default AsyncButton;
