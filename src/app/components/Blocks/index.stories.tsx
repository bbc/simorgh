import type { Meta, StoryObj } from '@storybook/react-webpack5';
import Blocks from '.';
import readme from './README.md';
import metadata from './metadata.json';

const meta = {
  title: 'Components/Blocks',
  component: Blocks,
  parameters: { docs: { readme }, metadata },
} satisfies Meta<typeof Blocks>;

export default meta;

export const MixedBlocks: StoryObj<typeof meta> = {
  args: {
    blocks: [
      { type: 'paragraph', model: { text: 'This block has no wrapper.' } },
      {
        type: 'paragraph',
        model: { text: 'This block clears preceding floats.' },
        simorghMetadata: { clear: true },
      },
    ],
    componentsToRender: {
      paragraph: ({ text }: { text: string }) => <p>{text}</p>,
    },
  },
};
