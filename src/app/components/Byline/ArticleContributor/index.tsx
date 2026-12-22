/* eslint-disable jsx-a11y/aria-role */
import { use } from 'react';

import clsx from 'clsx';

import { ServiceContext } from '../../../contexts/ServiceContext';
import Image from '../../Image';
import { LeftChevron, RightChevron } from '../../icons';
import Text from '../../Text';
import VisuallyHiddenText from '../../VisuallyHiddenText';
import styles from './index.module.scss';

const Comma = () => {
  return <span aria-hidden="true" className={styles.comma} />;
};

const And = ({ andTranslation }) => {
  return (
    <span aria-hidden="true">
      <Text className={styles.and}>{` ${andTranslation} `}</Text>
    </span>
  );
};

const AuthorImage = ({ authorImage }) => {
  return (
    <Image
      className={styles.imageSrc}
      src={authorImage}
      alt=""
      placeholder={false}
      aspectRatio={[1, 1]}
    />
  );
};

const AuthorTopicUrl = ({
  author,
  authorName,
  authorTopicUrl,
  isSingleContributor,
  isRtl,
}) => {
  return (
    <>
      <VisuallyHiddenText>{`${author}, `}</VisuallyHiddenText>
      <a
        className={clsx(
          'focusIndicatorReducedWidth',
          styles.link,
          isSingleContributor
            ? styles.linkSingleContributor
            : styles.linkMultipleContributor,
        )}
        href={authorTopicUrl}
      >
        <Text
          className={clsx(
            'byline-link',
            styles.author,
            isSingleContributor && styles.authorSingleContributor,
          )}
          size="bodyCopy"
          fontVariant="sansBold"
        >
          {authorName}
        </Text>
        {isSingleContributor &&
          (isRtl ? (
            <LeftChevron
              className={clsx('byline-link', styles.authorChevron)}
            />
          ) : (
            <RightChevron
              className={clsx('byline-link', styles.authorChevron)}
            />
          ))}
      </a>
    </>
  );
};

const AuthorName = ({ author, authorName, isSingleContributor }) => {
  return (
    <span role="text">
      <VisuallyHiddenText>{`${author}, `}</VisuallyHiddenText>
      <Text
        className={clsx(
          styles.author,
          isSingleContributor && styles.authorSingleContributor,
        )}
        fontVariant="sansBold"
        size="bodyCopy"
      >
        {authorName}
      </Text>
    </span>
  );
};

const AuthorRole = ({ jobRole, isSingleContributor, role }) => {
  return (
    <span role="text">
      <VisuallyHiddenText>{`${role}, `} </VisuallyHiddenText>
      <Text
        className={styles.jobRole}
        {...(isSingleContributor ? { size: 'brevier' } : { size: 'bodyCopy' })}
      >
        {jobRole}
      </Text>
    </span>
  );
};

const AuthorLocation = ({ location, reportingFrom, isSingleContributor }) => {
  return (
    <span role="text">
      <VisuallyHiddenText>{`${reportingFrom}, `} </VisuallyHiddenText>
      <Text
        className={styles.locationText}
        {...(isSingleContributor ? { size: 'brevier' } : { size: 'bodyCopy' })}
      >
        {location}
      </Text>
    </span>
  );
};

const ArticleContributors = ({ contributorValues, isSingleContributor }) => {
  const { translations, dir } = use(ServiceContext);
  const isRtl = dir === 'rtl';

  const {
    byline: {
      author = 'Author',
      reportingFrom = 'Reporting from',
      role = 'Role',
    } = {},
    and = 'and',
  } = translations ?? {};

  const hasMultipleContributors = !isSingleContributor;

  const lastContributorIndex = contributorValues.length - 1;

  const isLastContributorNameOnly = (index, jobRole, location) => {
    return index === lastContributorIndex && !jobRole && !location;
  };

  return (
    <>
      {contributorValues.map((contributor, index) => {
        if (!contributor) return null;

        const { authorName, jobRole, authorImage, location, authorTopicUrl } =
          contributor;

        return (
          <ul
            className={clsx(
              styles.list,
              hasMultipleContributors && styles.contributorTextWrapper,
            )}
            role="list"
            key={authorName}
          >
            {index === lastContributorIndex && !isSingleContributor && (
              <And andTranslation={and} />
            )}
            {authorImage && isSingleContributor && (
              <li className={styles.imageWrapper}>
                <AuthorImage authorImage={authorImage} />
              </li>
            )}
            <li
              className={clsx(
                hasMultipleContributors && styles.contributorTextWrapper,
              )}
            >
              {authorTopicUrl ? (
                <AuthorTopicUrl
                  author={author}
                  authorName={authorName}
                  authorTopicUrl={authorTopicUrl}
                  isSingleContributor={isSingleContributor}
                  isRtl={isRtl}
                />
              ) : (
                <AuthorName
                  author={author}
                  authorName={authorName}
                  isSingleContributor={isSingleContributor}
                />
              )}
              {hasMultipleContributors &&
                !isLastContributorNameOnly(index, jobRole, location) && (
                  <Comma />
                )}
            </li>
            {jobRole && (
              <li className={styles.contributorTextWrapper}>
                <AuthorRole
                  jobRole={jobRole}
                  role={role}
                  isSingleContributor={isSingleContributor}
                />
                {(location && <Comma />) ||
                  (hasMultipleContributors &&
                    index !== lastContributorIndex &&
                    index !== lastContributorIndex - 1 && <Comma />)}
              </li>
            )}
            {location && (
              <li className={styles.contributorTextWrapper}>
                <AuthorLocation
                  location={location}
                  reportingFrom={reportingFrom}
                  isSingleContributor={isSingleContributor}
                />
                {hasMultipleContributors &&
                  index !== lastContributorIndex &&
                  index !== lastContributorIndex - 1 && <Comma />}
              </li>
            )}
          </ul>
        );
      })}
    </>
  );
};

export default ArticleContributors;
