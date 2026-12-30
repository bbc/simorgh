import clsx from 'clsx';
import Heading from '#app/components/Heading';
import idSanitiser from '#lib/utilities/idSanitiser';
import { GridItemMedium, GridItemLarge } from '#components/Grid';
import Fragment from '#app/components/Fragment';
import Blocks from '#app/components/Blocks';
import InlineContainer from '#app/components/InlineTextBlock';
import styles from './index.module.scss';
import legacyHeadingStyles from '../../../components/Heading/legacy.module.scss';

const GridItems = {
  headline: GridItemLarge,
  subheadline: GridItemMedium,
};

const sanitiseSubheadline = (type, text) => {
  if (text && type === 'subheadline') {
    return idSanitiser(text);
  }
  return null;
};

const HeadingsContainer = ({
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
  type,
  className,
}) => {
  const GridItem = GridItems[type];

  const arrayOfFragments = blocks[0].model.blocks[0].model.blocks;
  const isFirstBlock = (blocks[0]?.position?.[0] ?? 1) === 1;

  if (!arrayOfFragments || !Array.isArray(arrayOfFragments)) {
    return null;
  }
  const { text } = blocks[0].model.blocks[0].model;
  const componentsToRender = { fragment: Fragment, inline: InlineContainer };

  const renderText = () => (
    <Blocks blocks={arrayOfFragments} componentsToRender={componentsToRender} />
  );

  const headingId = isFirstBlock ? 'content' : null; // Used for the skiplink
  const subHeadingId = sanitiseSubheadline(type, text);
  const isHeading = type === 'headline';
  const isSubHeading = type === 'subheadline';

  const headingProps = {
    ...(isHeading && isFirstBlock && { tabIndex: '-1' }),
    ...(isSubHeading && { tabIndex: '-1' }),
    id: isHeading ? headingId : subHeadingId,
    as: isHeading && !isFirstBlock ? 'strong' : undefined,
    level: isSubHeading ? 2 : 1,
    fontVariant: isSubHeading ? 'sansBold' : 'serifMedium',
    size: isSubHeading ? 'trafalgar' : 'canon',
    className: clsx(
      isSubHeading
        ? legacyHeadingStyles.subheading
        : legacyHeadingStyles.headline,
      isHeading && styles.headline,
      className,
    ),
  };

  return (
    <GridItem>
      <Heading {...headingProps}>{renderText()}</Heading>
    </GridItem>
  );
};

export default HeadingsContainer;
