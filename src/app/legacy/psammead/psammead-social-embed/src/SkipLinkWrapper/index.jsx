import SharedSkipLinkWrapper from '#app/components/SkipLinkWrapper';
import detokenise from '#app/lib/utilities/detokenise';
import { dictionaryFactory } from '../utilities';
import styles from './index.module.scss';

const SkipLinkWrapper = ({
  provider,
  endTextId,
  text,
  children,
  endTextVisuallyHidden,
  describedById = undefined,
}) => {
  const terms = dictionaryFactory({ provider });

  return (
    <div className={styles.noJsHidden}>
      <SharedSkipLinkWrapper
        endTextId={detokenise(endTextId, terms)}
        text={text}
        endTextVisuallyHidden={endTextVisuallyHidden}
        terms={terms}
        describedById={describedById}
      >
        {children}
      </SharedSkipLinkWrapper>
    </div>
  );
};

export default SkipLinkWrapper;
