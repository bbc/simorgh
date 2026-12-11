import isEmpty from 'ramda/src/isEmpty';
import pathOr from 'ramda/src/pathOr';

const getAuthorTwitterHandle = articleContentBlocks => {
  const [firstByline, ...otherBylines] = articleContentBlocks.filter(
    block => block.type === 'byline',
  );

  if (!firstByline) return null;

  const [firstContributor, ...otherContributors] =
    firstByline?.model?.blocks ?? null;

  if (!isEmpty(otherBylines) || !isEmpty(otherContributors)) return null;

  const contributorBlocks = firstContributor?.model?.blocks ?? null;
  const contributorLink = contributorBlocks.find(
    block => block.type === 'link',
  );
  const contributorHandle =
    contributorLink?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.blocks?.[0]
      ?.model?.blocks?.[0]?.model?.text ?? null;
  const sanitizedcontributorHandle = contributorHandle
    ? contributorHandle.replace(/^@*/, '@')
    : null;
  return sanitizedcontributorHandle;
};

export default getAuthorTwitterHandle;
