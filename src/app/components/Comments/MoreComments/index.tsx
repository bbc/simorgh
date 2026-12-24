import { ChevronDownIcon } from '#app/components/icons';
import AsyncButton from '../AsyncButton';
import { useComments, useRequestStatus } from '../context';

type MoreCommentsProps = {
  onClick: () => void;
};

const MoreComments = ({ onClick }: MoreCommentsProps) => {
  const { translations } = useComments();
  const { isBusy, isLoading, isSlow, hasError } = useRequestStatus({
    type: 'nextPageOfComments',
  });

  return (
    <AsyncButton
      id="more-comments"
      label={translations.moreComments}
      icon={<ChevronDownIcon />}
      isLoading={isLoading}
      isSlow={isSlow}
      isDisabled={isBusy}
      errorTitle={hasError ? translations.loadingMoreCommentsError : undefined}
      onClick={onClick}
    />
  );
};

export default MoreComments;
