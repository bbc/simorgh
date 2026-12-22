/* eslint-disable jsx-a11y/aria-role */
import { use } from 'react';

import clsx from 'clsx';

import { ServiceContext } from '../../../contexts/ServiceContext';
import Image from '../../Image';
import Text from '../../Text';
import VisuallyHiddenText from '../../VisuallyHiddenText';
import styles from './index.module.scss';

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
          <div
            className={clsx(
              styles.contributor,
              authorImage && styles.contributorWithImage,
            )}
            key={authorName}
          >
            {authorImage && (
              <div className={styles.imageWrapper}>
                <Image
                  className={styles.imageSrc}
                  src={authorImage}
                  alt=""
                  placeholder={false}
                  aspectRatio={[1, 1]}
                />
              </div>
            )}
            <ul
              className={clsx(styles.list, authorImage && styles.listWithImage)}
              role="list"
            >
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
          </div>
        );
      })}
    </>
  );
};

export default Contributors;
