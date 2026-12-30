import {
  OptimoBylineContributorBlock,
  OptimoBylineContributorMetadataBlock,
} from '#app/models/types/optimo';
import { PageTypes } from '#app/models/types/global';
import {
  ARTICLE_PAGE,
  LIVE_PAGE,
  MEDIA_ARTICLE_PAGE,
  MEDIA_ASSET_PAGE,
  PHOTO_GALLERY_PAGE,
  STORY_PAGE,
} from '#app/routes/utils/pageTypes';
import {
  PostContributor,
  PostContributorImage,
  // eslint-disable-next-line import/no-relative-packages
} from '../../../../../../ws-nextjs-app/pages/[service]/live/[id]/Post/types';
import buildIChefURL from '../../../../lib/utilities/ichefURL';

type NestedModelBlock = {
  model?: {
    blocks?: NestedModelBlock[];
    locator?: string;
    originCode?: string;
    text?: string;
  };
};

const getModelBlockProperty = (
  noModelBlocks: number,
  endModelType: string,
  block:
    | OptimoBylineContributorMetadataBlock
    | PostContributorImage
    | undefined,
) => {
  if (!block) return '';

  let modelBlocks = (block as NestedModelBlock)?.model?.blocks;

  for (let i = 1; i < noModelBlocks; i += 1) {
    modelBlocks = modelBlocks?.[0]?.model?.blocks;
  }

  return (
    modelBlocks?.[0]?.model?.[
      endModelType as 'locator' | 'originCode' | 'text'
    ] ?? ''
  );
};

const livePageBylineExtractor = (blocks: PostContributor['model'][]) => {
  return blocks
    .map(contribBlock => {
      const {
        blocks: imagesBlock,
        name: authorName,
        subtitle: jobRole,
      } = contribBlock;

      if (!authorName) {
        return null;
      }

      const locator = getModelBlockProperty(
        1,
        'locator',
        imagesBlock[0],
      ).replace(/^\/+/g, '');
      const originCode = getModelBlockProperty(1, 'originCode', imagesBlock[0]);
      let authorImage =
        locator && originCode
          ? buildIChefURL({
              originCode,
              locator,
              resolution: 160,
            })
          : '';

      if (!authorImage.endsWith('.webp')) authorImage = '';

      return {
        authorName,
        jobRole,
        authorImage,
      };
    })
    .filter(Boolean);
};

const articlePageBylineExtractor = (blocks: OptimoBylineContributorBlock[]) => {
  return blocks
    .map(contribBlock => {
      const bylineBlocks = contribBlock?.model?.blocks || [];

      const authorBlock = bylineBlocks.find(block => block.type === 'name');
      const jobRoleBlock = bylineBlocks.find(block => block.type === 'role');
      const twitterBlock = bylineBlocks.find(block => block.type === 'link');
      const locationBlock = bylineBlocks.find(
        block => block.type === 'location',
      );
      const imagesBlock = bylineBlocks.find(block => block.type === 'images');

      const authorName = getModelBlockProperty(2, 'text', authorBlock);
      const jobRole = getModelBlockProperty(2, 'text', jobRoleBlock);
      if (!authorName) {
        return null;
      }

      const twitterText = getModelBlockProperty(2, 'text', twitterBlock);
      const twitterLink = getModelBlockProperty(3, 'locator', twitterBlock);
      const location = getModelBlockProperty(2, 'text', locationBlock);
      const locator = getModelBlockProperty(2, 'locator', imagesBlock);
      const originCode = getModelBlockProperty(2, 'originCode', imagesBlock);

      let authorImage = buildIChefURL({
        originCode,
        locator,
        resolution: 160,
      });

      if (!authorImage.endsWith('.png.webp')) authorImage = '';

      const authorTopicUrl = contribBlock?.model?.topicUrl ?? '';

      return {
        authorName,
        jobRole,
        twitterText,
        twitterLink,
        authorImage,
        location,
        authorTopicUrl,
      };
    })
    .filter(Boolean);
};

const bylineExtractor = ({
  blocks,
  pageType,
}: {
  blocks: OptimoBylineContributorBlock[] | PostContributor['model'][];
  pageType: PageTypes;
}) => {
  if (!blocks || !pageType) return [];

  switch (pageType) {
    case ARTICLE_PAGE:
    case MEDIA_ARTICLE_PAGE:
    case MEDIA_ASSET_PAGE:
    case PHOTO_GALLERY_PAGE:
    case STORY_PAGE:
      return articlePageBylineExtractor(
        blocks as OptimoBylineContributorBlock[],
      );
    case LIVE_PAGE:
      return livePageBylineExtractor(blocks as PostContributor['model'][]);
    default:
      return [];
  }
};

export default bylineExtractor;
