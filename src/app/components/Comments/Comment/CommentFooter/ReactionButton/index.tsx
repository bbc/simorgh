import { ReactNode } from 'react';
import Spinner from '#app/components/Spinner';
import Button from '../../../Button';

type ReactionButtonProps = {
  label: string;
  count: number;
  icon: ReactNode;
  isLoading: boolean;
  isInactive: boolean;
  isReadOnly: boolean;
  onClick: () => void;
};

const ReactionButton = ({
  label,
  count,
  icon,
  isLoading,
  isInactive,
  isReadOnly,
  onClick,
}: ReactionButtonProps) => (
  <Button
    aria-label={label}
    aria-disabled={isInactive || undefined}
    disabled={isReadOnly}
    onClick={isInactive ? undefined : onClick}
  >
    {isLoading ? <Spinner /> : icon}
    <span aria-hidden="true">{count}</span>
  </Button>
);

export default ReactionButton;
