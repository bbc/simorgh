import isEmpty from 'ramda/src/isEmpty';

import type {
  OptimoBlock,
  OptimoBylineBlock,
} from '../../../../models/types/optimo';

type LinkBlock = {
  model?: {
    blocks?: LinkBlock[];
    text?: string;
  };
};

const getAuthorTwitterHandle = (articleContentBlocks: OptimoBlock[]) => {
  const [firstByline, ...otherBylines] = articleContentBlocks.filter(
    block => block.type === 'byline',
  );

  if (!firstByline) return null;

  const [firstContributor, ...otherContributors] =
    (firstByline as OptimoBylineBlock).model.blocks ?? null;

  if (!isEmpty(otherBylines) || !isEmpty(otherContributors)) return null;

  const contributorBlocks = firstContributor?.model?.blocks ?? null;
  const contributorLink = contributorBlocks.find(
    block => block.type === 'link',
  ) as LinkBlock | undefined;
  const contributorHandle =
    contributorLink?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.blocks?.[0]
      ?.model?.blocks?.[0]?.model?.text ?? null;
  const sanitizedcontributorHandle = contributorHandle
    ? contributorHandle.replace(/^@*/, '@')
    : null;
  return sanitizedcontributorHandle;
};

export default getAuthorTwitterHandle;
