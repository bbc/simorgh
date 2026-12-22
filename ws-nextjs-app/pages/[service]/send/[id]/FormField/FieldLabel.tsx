import { use } from 'react';

import clsx from 'clsx';

import Text from '#app/components/Text';
import { ServiceContext } from '#app/contexts/ServiceContext';
import fallbackTranslations from '../fallbackTranslations';
import { InputProps } from '../types';
import textStyles from './index.module.scss';
import styles from './styles';

type Props = {
  id?: InputProps['id'];
  forId: string;
  className?: string;
  labelText: string;
  required: boolean;
  useErrorTheme: boolean;
};

export default ({
  id,
  forId,
  labelText,
  className,
  required,
  useErrorTheme,
}: Props) => {
  const {
    translations: { ugc: { optional = fallbackTranslations.optional } = {} },
  } = use(ServiceContext);

  return (
    <Text
      as="label"
      className={clsx(className, useErrorTheme && textStyles.fieldLabelError)}
      htmlFor={forId}
      css={styles.fieldLabel}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: Preserve HTML rendering for form labels.
      dangerouslySetInnerHTML={{
        __html: required ? labelText : `${labelText} (${optional})`,
      }}
      {...(id && { id })}
    />
  );
};
