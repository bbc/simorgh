import { ChangeEvent, useState } from 'react';
import Spinner from '#app/components/Spinner';
import { SORT_OPTIONS } from '../constants';
import { useComments, useRequestStatus } from '../context';
import { focusElement } from '../helpers';
import Notice from '../Notice';
import { SortOrder } from '../types';
import styles from './index.module.scss';

const SORT_LABEL_ID = 'comments-sort-label';
const SORT_SELECT_ID = 'sort-selector';

type SortSelectProps = {
  sortOrder: SortOrder;
  onSortChange: (sortOrder: SortOrder) => Promise<boolean>;
};

const SortSelect = ({ sortOrder, onSortChange }: SortSelectProps) => {
  const { translations } = useComments();
  const { isLoading, isBusy, hasError } = useRequestStatus({
    type: 'sortedComments',
  });
  const [pendingSortOrder, setPendingSortOrder] = useState<SortOrder | null>(
    null,
  );

  const handleChange = async ({
    target: { value },
  }: ChangeEvent<HTMLSelectElement>) => {
    setPendingSortOrder(value as SortOrder);
    await onSortChange(value as SortOrder);
    setPendingSortOrder(null);
    focusElement({ elementId: SORT_SELECT_ID, preventScroll: true });
  };

  return (
    <div className={styles.container}>
      <div className={styles.sort}>
        <label id={SORT_LABEL_ID} htmlFor={SORT_SELECT_ID}>
          {translations.sortLabel}
        </label>
        <select
          id={SORT_SELECT_ID}
          className={styles.select}
          value={pendingSortOrder ?? sortOrder}
          disabled={isBusy}
          onChange={handleChange}
        >
          {SORT_OPTIONS.map(({ value, label }) => (
            <option
              key={value}
              value={value}
              aria-label={translations.sortOptionLabel(label)}
            >
              {label}
            </option>
          ))}
        </select>
        {isLoading && <Spinner />}
      </div>
      <div aria-live="assertive">
        {hasError && (
          <Notice
            variant="error"
            title={translations.loadingCommentsError}
            message={translations.tryAgain}
          />
        )}
      </div>
    </div>
  );
};

export default SortSelect;
