import { ReloadIcon } from '#app/components/icons';
import AsyncButton from '../AsyncButton';
import { useComments, useRequestStatus } from '../context';
import styles from './index.module.scss';

type NewCommentsButtonProps = {
  onClick: () => void;
};

const NewCommentsButton = ({ onClick }: NewCommentsButtonProps) => {
  const { translations } = useComments();
  const { isBusy, isLoading, isSlow, hasError } = useRequestStatus({
    type: 'newCommentsLoad',
  });

  return (
    <div className={styles.container}>
      <AsyncButton
        id="new-comments-button"
        label={translations.newComments}
        ariaLabel={translations.newCommentsLabel}
        icon={<ReloadIcon />}
        isLoading={isLoading}
        isSlow={isSlow}
        isDisabled={isBusy}
        errorTitle={hasError ? translations.loadingNewCommentsError : undefined}
        onClick={onClick}
      />
    </div>
  );
};

export default NewCommentsButton;
