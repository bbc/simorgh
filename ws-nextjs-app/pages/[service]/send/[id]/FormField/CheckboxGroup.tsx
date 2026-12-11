import { use } from 'react';

import Text from '#app/components/Text';
import { ServiceContext } from '#app/contexts/ServiceContext';
import fallbackTranslations from '../fallbackTranslations';
import InvalidMessageBox from '../MessageBox/InvalidMessageBox';
import { InputProps } from '../types';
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
    isValid,
    value = [],
    required,
    wasInvalid,
    messageCode,
    options = [],
  } = inputState ?? {};
  const {
    translations: { ugc: { optional = fallbackTranslations.optional } = {} },
  } = use(ServiceContext);
  const selectedValues = value as string[];
  const useErrorTheme = hasAttemptedSubmit && !isValid;
  const errorBoxId = `${id}-error`;

  const updateSelectedValues = (optionValue: string, checked: boolean) => {
    const nextValues = checked
      ? [...selectedValues, optionValue]
      : selectedValues.filter(selectedValue => selectedValue !== optionValue);

    handleChange(name, nextValues);
  };

  return (
    <>
      <fieldset
        id={id}
        tabIndex={-1}
        css={styles.constrainedListFieldset}
        {...(hasAttemptedSubmit && {
          ...(wasInvalid && { 'aria-invalid': !isValid }),
          ...(required && !isValid && { 'aria-required': required }),
          ...(!isValid && { 'aria-describedby': errorBoxId }),
        })}
      >
        <Text
          as="legend"
          className={useErrorTheme ? textStyles.fieldLabelError : undefined}
          css={styles.fieldLabel}
          dangerouslySetInnerHTML={{
            __html: required ? label : `${label} (${optional})`,
          }}
        />
        <div css={styles.constrainedListOptions}>
          {options.map((option, index) => {
            const optionId = `${id}-${index}`;

            return (
              <div key={option.value} css={styles.constrainedListContainer}>
                <input
                  css={[
                    styles.checkbox,
                    styles.focusIndicatorInput,
                    useErrorTheme && styles.checkboxError,
                  ]}
                  id={optionId}
                  name={name}
                  type="checkbox"
                  value={option.value}
                  checked={selectedValues.includes(option.value)}
                  onChange={event =>
                    updateSelectedValues(option.value, event.target.checked)
                  }
                  onBlur={event => handleFocusOut(event.target.name)}
                />
                <Text
                  as="label"
                  htmlFor={optionId}
                  css={styles.constrainedListLabel}
                >
                  {option.label}
                </Text>
              </div>
            );
          })}
        </div>
      </fieldset>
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
