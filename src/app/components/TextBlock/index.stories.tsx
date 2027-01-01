import TextBlock from '.';
import { textBlocks } from './fixtures';
import metadata from './metadata.json';
import readme from './README.md';

export default {
  title: 'Components/TextBlock',
  component: TextBlock,
  globals: {
    service: { service: 'news', variant: 'default' },
  },
  parameters: {
    chromatic: { disable: true },
    metadata,
    docs: { readme },
  },
};

export const Default = () => <TextBlock blocks={textBlocks} />;

export const RightToLeft = {
  render: () => <TextBlock blocks={textBlocks} />,
  globals: {
    service: { service: 'arabic', variant: 'default' },
  },
};
