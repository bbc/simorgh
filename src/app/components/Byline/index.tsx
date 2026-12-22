/* eslint-disable jsx-a11y/aria-role */
import { Children, PropsWithChildren, use } from 'react';

import clsx from 'clsx';

import { OptimoBylineBlock } from '#app/models/types/optimo';
import {
  ARTICLE_PAGE,
  LIVE_PAGE,
  MEDIA_ARTICLE_PAGE,
  MEDIA_ASSET_PAGE,
  PHOTO_GALLERY_PAGE,
  STORY_PAGE,
} from '#app/routes/utils/pageTypes';
// eslint-disable-next-line import/no-relative-packages
import { PostContributor as LivePageContributor } from '../../../../ws-nextjs-app/pages/[service]/live/[id]/Post/types';
import { RequestContext } from '../../contexts/RequestContext';
import { ServiceContext } from '../../contexts/ServiceContext';
import VisuallyHiddenText from '../VisuallyHiddenText';
import ArticleContributor from './ArticleContributor';
import styles from './index.module.scss';
import PostContributor from './PostContributor';
import bylineExtractor from './utilities/bylineExtractor';

type BylineBlock =
  | OptimoBylineBlock['model']
  | { blocks: LivePageContributor['model'][] };

const Contributors = ({ contributorValues, isSingleContributor, pageType }) => {
  switch (pageType) {
    case PHOTO_GALLERY_PAGE:
    case STORY_PAGE:
    case ARTICLE_PAGE:
    case MEDIA_ASSET_PAGE:
    case MEDIA_ARTICLE_PAGE:
      return (
        <ArticleContributor
          contributorValues={contributorValues}
          isSingleContributor={isSingleContributor}
        />
      );
    case LIVE_PAGE:
      return <PostContributor contributorValues={contributorValues} />;
    default:
      return null;
  }
};

const Byline = ({
  blocks,
  children = null,
}: PropsWithChildren<BylineBlock>) => {
  const { translations } = use(ServiceContext);
  const { pageType } = use(RequestContext);

  const contributorValues = bylineExtractor({ blocks, pageType });

  const isSingleContributor = contributorValues.length === 1;

  const { byline: { articleInformation = 'Article Information' } = {} } =
    translations ?? {};

  const bylineContainer = {
    [LIVE_PAGE]: styles.postBylineContainer,
    [PHOTO_GALLERY_PAGE]: styles.bylineContainer,
    [STORY_PAGE]: styles.bylineContainer,
    [ARTICLE_PAGE]: styles.bylineContainer,
    [MEDIA_ASSET_PAGE]: styles.bylineContainer,
    [MEDIA_ARTICLE_PAGE]: styles.bylineContainer,
  }[pageType];

  return (
    contributorValues?.[0] && (
      <section
        role="region"
        aria-labelledby="article-byline"
        data-testid="byline"
      >
        <VisuallyHiddenText as="strong" id="article-byline" aria-hidden>
          {articleInformation}
        </VisuallyHiddenText>
        <ul className={styles.list}>
          <li
            className={clsx(
              bylineContainer,
              isSingleContributor && styles.bylineContainerSingleContributor,
            )}
          >
            <Contributors
              contributorValues={contributorValues}
              isSingleContributor={isSingleContributor}
              pageType={pageType}
            />
          </li>
          {children &&
            Children.map(children, (child, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: Children may not have stable keys.
              <li key={index}>{child}</li>
            ))}
        </ul>
      </section>
    )
  );
};

export default Byline;
