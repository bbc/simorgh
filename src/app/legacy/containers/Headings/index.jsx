import clsx from 'clsx';

import Fragment from '#app/components/Fragment';
import Heading from '#app/components/Heading';
import { GridItemLarge, GridItemMedium } from '#components/Grid';
import idSanitiser from '#lib/utilities/idSanitiser';
import legacyHeadingStyles from '../../../components/Heading/legacy.module.scss';
import Blocks from '../Blocks';
import InlineContainer from '../InlineContainer';
import styles from './index.module.scss';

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
