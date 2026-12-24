import { use } from 'react';
import Heading from '#app/components/Heading';
import TextBlock from '#app/components/TextBlock';
import ParagraphBlock from '#app/components/ParagraphBlock';
import ListBlock from '#app/components/ListBlock';
import Blocks from '#app/components/Blocks';
import { GREY_10 } from '#app/components/ThemeProvider/palette';
import { ServiceContext } from '#contexts/ServiceContext';
import styles from './index.module.scss';
import { KeyPointsContent, ComponentToRenderProps } from './types';

const KeyPoints = ({
  keyPointsContent,
}: {
  keyPointsContent: KeyPointsContent[];
}) => {
  const {
    translations: {
      liveExperiencePage: { summary = 'Summary' },
    },
  } = use(ServiceContext);

  const listItems = keyPointsContent?.[0]?.model?.blocks?.[0]?.model?.blocks;
  if (!listItems || listItems.length === 0) return null;
  const hasSingleKeyPoint = listItems.length === 1;
  const singleKeyPointComponentsToRender = { paragraph: ParagraphBlock };

  const componentsToRender = () => ({
    text: (props: ComponentToRenderProps) => (
      <TextBlock
        blocks={props.blocks}
        componentsToRender={{
          unorderedList: (innerProps: ComponentToRenderProps) => (
            <ListBlock
              {...innerProps}
              blocks={innerProps.blocks}
              bulletPointShape="square"
              bulletPointColour={GREY_10}
            />
          ),
          orderedList: () => <></>,
          paragraph: () => <></>,
        }}
      />
    ),
  });

  return (
    <section role="region" aria-label={summary} data-e2e="key-points">
      <Heading level={2} className={styles.heading}>
        {summary}
      </Heading>
      <div className={styles.body}>
        {hasSingleKeyPoint ? (
          <Blocks
            blocks={listItems[0].model.blocks}
            componentsToRender={singleKeyPointComponentsToRender}
          />
        ) : (
          <Blocks
            blocks={keyPointsContent}
            componentsToRender={componentsToRender()}
          />
        )}
      </div>
    </section>
  );
};

export default KeyPoints;
