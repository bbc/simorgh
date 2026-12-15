import { use } from 'react';

import clsx from 'clsx';

import Paragraph from '#app/components/Paragraph';
import { ServiceContext } from '#app/contexts/ServiceContext';
import fallbackTranslations from '../fallbackTranslations';
import InvalidMessageBox from '../MessageBox/InvalidMessageBox';
import { InputProps } from '../types';
import Label from './FieldLabel';
import textStyles from './index.module.scss';
import styles from './styles';

export default ({
  id,
  name,
  handleChange,
  handleFocusOut,
  inputState,
  label,
  hasAttemptedSubmit,
}: InputProps) => {
  const {
    translations: {
      ugc: {
        validationWordLimit = fallbackTranslations.validationWordLimit,
      } = {},
    },
  } = use(ServiceContext);

  const {
    isValid,
    value = '',
    required,
    wasInvalid,
    wordLimit,
    messageCode,
  } = inputState ?? {};
  const hasWordLimit = !!wordLimit;
  const describedByWordLimit = `${id}-wordLimit`;
  const useErrorTheme = hasAttemptedSubmit && !isValid;
  const labelId = `label-${id}`;
  const errorBoxId = `${id}-error`;

  return (
    <>
      <Label
        forId={id}
        id={labelId}
        required={required}
        useErrorTheme={useErrorTheme}
        labelText={label}
      />
      {hasWordLimit && (
        <Paragraph
          className={clsx(
            textStyles.maxWordLabel,
            useErrorTheme && textStyles.erroredMaxWordLabel,
          )}
          fontVariant="sansRegular"
          size="brevier"
          id={describedByWordLimit}
        >
          {validationWordLimit.replaceAll(
            '{{wordLimit}}',
            wordLimit?.toString(),
          )}
        </Paragraph>
      )}
      <textarea
        id={id}
        css={[
          styles.textField,
          styles.textArea,
          styles.focusIndicatorInput,
          useErrorTheme && styles.textFieldError,
          !value && styles.overflowOverride,
        ]}
        name={name}
        value={value as string}
        onChange={e => handleChange(e.target.name, e.target.value)}
        onBlur={e => handleFocusOut(e.target.name)}
        {...(hasWordLimit && { 'aria-describedby': describedByWordLimit })}
        {...(!hasAttemptedSubmit && { 'aria-invalid': 'false' })}
        {...(hasAttemptedSubmit && {
          ...(wasInvalid && { 'aria-invalid': !isValid }),
          ...(required && !isValid && { 'aria-required': required }),
          ...(!isValid && {
            'aria-describedby':
              errorBoxId + (hasWordLimit ? ` ${describedByWordLimit}` : ''),
          }),
        })}
        rows={4}
      />
      {hasAttemptedSubmit && !isValid && (
        <InvalidMessageBox
          id={errorBoxId}
          messageCode={messageCode}
          suffix={label}
        />
      )}
    </>
  );
};
