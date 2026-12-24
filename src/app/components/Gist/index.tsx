import { use } from 'react';
import Blocks from '#app/components/Blocks';
import TextBlock from '#app/components/TextBlock';
import ListBlock from '#app/components/ListBlock';
import { GREY_6 } from '#app/components/ThemeProvider/palette';
import { ServiceContext } from '#app/contexts/ServiceContext';
import type { OptimoBlock } from '#models/types/optimo';
import styles from './index.module.scss';

type Props = {
  blocks: OptimoBlock[];
};

const GistList = (
  props: Omit<Parameters<typeof ListBlock>[0], 'className'>,
) => (
  <ListBlock
    {...props}
    className={styles.list}
    bulletPointShape="square"
    bulletPointColour={GREY_6}
  />
);

const GistText = ({ blocks }: { blocks: OptimoBlock[] }) => (
  <TextBlock blocks={blocks} componentsToRender={{ unorderedList: GistList }} />
);

const componentsToRender = { text: GistText };

const Gist = ({ blocks }: Props) => {
  const { translations } = use(ServiceContext);
  const gistTitle = translations?.gist ?? 'At a glance';

  return (
    <div className={styles.layout} role="region" aria-labelledby="gist-title">
      <div className={styles.wrapper}>
        <strong id="gist-title" className={styles.introduction}>
          {gistTitle}
        </strong>
        <Blocks blocks={blocks} componentsToRender={componentsToRender} />
      </div>
    </div>
  );
};

export default Gist;
