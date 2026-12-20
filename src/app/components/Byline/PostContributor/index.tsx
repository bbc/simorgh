/* eslint-disable jsx-a11y/aria-role */
import { use } from 'react';
import clsx from 'clsx';
import { ServiceContext } from '../../../contexts/ServiceContext';
import styles from './index.module.scss';
import Text from '../../Text';
import Image from '../../Image';
import VisuallyHiddenText from '../../VisuallyHiddenText';

const Contributors = ({ contributorValues }) => {
  const { translations } = use(ServiceContext);

  const { byline: { author = 'Author', role = 'Role' } = {} } =
    translations ?? {};

  return (
    <>
      {contributorValues.map(contributor => {
        if (!contributor) return null;

        const { authorName, jobRole, authorImage } = contributor;

        return (
          <ul
            className={clsx(styles.list, authorImage && styles.listWithImage)}
            role="list"
            key={authorName}
          >
            {authorImage && (
              <li className={styles.imageWrapper}>
                <Image
                  className={styles.imageSrc}
                  src={authorImage}
                  alt=""
                  placeholder={false}
                  aspectRatio={[1, 1]}
                />
              </li>
            )}
            <li
              className={clsx(
                authorImage &&
                  (jobRole ? styles.nameAlignEnd : styles.nameAlignCenter),
              )}
            >
              <span role="text">
                <VisuallyHiddenText>{`${author}, `}</VisuallyHiddenText>
                <Text
                  className={styles.author}
                  fontVariant="sansBold"
                  size="bodyCopy"
                >
                  {authorName}
                </Text>
              </span>
            </li>
            {jobRole && (
              <li className={clsx(authorImage && styles.roleAlignStart)}>
                <span role="text">
                  <VisuallyHiddenText>{`${role}, `} </VisuallyHiddenText>
                  <Text className={styles.jobRole} size="brevier">
                    {jobRole}
                  </Text>
                </span>
              </li>
            )}
          </ul>
        );
      })}
    </>
  );
};

export default Contributors;
