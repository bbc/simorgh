import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { singleTextBlock } from '#models/blocks';
import FauxHeadline from '.';
import readme from './README.md';
import metadata from './metadata.json';

const meta = {
  title: 'Components/FauxHeadline',
  component: FauxHeadline,
  parameters: {
    docs: { readme },
    metadata,
  },
} satisfies Meta<typeof FauxHeadline>;

export default meta;
type Story = StoryObj<typeof FauxHeadline>;

export const News: Story = {
  args: { blocks: [singleTextBlock('This is a headline.')] },
  globals: { service: { service: 'news', variant: 'default' } },
};

export const Arabic: Story = {
  args: { blocks: [singleTextBlock('عنوان الفيديو')] },
  globals: { service: { service: 'arabic', variant: 'default' } },
};
