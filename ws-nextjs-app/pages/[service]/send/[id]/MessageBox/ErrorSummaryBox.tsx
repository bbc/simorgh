import { ForwardedRef, forwardRef } from 'react';

import clsx from 'clsx';

import { BulletedList, BulletedListItem } from '#app/components/BulletedList';
import Text from '#app/components/Text';
import { WHITE } from '#app/components/ThemeProvider/palette';
import useAndroidDetection from '#app/hooks/useAndroidDetection';
import { useFormContext } from '../FormContext';
import { InvalidMessageCodes } from '../types';
import InvalidMessageBox from './InvalidMessageBox';
import moduleStyles from './index.module.scss';
import styles from './styles';

export type ErrorSummaryProps = {
  labelMap: Record<string, string>;
};

type ListItemsProps = {
  id: string;
  labelText: string;
};

const ErrorLink = ({ id, labelText }: ListItemsProps) => {
  const isFileUpload = id.substring(0, 3) === 'upl';
  const linkHref = isFileUpload ? `#label-${id}` : `#${id}`;
  return (
    <a
      href={linkHref}
      className={clsx(
        'focusIndicatorReducedWidthInverted',
        moduleStyles.plainLabel,
      )}
      css={styles.linkHoverAndFocus}
    >
      {labelText}
    </a>
  );
};

const ErrorLabel = ({ labelText }: ListItemsProps) => {
  return (
    <Text size="minion" className={moduleStyles.plainLabel}>
      {labelText}
    </Text>
  );
};

const ErrorSummaryBox = forwardRef(
  ({ labelMap }: ErrorSummaryProps, ref: ForwardedRef<HTMLDivElement>) => {
    const { validationErrors } = useFormContext();
    const isAndroid = useAndroidDetection();

    if (validationErrors.length === 0) {
      return null;
    }
    const isSingleError = validationErrors.length === 1;
    const Component = isAndroid ? ErrorLabel : ErrorLink;

    const errorListItems = validationErrors.map(({ id }) => {
      const labelText = labelMap[id];

      if (isSingleError)
        return <Component key={id} id={id} labelText={labelText} />;

      return (
        <BulletedListItem
          className={moduleStyles.errorSummaryListItem}
          key={`listItemFor-${id}`}
        >
          <Component id={id} labelText={labelText} />
        </BulletedListItem>
      );
    });

    return (
      <InvalidMessageBox
        id="errorSummaryBox"
        hasArrowStyle={false}
        messageCode={InvalidMessageCodes.ErrorSummary}
        ref={ref}
        isErrorSummary
      >
        {isSingleError ? (
          <Text css={styles.singleItem}>{errorListItems}</Text>
        ) : (
          <BulletedList
            bulletPointColour={WHITE}
            bulletPointShape="hidden"
            className={moduleStyles.errorSummaryList}
          >
            {errorListItems}
          </BulletedList>
        )}
      </InvalidMessageBox>
    );
  },
);

export default ErrorSummaryBox;
