import clsx from 'clsx';
import Heading from '#app/components/Heading';
import { GridItemLarge } from '#components/Grid';
import Fragment from '#app/components/Fragment';
import Blocks from '#app/components/Blocks';
import legacyHeadingStyles from '../../../components/Heading/legacy.module.scss';

const FauxHeadlineContainer = ({
  blocks = [
    {
      model: {
        blocks: [
          {
            model: {},
          },
        ],
      },
    },
  ],
}) => {
  const arrayOfFragments = blocks?.[0]?.model?.blocks?.[0]?.model?.blocks;

  if (!arrayOfFragments || !Array.isArray(arrayOfFragments)) {
    return null;
  }
  const componentsToRender = { fragment: Fragment };

  const renderText = () => (
    <Blocks blocks={arrayOfFragments} componentsToRender={componentsToRender} />
  );

  return (
    <GridItemLarge>
      <Heading
        as="strong"
        level={1}
        fontVariant="serifMedium"
        size="canon"
        className={clsx(
          legacyHeadingStyles.headline,
          legacyHeadingStyles.fauxHeadline,
        )}
      >
        {renderText()}
      </Heading>
    </GridItemLarge>
  );
};

export default FauxHeadlineContainer;
