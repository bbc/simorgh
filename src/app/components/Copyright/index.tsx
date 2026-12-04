/* eslint-disable jsx-a11y/aria-role */
import { PropsWithChildren, use } from 'react';

import { ServiceContext } from '../../contexts/ServiceContext';
import Text from '../Text';
import VisuallyHiddenText from '../VisuallyHiddenText';
import styles from './index.module.scss';

const CopyrightContainer = ({ children }: PropsWithChildren) => {
  const { imageCopyrightOffscreenText, lang } = use(ServiceContext);

  return (
    <Text
      as="p"
      role="text"
      fontVariant="sansRegular"
      size="minion"
      className={styles.copyright}
    >
      {imageCopyrightOffscreenText ? (
        <VisuallyHiddenText>{imageCopyrightOffscreenText}</VisuallyHiddenText>
      ) : null}
      {lang === 'en-GB' ? children : <span lang="en-GB">{children}</span>}
    </Text>
  );
};

export default CopyrightContainer;
